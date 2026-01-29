"""
News Analyzer Service voor Greenbanaanas
Haalt financieel nieuws op via RSS en analyseert met Claude
"""

import os
import json
import hashlib
import sqlite3
import feedparser
import requests
from datetime import datetime
from pathlib import Path
from typing import Optional, Dict, Any, List
from dataclasses import dataclass, asdict
from concurrent.futures import ThreadPoolExecutor, as_completed

try:
    import psycopg2
    from psycopg2.extras import execute_values
    HAS_PSYCOPG2 = True
except ImportError:
    HAS_PSYCOPG2 = False

from services.claude_client import ClaudeClient, get_client


# === Configuration ===
DATA_DIR = Path(os.getenv("NEWS_DATA_DIR", "data/news"))
DB_PATH = DATA_DIR / "news_analysis.db"
JSON_OUTPUT_DIR = DATA_DIR / "json"
MAX_ARTICLE_LENGTH = 5000  # Truncate voor Claude
MAX_WORKERS = 3  # Concurrent analysis (rate limit friendly)

# PostgreSQL config (voor Gazette integratie)
PG_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": os.getenv("DB_PORT", "5432"),
    "database": os.getenv("DB_NAME", "greenbanaanas"),
    "user": os.getenv("DB_USER", "greenbanaanas"),
    "password": os.getenv("DB_PASSWORD", "greenbanaanas2026"),
}

# Financiele RSS feeds (getest en werkend)
DEFAULT_FEEDS = {
    "yahoo_finance": "https://finance.yahoo.com/news/rssindex",
    "marketwatch": "https://feeds.marketwatch.com/marketwatch/topstories/",
    "investing_com": "https://www.investing.com/rss/news.rss",
    "seeking_alpha": "https://seekingalpha.com/market_currents.xml",
    "nasdaq": "https://www.nasdaq.com/feed/rssoutbound?category=Markets",
    "benzinga": "https://www.benzinga.com/feed",
}


@dataclass
class NewsArticle:
    """Representatie van een nieuwsartikel"""
    id: str
    title: str
    link: str
    summary: str
    published: Optional[str]
    source: str
    fetched_at: str

    @classmethod
    def from_feed_entry(cls, entry: Dict, source: str) -> "NewsArticle":
        """Maak artikel van feedparser entry"""
        # Genereer unieke ID
        content = f"{entry.get('title', '')}{entry.get('link', '')}"
        article_id = hashlib.sha256(content.encode()).hexdigest()[:16]

        return cls(
            id=article_id,
            title=entry.get("title", "Untitled"),
            link=entry.get("link", ""),
            summary=entry.get("summary", entry.get("description", "")),
            published=entry.get("published", entry.get("pubDate")),
            source=source,
            fetched_at=datetime.now().isoformat()
        )


@dataclass
class AnalysisResult:
    """Resultaat van Claude analyse"""
    article_id: str
    sentiment_score: float
    market_impact: str
    key_entities: List[str]
    summary: str
    analyzed_at: str
    raw_response: Optional[str] = None
    error: Optional[str] = None


class NewsDatabase:
    """SQLite database voor nieuws en analyses"""

    def __init__(self, db_path: Path = DB_PATH):
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    def _init_db(self):
        """Maak database tabellen aan"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS articles (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    link TEXT,
                    summary TEXT,
                    published TEXT,
                    source TEXT,
                    fetched_at TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
            """)

            conn.execute("""
                CREATE TABLE IF NOT EXISTS analyses (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    article_id TEXT NOT NULL,
                    sentiment_score REAL,
                    market_impact TEXT,
                    key_entities TEXT,
                    summary TEXT,
                    raw_response TEXT,
                    error TEXT,
                    analyzed_at TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (article_id) REFERENCES articles(id)
                )
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_articles_source
                ON articles(source)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_analyses_article
                ON analyses(article_id)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_analyses_sentiment
                ON analyses(sentiment_score)
            """)

    def save_article(self, article: NewsArticle) -> bool:
        """Sla artikel op, return True als nieuw"""
        with sqlite3.connect(self.db_path) as conn:
            try:
                conn.execute("""
                    INSERT OR IGNORE INTO articles
                    (id, title, link, summary, published, source, fetched_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                """, (
                    article.id,
                    article.title,
                    article.link,
                    article.summary,
                    article.published,
                    article.source,
                    article.fetched_at
                ))
                return conn.total_changes > 0
            except sqlite3.Error:
                return False

    def save_analysis(self, result: AnalysisResult):
        """Sla analyse resultaat op"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("""
                INSERT INTO analyses
                (article_id, sentiment_score, market_impact, key_entities,
                 summary, raw_response, error, analyzed_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                result.article_id,
                result.sentiment_score,
                result.market_impact,
                json.dumps(result.key_entities) if result.key_entities else None,
                result.summary,
                result.raw_response,
                result.error,
                result.analyzed_at
            ))

    def article_analyzed(self, article_id: str) -> bool:
        """Check of artikel al geanalyseerd is"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute(
                "SELECT 1 FROM analyses WHERE article_id = ? AND error IS NULL",
                (article_id,)
            )
            return cursor.fetchone() is not None

    def get_recent_analyses(self, limit: int = 50) -> List[Dict]:
        """Haal recente analyses op"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.execute("""
                SELECT
                    a.title,
                    a.link,
                    a.source,
                    a.published,
                    an.sentiment_score,
                    an.market_impact,
                    an.key_entities,
                    an.summary,
                    an.analyzed_at
                FROM analyses an
                JOIN articles a ON a.id = an.article_id
                WHERE an.error IS NULL
                ORDER BY an.analyzed_at DESC
                LIMIT ?
            """, (limit,))

            results = []
            for row in cursor:
                results.append({
                    "title": row["title"],
                    "link": row["link"],
                    "source": row["source"],
                    "published": row["published"],
                    "sentiment_score": row["sentiment_score"],
                    "market_impact": row["market_impact"],
                    "key_entities": json.loads(row["key_entities"]) if row["key_entities"] else [],
                    "summary": row["summary"],
                    "analyzed_at": row["analyzed_at"]
                })
            return results

    def get_sentiment_summary(self) -> Dict[str, Any]:
        """Bereken sentiment statistieken"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute("""
                SELECT
                    AVG(sentiment_score) as avg_sentiment,
                    MIN(sentiment_score) as min_sentiment,
                    MAX(sentiment_score) as max_sentiment,
                    COUNT(*) as total_analyses,
                    SUM(CASE WHEN sentiment_score > 0.3 THEN 1 ELSE 0 END) as bullish,
                    SUM(CASE WHEN sentiment_score < -0.3 THEN 1 ELSE 0 END) as bearish,
                    SUM(CASE WHEN sentiment_score BETWEEN -0.3 AND 0.3 THEN 1 ELSE 0 END) as neutral
                FROM analyses
                WHERE error IS NULL
                AND analyzed_at > datetime('now', '-24 hours')
            """)
            row = cursor.fetchone()

            return {
                "avg_sentiment": round(row[0] or 0, 3),
                "min_sentiment": row[1],
                "max_sentiment": row[2],
                "total_analyses": row[3],
                "bullish_count": row[4],
                "bearish_count": row[5],
                "neutral_count": row[6],
                "period": "24h"
            }


class NewsAnalyzer:
    """
    Hoofdklasse voor nieuws analyse

    Usage:
        analyzer = NewsAnalyzer()
        results = analyzer.fetch_and_analyze()
    """

    def __init__(
        self,
        feeds: Optional[Dict[str, str]] = None,
        claude_client: Optional[ClaudeClient] = None,
        use_database: bool = True,
        save_json: bool = True
    ):
        self.feeds = feeds or DEFAULT_FEEDS
        self.client = claude_client or get_client()
        self.db = NewsDatabase() if use_database else None
        self.save_json = save_json

        if save_json:
            JSON_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

        # Stats
        self.stats = {
            "feeds_processed": 0,
            "articles_fetched": 0,
            "articles_analyzed": 0,
            "errors": 0,
            "skipped_existing": 0
        }

    def fetch_feed(self, name: str, url: str) -> List[NewsArticle]:
        """Haal artikelen op van een RSS feed"""
        try:
            feed = feedparser.parse(url)
            articles = []

            for entry in feed.entries[:10]:  # Max 10 per feed
                article = NewsArticle.from_feed_entry(entry, name)
                articles.append(article)

            self.stats["feeds_processed"] += 1
            self.stats["articles_fetched"] += len(articles)
            return articles

        except Exception as e:
            print(f"[ERROR] Feed {name}: {e}")
            self.stats["errors"] += 1
            return []

    def analyze_article(self, article: NewsArticle) -> AnalysisResult:
        """Analyseer een artikel met Claude"""
        # Prepareer content
        content = f"""
Titel: {article.title}

Bron: {article.source}
Gepubliceerd: {article.published or 'Unknown'}

Inhoud:
{article.summary[:MAX_ARTICLE_LENGTH]}
"""

        try:
            # Gebruik de financial_news context van claude_client
            result = self.client.analyze(content, context="financial_news")

            if "error" in result:
                return AnalysisResult(
                    article_id=article.id,
                    sentiment_score=0.0,
                    market_impact="unknown",
                    key_entities=[],
                    summary="Analysis failed",
                    analyzed_at=datetime.now().isoformat(),
                    raw_response=result.get("_raw"),
                    error=result.get("error")
                )

            return AnalysisResult(
                article_id=article.id,
                sentiment_score=float(result.get("sentiment_score", 0)),
                market_impact=result.get("market_impact", "unknown"),
                key_entities=result.get("key_entities", []),
                summary=result.get("summary", ""),
                analyzed_at=datetime.now().isoformat(),
                raw_response=result.get("_raw")
            )

        except Exception as e:
            self.stats["errors"] += 1
            return AnalysisResult(
                article_id=article.id,
                sentiment_score=0.0,
                market_impact="unknown",
                key_entities=[],
                summary="",
                analyzed_at=datetime.now().isoformat(),
                error=str(e)
            )

    def fetch_all_feeds(self) -> List[NewsArticle]:
        """Haal alle feeds op"""
        all_articles = []

        for name, url in self.feeds.items():
            print(f"[FETCH] {name}...")
            articles = self.fetch_feed(name, url)
            all_articles.extend(articles)
            print(f"  -> {len(articles)} artikelen")

        return all_articles

    def analyze_articles(
        self,
        articles: List[NewsArticle],
        skip_existing: bool = True
    ) -> List[AnalysisResult]:
        """Analyseer een lijst artikelen"""
        results = []
        to_analyze = []

        # Filter reeds geanalyseerde
        for article in articles:
            if skip_existing and self.db and self.db.article_analyzed(article.id):
                self.stats["skipped_existing"] += 1
                continue
            to_analyze.append(article)

        if not to_analyze:
            print("[INFO] Geen nieuwe artikelen om te analyseren")
            return results

        print(f"[ANALYZE] {len(to_analyze)} artikelen...")

        # Sequentieel om rate limits te respecteren
        for i, article in enumerate(to_analyze, 1):
            print(f"  [{i}/{len(to_analyze)}] {article.title[:50]}...")

            # Sla artikel op
            if self.db:
                self.db.save_article(article)

            # Analyseer
            result = self.analyze_article(article)
            results.append(result)

            # Sla analyse op
            if self.db and not result.error:
                self.db.save_analysis(result)
                self.stats["articles_analyzed"] += 1

            # Log sentiment
            if not result.error:
                sentiment_emoji = "📈" if result.sentiment_score > 0.3 else "📉" if result.sentiment_score < -0.3 else "➡️"
                print(f"      {sentiment_emoji} Sentiment: {result.sentiment_score:.2f} | Impact: {result.market_impact}")

        return results

    def fetch_and_analyze(
        self,
        feeds: Optional[List[str]] = None,
        skip_existing: bool = True
    ) -> Dict[str, Any]:
        """
        Volledige pipeline: fetch feeds en analyseer

        Args:
            feeds: Specifieke feeds om te verwerken (of alle)
            skip_existing: Sla reeds geanalyseerde artikelen over

        Returns:
            Dict met resultaten en statistieken
        """
        print("=" * 50)
        print("NEWS ANALYZER - Starting...")
        print("=" * 50)

        # Selecteer feeds
        if feeds:
            active_feeds = {k: v for k, v in self.feeds.items() if k in feeds}
        else:
            active_feeds = self.feeds

        self.feeds = active_feeds

        # Fetch
        articles = self.fetch_all_feeds()
        print(f"\n[TOTAL] {len(articles)} artikelen opgehaald")

        # Analyze
        results = self.analyze_articles(articles, skip_existing)

        # Save to JSON
        if self.save_json and results:
            self._save_results_json(results, articles)

        # Summary
        output = {
            "success": True,
            "stats": self.stats,
            "results": [asdict(r) for r in results if not r.error],
            "errors": [asdict(r) for r in results if r.error]
        }

        print("\n" + "=" * 50)
        print("SUMMARY")
        print("=" * 50)
        print(f"Feeds verwerkt: {self.stats['feeds_processed']}")
        print(f"Artikelen opgehaald: {self.stats['articles_fetched']}")
        print(f"Artikelen geanalyseerd: {self.stats['articles_analyzed']}")
        print(f"Overgeslagen (bestaand): {self.stats['skipped_existing']}")
        print(f"Fouten: {self.stats['errors']}")

        if self.db:
            sentiment = self.db.get_sentiment_summary()
            print(f"\nSentiment (24h): {sentiment['avg_sentiment']:.2f}")
            print(f"  Bullish: {sentiment['bullish_count']} | Bearish: {sentiment['bearish_count']} | Neutral: {sentiment['neutral_count']}")

        return output

    def _save_results_json(self, results: List[AnalysisResult], articles: List[NewsArticle]):
        """Sla resultaten op als JSON"""
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filepath = JSON_OUTPUT_DIR / f"analysis_{timestamp}.json"

        # Combineer artikelen en analyses
        article_map = {a.id: asdict(a) for a in articles}

        output = {
            "timestamp": datetime.now().isoformat(),
            "analyses": []
        }

        for result in results:
            if result.error:
                continue

            article = article_map.get(result.article_id, {})
            output["analyses"].append({
                "article": article,
                "analysis": {
                    "sentiment_score": result.sentiment_score,
                    "market_impact": result.market_impact,
                    "key_entities": result.key_entities,
                    "summary": result.summary,
                    "analyzed_at": result.analyzed_at
                }
            })

        filepath.write_text(json.dumps(output, indent=2, ensure_ascii=False))
        print(f"\n[SAVED] {filepath}")

    def get_recent_analyses(self, limit: int = 50) -> List[Dict]:
        """Haal recente analyses op uit database"""
        if not self.db:
            return []
        return self.db.get_recent_analyses(limit)

    def get_sentiment_summary(self) -> Dict[str, Any]:
        """Haal sentiment samenvatting op"""
        if not self.db:
            return {}
        return self.db.get_sentiment_summary()


# === Convenience functions ===

def analyze_news(feeds: Optional[List[str]] = None) -> Dict[str, Any]:
    """Quick analyze met default settings"""
    analyzer = NewsAnalyzer()
    return analyzer.fetch_and_analyze(feeds=feeds)


def get_market_sentiment() -> Dict[str, Any]:
    """Haal huidige markt sentiment op"""
    analyzer = NewsAnalyzer()
    return analyzer.get_sentiment_summary()


def get_recent_news(limit: int = 20) -> List[Dict]:
    """Haal recente geanalyseerde artikelen op"""
    analyzer = NewsAnalyzer()
    return analyzer.get_recent_analyses(limit)


# === PostgreSQL Sync (Gazette Integratie) ===

def sync_to_postgres() -> Dict[str, Any]:
    """
    Synchroniseer analyses van SQLite naar PostgreSQL financial_news tabel.
    Dit maakt de data beschikbaar voor de Gazette API.
    """
    if not HAS_PSYCOPG2:
        return {"success": False, "error": "psycopg2 niet geinstalleerd"}

    db = NewsDatabase()
    analyses = db.get_recent_analyses(limit=100)

    if not analyses:
        return {"success": True, "synced": 0, "message": "Geen analyses om te syncen"}

    try:
        conn = psycopg2.connect(**PG_CONFIG)
        cur = conn.cursor()

        synced = 0
        for item in analyses:
            # Upsert naar financial_news
            cur.execute("""
                INSERT INTO financial_news
                (id, title, link, summary, source, published_at,
                 sentiment_score, market_impact, key_entities, ai_summary,
                 fetched_at, analyzed_at)
                VALUES (
                    %(id)s, %(title)s, %(link)s, %(summary)s, %(source)s,
                    %(published)s::timestamp, %(sentiment_score)s, %(market_impact)s,
                    %(key_entities)s::jsonb, %(ai_summary)s,
                    %(fetched_at)s::timestamp, %(analyzed_at)s::timestamp
                )
                ON CONFLICT (id) DO UPDATE SET
                    sentiment_score = EXCLUDED.sentiment_score,
                    market_impact = EXCLUDED.market_impact,
                    key_entities = EXCLUDED.key_entities,
                    ai_summary = EXCLUDED.ai_summary,
                    analyzed_at = EXCLUDED.analyzed_at
            """, {
                "id": hashlib.sha256(f"{item['title']}{item['link']}".encode()).hexdigest()[:16],
                "title": item["title"],
                "link": item["link"],
                "summary": item.get("summary", "")[:2000] if item.get("summary") else None,
                "source": item["source"],
                "published": item.get("published"),
                "sentiment_score": item["sentiment_score"],
                "market_impact": item["market_impact"],
                "key_entities": json.dumps(item.get("key_entities", [])),
                "ai_summary": item.get("summary", ""),
                "fetched_at": item.get("fetched_at"),
                "analyzed_at": item["analyzed_at"],
            })
            synced += 1

        conn.commit()
        cur.close()
        conn.close()

        print(f"[SYNC] {synced} artikelen gesynchroniseerd naar PostgreSQL")
        return {"success": True, "synced": synced}

    except Exception as e:
        print(f"[ERROR] PostgreSQL sync failed: {e}")
        return {"success": False, "error": str(e)}


# === CLI ===

if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Financial News Analyzer")
    parser.add_argument("--feeds", nargs="+", help="Specifieke feeds om te verwerken")
    parser.add_argument("--list-feeds", action="store_true", help="Toon beschikbare feeds")
    parser.add_argument("--summary", action="store_true", help="Toon sentiment summary")
    parser.add_argument("--recent", type=int, default=0, help="Toon N recente analyses")
    parser.add_argument("--no-skip", action="store_true", help="Analyseer ook bestaande artikelen opnieuw")
    parser.add_argument("--sync", action="store_true", help="Sync naar PostgreSQL (Gazette)")

    args = parser.parse_args()

    if args.list_feeds:
        print("Beschikbare feeds:")
        for name, url in DEFAULT_FEEDS.items():
            print(f"  - {name}: {url}")

    elif args.summary:
        summary = get_market_sentiment()
        print(json.dumps(summary, indent=2))

    elif args.recent:
        recent = get_recent_news(args.recent)
        for item in recent:
            sentiment = item["sentiment_score"]
            emoji = "📈" if sentiment > 0.3 else "📉" if sentiment < -0.3 else "➡️"
            print(f"{emoji} [{sentiment:+.2f}] {item['title'][:60]}")
            print(f"   {item['source']} | {item['market_impact']} impact")
            print()

    elif args.sync:
        result = sync_to_postgres()
        if result["success"]:
            print(f"Sync complete: {result.get('synced', 0)} artikelen")
        else:
            print(f"Sync failed: {result.get('error')}")
            exit(1)

    else:
        # Run full analysis + auto-sync
        result = analyze_news(feeds=args.feeds)

        if not result["success"]:
            print("[ERROR] Analysis failed")
            exit(1)

        # Auto-sync naar PostgreSQL
        sync_result = sync_to_postgres()
        if sync_result["success"]:
            print(f"\n[SYNC] {sync_result.get('synced', 0)} artikelen naar Gazette DB")
