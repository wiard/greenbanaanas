"""
Market Legends - Stock Data to Greenbanaanas Narratives
Transformeert echte marktbewegingen naar epische verhalen
"""

import os
import json
import yfinance as yf
from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List
from dataclasses import dataclass, asdict

try:
    import psycopg2
    HAS_PSYCOPG2 = True
except ImportError:
    HAS_PSYCOPG2 = False

from services.claude_client import ClaudeClient, get_client


# === WATCHLIST ===
WATCHLIST = {
    "ai_chips": ["NVDA", "AMD", "SMCI", "PLTR", "AI", "SOUN", "MRVL"],
    "defense": ["LMT", "RTX", "NOC", "LDOS", "KTOS", "PLTR"],
    "underdogs": ["IONQ", "RGTI", "RKLB", "JOBY", "LUNR", "ASTR"],
    "ev_energy": ["TSLA", "RIVN", "LCID", "PLUG", "FCEL", "CHPT"],
    "crypto_adjacent": ["COIN", "MSTR", "MARA", "RIOT", "CLSK"],
    "big_tech": ["AAPL", "MSFT", "GOOGL", "META", "AMZN"]
}

# === CEO PROFILES ===
CEO_PROFILES = {
    "NVDA": {"name": "Jensen Huang", "alias": "The Architect", "trait": "visionary leather-jacket wearing titan who bent reality to his will"},
    "PLTR": {"name": "Alex Karp", "alias": "The Oracle", "trait": "wild-haired data seer who whispers secrets to governments"},
    "AMD": {"name": "Lisa Su", "alias": "The Challenger", "trait": "calm strategist who outplays giants with surgical precision"},
    "SMCI": {"name": "Charles Liang", "alias": "The Builder", "trait": "silent server king building the backbone of AI"},
    "RKLB": {"name": "Peter Beck", "alias": "The Rocketeer", "trait": "Kiwi space maverick launching dreams into orbit"},
    "TSLA": {"name": "Elon Musk", "alias": "The Chaos Lord", "trait": "unpredictable genius who tweets markets into frenzy"},
    "META": {"name": "Mark Zuckerberg", "alias": "The Metaverse King", "trait": "robotic visionary building worlds within worlds"},
    "AAPL": {"name": "Tim Cook", "alias": "The Steward", "trait": "calm guardian of the trillion-dollar garden"},
    "MSFT": {"name": "Satya Nadella", "alias": "The Transformer", "trait": "quiet revolutionary who made the giant dance again"},
    "GOOGL": {"name": "Sundar Pichai", "alias": "The Indexer", "trait": "keeper of humanity's search history"},
    "AMZN": {"name": "Andy Jassy", "alias": "The Cloud King", "trait": "ruler of the invisible infrastructure"},
    "COIN": {"name": "Brian Armstrong", "alias": "The Crypto Sheriff", "trait": "lawman of the digital frontier"},
    "MSTR": {"name": "Michael Saylor", "alias": "The Bitcoin Prophet", "trait": "laser-eyed evangelist who bet it all on orange"},
    "IONQ": {"name": "Peter Chapman", "alias": "The Quantum Whisperer", "trait": "explorer of impossible probabilities"},
    "LMT": {"name": "Jim Taiclet", "alias": "The Warmaster", "trait": "silent supplier of global power projection"},
    "AI": {"name": "Siebel/Ghodsi", "alias": "The Data Twins", "trait": "architects of enterprise intelligence"},
    "SOUN": {"name": "Keyvan Mohajer", "alias": "The Voice", "trait": "teaching machines to listen and speak"},
}

# === STORY TYPES ===
STORY_TYPES = {
    "burner_phone_alert": {
        "description": "Urgent, mysterieus, insider-feeling. Korte zinnen. Burner Phone trilt.",
        "mood": "urgent",
        "min_move": 8.0
    },
    "winners_circle": {
        "description": "Triomfantelijk, episch, held op podium. Blobs vieren feest in The Park.",
        "mood": "bullish",
        "min_move": 5.0
    },
    "losers_lament": {
        "description": "Donker, dramatisch, val van een titan. Arbs ruiken bloed en circelen.",
        "mood": "bearish",
        "min_move": -5.0
    },
    "battle_report": {
        "description": "Twee bedrijven/CEO's in strijd. Spanning, rivalry, wie wint vandaag?",
        "mood": "tense",
        "min_move": 3.0
    },
    "quiet_accumulation": {
        "description": "Subtiel, onderhuids, slimme Blobs kopen in stilte. Niemand let op... nog niet.",
        "mood": "watchful",
        "min_move": 2.0
    }
}

# === PostgreSQL Config ===
PG_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": os.getenv("DB_PORT", "5432"),
    "database": os.getenv("DB_NAME", "greenbanaanas"),
    "user": os.getenv("DB_USER", "greenbanaanas"),
    "password": os.getenv("DB_PASSWORD", "greenbanaanas2026"),
}


@dataclass
class StockMove:
    """Een significante stock beweging"""
    ticker: str
    name: str
    price: float
    change_percent: float
    volume: int
    avg_volume: int
    market_cap: float
    sector: str
    category: str  # uit watchlist
    ceo: Optional[Dict] = None
    news: Optional[List[str]] = None


@dataclass
class MarketLegend:
    """Een gegenereerd verhaal"""
    ticker: str
    story_type: str
    headline: str
    narrative: str
    move: str
    ceo: Optional[Dict]
    sentiment: str
    entities: List[str]
    category: str
    price: float
    volume_ratio: float
    created_at: str


def get_all_tickers() -> List[str]:
    """Krijg alle tickers uit watchlist"""
    tickers = []
    for category, symbols in WATCHLIST.items():
        tickers.extend(symbols)
    return list(set(tickers))


def fetch_stock_data(tickers: List[str]) -> Dict[str, Any]:
    """Haal stock data op via yfinance"""
    data = {}

    try:
        # Batch download voor efficiency
        df = yf.download(tickers, period="2d", interval="1d", progress=False, threads=True)

        for ticker in tickers:
            try:
                if len(tickers) == 1:
                    close_prices = df['Close']
                    volumes = df['Volume']
                else:
                    close_prices = df['Close'][ticker]
                    volumes = df['Volume'][ticker]

                if len(close_prices) >= 2:
                    prev_close = close_prices.iloc[-2]
                    curr_close = close_prices.iloc[-1]
                    change_pct = ((curr_close - prev_close) / prev_close) * 100

                    # Haal extra info
                    stock = yf.Ticker(ticker)
                    info = stock.info

                    data[ticker] = {
                        "price": round(curr_close, 2),
                        "change_percent": round(change_pct, 2),
                        "volume": int(volumes.iloc[-1]) if not pd.isna(volumes.iloc[-1]) else 0,
                        "avg_volume": info.get("averageVolume", 0),
                        "market_cap": info.get("marketCap", 0),
                        "name": info.get("shortName", ticker),
                        "sector": info.get("sector", "Unknown"),
                    }
            except Exception as e:
                print(f"[WARN] {ticker}: {e}")
                continue

    except Exception as e:
        print(f"[ERROR] Batch download failed: {e}")

    return data


def fetch_stock_moves(min_move: float = 5.0) -> List[StockMove]:
    """Haal dagelijkse movers op (winners/losers)"""
    tickers = get_all_tickers()
    stock_data = fetch_stock_data(tickers)

    moves = []
    for ticker, data in stock_data.items():
        change = data.get("change_percent", 0)

        # Alleen significante moves
        if abs(change) >= min_move:
            # Vind category
            category = "other"
            for cat, symbols in WATCHLIST.items():
                if ticker in symbols:
                    category = cat
                    break

            move = StockMove(
                ticker=ticker,
                name=data.get("name", ticker),
                price=data.get("price", 0),
                change_percent=change,
                volume=data.get("volume", 0),
                avg_volume=data.get("avg_volume", 1),
                market_cap=data.get("market_cap", 0),
                sector=data.get("sector", "Unknown"),
                category=category,
                ceo=CEO_PROFILES.get(ticker),
                news=None
            )
            moves.append(move)

    # Sort by absolute move
    moves.sort(key=lambda x: abs(x.change_percent), reverse=True)
    return moves


def get_stock_news(ticker: str, limit: int = 3) -> List[str]:
    """Haal recent nieuws op voor een ticker"""
    try:
        stock = yf.Ticker(ticker)
        news = stock.news[:limit] if stock.news else []
        return [item.get("title", "") for item in news]
    except:
        return []


def categorize_story(move: StockMove) -> str:
    """Bepaal story type gebaseerd op move"""
    change = move.change_percent
    volume_ratio = move.volume / max(move.avg_volume, 1)

    # Extreme moves = burner phone
    if abs(change) >= 10 or (abs(change) >= 8 and volume_ratio > 2):
        return "burner_phone_alert"

    # Big winners
    if change >= 5:
        return "winners_circle"

    # Big losers
    if change <= -5:
        return "losers_lament"

    # Medium moves with high volume = battle
    if abs(change) >= 3 and volume_ratio > 1.5:
        return "battle_report"

    # Smaller moves
    return "quiet_accumulation"


def generate_legend(move: StockMove, client: Optional[ClaudeClient] = None) -> MarketLegend:
    """Genereer een verhaal met Claude"""
    if client is None:
        client = get_client()

    story_type = categorize_story(move)
    story_config = STORY_TYPES[story_type]

    # Haal nieuws op
    news = get_stock_news(move.ticker)
    news_text = " | ".join(news) if news else "Geen recent nieuws beschikbaar."

    # CEO info
    ceo = move.ceo or {"name": "Unknown CEO", "alias": "The Unknown", "trait": "mysterious leader"}

    # Build prompt
    prompt = f"""Je bent een financial storyteller voor The Greenbanaanas Gazette, een metaverse krant.

CONTEXT:
- Blobs: de winners, de slimme beleggers die vroeg instapten
- Arbs: de verliezers, de paniekverkoopers die te laat zijn
- Burner Phones: geheime insider alerts voor de elite
- Common Phones: normaal nieuws voor het gewone volk
- The Park: waar Blobs hun winsten vieren
- The Gazette: de krant die alles ziet

STOCK DATA:
{move.ticker} ({move.name}): {move.change_percent:+.1f}% vandaag
Prijs: ${move.price}
Volume: {move.volume:,} (normaal: {move.avg_volume:,})
Sector: {move.sector}

CEO: {ceo['name']} aka "{ceo['alias']}" - {ceo['trait']}

Recent nieuws: {news_text}

OPDRACHT:
Schrijf een {story_type.replace('_', ' ').upper()} in maximaal 80 woorden.
Stijl: {story_config['description']}

Regels:
- Film noir meets Wall Street
- CEO als held of schurk (afhankelijk van beweging)
- Verwijs naar Blobs, Arbs, of Burner Phones
- Nederlands, maar met Engelse finance-termen
- Dramatisch, punchy, memorable
- Begin DIRECT met het verhaal, geen intro

Geef ook een pakkende headline (max 8 woorden).

Format je antwoord als JSON:
{{"headline": "...", "narrative": "...", "entities": ["entity1", "entity2"]}}
"""

    try:
        response = client.ask(
            prompt=prompt,
            system="Je bent een meesterlijke financial storyteller. Output alleen valid JSON.",
            temperature=0.8,
            max_tokens=500
        )

        # Parse response
        clean = response.strip()
        if clean.startswith("```"):
            clean = clean.split("```")[1]
            if clean.startswith("json"):
                clean = clean[4:]

        result = json.loads(clean)

        return MarketLegend(
            ticker=move.ticker,
            story_type=story_type,
            headline=result.get("headline", f"{move.ticker} maakt beweging"),
            narrative=result.get("narrative", ""),
            move=f"{move.change_percent:+.1f}%",
            ceo=move.ceo,
            sentiment="bullish" if move.change_percent > 0 else "bearish",
            entities=result.get("entities", []),
            category=move.category,
            price=move.price,
            volume_ratio=round(move.volume / max(move.avg_volume, 1), 2),
            created_at=datetime.now().isoformat()
        )

    except Exception as e:
        print(f"[ERROR] Legend generation failed: {e}")
        # Fallback
        return MarketLegend(
            ticker=move.ticker,
            story_type=story_type,
            headline=f"{ceo['alias']} {'Triumphs' if move.change_percent > 0 else 'Falls'}",
            narrative=f"{move.name} beweegt {move.change_percent:+.1f}%. De markt reageert.",
            move=f"{move.change_percent:+.1f}%",
            ceo=move.ceo,
            sentiment="bullish" if move.change_percent > 0 else "bearish",
            entities=[move.sector],
            category=move.category,
            price=move.price,
            volume_ratio=round(move.volume / max(move.avg_volume, 1), 2),
            created_at=datetime.now().isoformat()
        )


def sync_legends_to_postgres(legends: List[MarketLegend]) -> Dict[str, Any]:
    """Sync legends naar PostgreSQL"""
    if not HAS_PSYCOPG2 or not legends:
        return {"success": False, "synced": 0}

    try:
        conn = psycopg2.connect(**PG_CONFIG)
        cur = conn.cursor()

        for legend in legends:
            cur.execute("""
                INSERT INTO market_legends
                (ticker, story_type, headline, narrative, move, ceo_name, ceo_alias,
                 sentiment, entities, category, price, volume_ratio, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (ticker, DATE(created_at)) DO UPDATE SET
                    story_type = EXCLUDED.story_type,
                    headline = EXCLUDED.headline,
                    narrative = EXCLUDED.narrative,
                    move = EXCLUDED.move,
                    sentiment = EXCLUDED.sentiment,
                    entities = EXCLUDED.entities,
                    price = EXCLUDED.price,
                    volume_ratio = EXCLUDED.volume_ratio,
                    created_at = EXCLUDED.created_at
            """, (
                legend.ticker,
                legend.story_type,
                legend.headline,
                legend.narrative,
                legend.move,
                legend.ceo.get("name") if legend.ceo else None,
                legend.ceo.get("alias") if legend.ceo else None,
                legend.sentiment,
                json.dumps(legend.entities),
                legend.category,
                float(legend.price),  # Convert numpy to Python float
                float(legend.volume_ratio),  # Convert numpy to Python float
                legend.created_at
            ))

        conn.commit()
        cur.close()
        conn.close()

        return {"success": True, "synced": len(legends)}
    except Exception as e:
        print(f"[ERROR] Sync failed: {e}")
        return {"success": False, "error": str(e)}


def run_market_legends(min_move: float = 3.0, max_legends: int = 5) -> Dict[str, Any]:
    """
    Hoofdfunctie: haal moves op en genereer legends
    """
    print("=" * 50)
    print("MARKET LEGENDS - Generating Stories...")
    print("=" * 50)

    # Haal moves op
    print("\n[FETCH] Scanning watchlist for movers...")
    moves = fetch_stock_moves(min_move=min_move)

    if not moves:
        print("[INFO] Geen significante moves gevonden vandaag")
        return {"success": True, "legends": [], "message": "No significant moves"}

    print(f"[FOUND] {len(moves)} stocks met >{min_move}% move")

    # Genereer legends voor top movers
    legends = []
    client = get_client()

    for move in moves[:max_legends]:
        print(f"\n[GENERATE] {move.ticker}: {move.change_percent:+.1f}%")
        legend = generate_legend(move, client)
        legends.append(legend)
        print(f"  -> {legend.story_type}: {legend.headline}")

    # Sync naar database
    sync_result = sync_legends_to_postgres(legends)

    print("\n" + "=" * 50)
    print(f"COMPLETE: {len(legends)} legends generated")
    if sync_result.get("success"):
        print(f"Synced to PostgreSQL: {sync_result.get('synced')}")
    print("=" * 50)

    return {
        "success": True,
        "legends": [asdict(l) for l in legends],
        "synced": sync_result.get("synced", 0)
    }


# === Convenience Functions ===

def get_latest_legends(limit: int = 5) -> List[Dict]:
    """Haal laatste legends op uit database"""
    if not HAS_PSYCOPG2:
        return []

    try:
        conn = psycopg2.connect(**PG_CONFIG)
        cur = conn.cursor()

        cur.execute("""
            SELECT ticker, story_type, headline, narrative, move,
                   ceo_name, ceo_alias, sentiment, entities, category,
                   price, volume_ratio, created_at
            FROM market_legends
            ORDER BY created_at DESC
            LIMIT %s
        """, (limit,))

        rows = cur.fetchall()
        cur.close()
        conn.close()

        legends = []
        for row in rows:
            legends.append({
                "ticker": row[0],
                "story_type": row[1],
                "headline": row[2],
                "narrative": row[3],
                "move": row[4],
                "ceo": {"name": row[5], "alias": row[6]} if row[5] else None,
                "sentiment": row[7],
                "entities": json.loads(row[8]) if row[8] else [],
                "category": row[9],
                "price": float(row[10]) if row[10] else 0,
                "volume_ratio": float(row[11]) if row[11] else 0,
                "created_at": row[12].isoformat() if row[12] else None
            })

        return legends
    except Exception as e:
        print(f"[ERROR] {e}")
        return []


# === CLI ===

if __name__ == "__main__":
    import argparse

    # Pandas import fix
    import pandas as pd

    parser = argparse.ArgumentParser(description="Market Legends Generator")
    parser.add_argument("--min-move", type=float, default=3.0, help="Minimum % move")
    parser.add_argument("--max", type=int, default=5, help="Max legends to generate")
    parser.add_argument("--scan", action="store_true", help="Alleen scannen, niet genereren")
    parser.add_argument("--recent", type=int, default=0, help="Toon N recente legends")

    args = parser.parse_args()

    if args.recent:
        legends = get_latest_legends(args.recent)
        for l in legends:
            emoji = "📈" if l["sentiment"] == "bullish" else "📉"
            print(f"\n{emoji} [{l['ticker']}] {l['move']}")
            print(f"   {l['headline']}")
            print(f"   Type: {l['story_type']}")

    elif args.scan:
        import pandas as pd
        moves = fetch_stock_moves(min_move=args.min_move)
        print(f"\nFound {len(moves)} movers (>{args.min_move}%):\n")
        for m in moves:
            emoji = "📈" if m.change_percent > 0 else "📉"
            print(f"{emoji} {m.ticker}: {m.change_percent:+.1f}% (${m.price})")
            if m.ceo:
                print(f"   CEO: {m.ceo['alias']}")

    else:
        import pandas as pd
        result = run_market_legends(min_move=args.min_move, max_legends=args.max)
        print(f"\nGenerated {len(result.get('legends', []))} legends")
