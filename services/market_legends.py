"""
Market Legends - Stock Data to Greenbanaanas Narratives
Transforms real market movements into epic stories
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

import random
import hashlib

try:
    import requests
    HAS_REQUESTS = True
except ImportError:
    HAS_REQUESTS = False

# Unsplash API key (optional - uses fallbacks if not set)
UNSPLASH_ACCESS_KEY = os.getenv("UNSPLASH_ACCESS_KEY", "")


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
    "NVDA": {"name": "Jensen Huang", "alias": "The Architect", "trait": "visionary leather-jacket wearing titan who bent reality to his will", "hq": "Santa Clara, California"},
    "PLTR": {"name": "Alex Karp", "alias": "The Oracle", "trait": "wild-haired data seer who whispers secrets to governments", "hq": "Denver, Colorado"},
    "AMD": {"name": "Lisa Su", "alias": "The Challenger", "trait": "calm strategist who outplays giants with surgical precision", "hq": "Santa Clara, California"},
    "SMCI": {"name": "Charles Liang", "alias": "The Builder", "trait": "silent server king building the backbone of AI", "hq": "San Jose, California"},
    "RKLB": {"name": "Peter Beck", "alias": "The Rocketeer", "trait": "Kiwi space maverick launching dreams into orbit", "hq": "Long Beach, California"},
    "TSLA": {"name": "Elon Musk", "alias": "The Chaos Lord", "trait": "unpredictable genius who tweets markets into frenzy", "hq": "Austin, Texas"},
    "META": {"name": "Mark Zuckerberg", "alias": "The Metaverse King", "trait": "robotic visionary building worlds within worlds", "hq": "Menlo Park, California"},
    "AAPL": {"name": "Tim Cook", "alias": "The Steward", "trait": "calm guardian of the trillion-dollar garden", "hq": "Cupertino, California"},
    "MSFT": {"name": "Satya Nadella", "alias": "The Transformer", "trait": "quiet revolutionary who made the giant dance again", "hq": "Redmond, Washington"},
    "GOOGL": {"name": "Sundar Pichai", "alias": "The Indexer", "trait": "keeper of humanity's search history", "hq": "Mountain View, California"},
    "AMZN": {"name": "Andy Jassy", "alias": "The Cloud King", "trait": "ruler of the invisible infrastructure", "hq": "Seattle, Washington"},
    "COIN": {"name": "Brian Armstrong", "alias": "The Crypto Sheriff", "trait": "lawman of the digital frontier", "hq": "San Francisco, California"},
    "MSTR": {"name": "Michael Saylor", "alias": "The Bitcoin Prophet", "trait": "laser-eyed evangelist who bet it all on orange", "hq": "Tysons Corner, Virginia"},
    "IONQ": {"name": "Peter Chapman", "alias": "The Quantum Whisperer", "trait": "explorer of impossible probabilities", "hq": "College Park, Maryland"},
    "LMT": {"name": "Jim Taiclet", "alias": "The Warmaster", "trait": "silent supplier of global power projection", "hq": "Bethesda, Maryland"},
    "AI": {"name": "Siebel/Ghodsi", "alias": "The Data Twins", "trait": "architects of enterprise intelligence", "hq": "Redwood City, California"},
    "SOUN": {"name": "Keyvan Mohajer", "alias": "The Voice", "trait": "teaching machines to listen and speak", "hq": "Santa Clara, California"},
    "LUNR": {"name": "Steve Altemus", "alias": "The Moon Walker", "trait": "Texan dreamer racing to plant flags on lunar soil", "hq": "Houston, Texas"},
    "MRVL": {"name": "Matt Murphy", "alias": "The Connector", "trait": "quiet enabler of the data center revolution", "hq": "Wilmington, Delaware"},
    "RTX": {"name": "Greg Hayes", "alias": "The Arsenal", "trait": "forging the weapons that shape geopolitics", "hq": "Arlington, Virginia"},
    "NOC": {"name": "Kathy Warden", "alias": "The Stealth Queen", "trait": "keeper of America's invisible fleet", "hq": "Falls Church, Virginia"},
    "RIVN": {"name": "RJ Scaringe", "alias": "The Adventurer", "trait": "building trucks for the end of the world", "hq": "Irvine, California"},
    "JOBY": {"name": "JoeBen Bevirt", "alias": "The Sky Dreamer", "trait": "making flying cars finally real", "hq": "Santa Cruz, California"},
}

# === ARTICLE TYPES ===
ARTICLE_TYPES = {
    "market_legend": {
        "icon": "📈",
        "perspective": "neutral",
        "description": "CEO drama, major moves",
        "access_level": "all",
        "ech_cost_burner": 0,
        "ech_cost_common": 0
    },
    "blob_report": {
        "icon": "🟢",
        "perspective": "blob",
        "description": "Winners analysis, smart money",
        "access_level": "all",
        "ech_cost_burner": 0,
        "ech_cost_common": 0
    },
    "arb_alert": {
        "icon": "🔴",
        "perspective": "arb",
        "description": "Panic reports, exit warnings",
        "access_level": "all",
        "ech_cost_burner": 0,
        "ech_cost_common": 0
    },
    "burner_exclusive": {
        "icon": "📱",
        "perspective": "insider",
        "description": "Insider scoops, early info",
        "access_level": "burner",
        "ech_cost_burner": 5,
        "ech_cost_common": 10
    },
    "confrontation": {
        "icon": "⚔️",
        "perspective": "battle",
        "description": "Blob vs Arb showdowns",
        "access_level": "all",
        "ech_cost_burner": 0,
        "ech_cost_common": 0
    },
    "ech_update": {
        "icon": "💰",
        "perspective": "economy",
        "description": "$ECH token news",
        "access_level": "all",
        "ech_cost_burner": 0,
        "ech_cost_common": 0
    },
    "park_report": {
        "icon": "🎰",
        "perspective": "betting",
        "description": "The Park outcomes",
        "access_level": "all",
        "ech_cost_burner": 0,
        "ech_cost_common": 0
    }
}

# === PERSPECTIVE PROMPTS ===
PERSPECTIVE_PROMPTS = {
    "blob": """Write from the perspective of a smug, successful Blob investor.
They use Burner Phones. They knew before everyone else.
Tone: triumphant, slightly condescending, insider knowledge.
Reference: The Park celebrations, $ECH gains, Common Phone users being late.
Write 100-150 words. English only. Start directly with the narrative.""",

    "arb": """Write from the perspective of panicking Arb traders.
They're always late, always wrong, always losing.
Tone: desperate, fearful, regretful.
Reference: missed signals, Common Phone delays, Blob dominance, crushing losses.
Write 100-150 words. English only. Start directly with the narrative.""",

    "insider": """Write like a secret insider tip passed through encrypted Burner Phone channels.
Short, cryptic, urgent. The kind of info that moves markets before anyone knows.
Tone: mysterious, urgent, valuable, exclusive.
Start with: "BURNER ALERT:" or "EYES ONLY:"
Write 80-100 words. English only. Cryptic and punchy.""",

    "neutral": """Write balanced financial journalism for The Greenbanaanas Gazette.
Report the facts with dramatic flair but without taking sides.
Reference both Blobs (winners) and Arbs (losers) and how the market moved.
Write 150-200 words. English only. Newspaper style."""
}

# === STORY TYPES ===
STORY_TYPES = {
    "burner_phone_alert": {
        "description": "Urgent, mysterious, insider-feeling. Short sentences. Burner Phone buzzing.",
        "mood": "urgent",
        "min_move": 8.0
    },
    "winners_circle": {
        "description": "Triumphant, epic, hero on podium. Blobs celebrate in The Park.",
        "mood": "bullish",
        "min_move": 5.0
    },
    "losers_lament": {
        "description": "Dark, dramatic, fall of a titan. Arbs smell blood and circle.",
        "mood": "bearish",
        "min_move": -5.0
    },
    "battle_report": {
        "description": "Two companies/CEOs in battle. Tension, rivalry, who wins today?",
        "mood": "tense",
        "min_move": 3.0
    },
    "quiet_accumulation": {
        "description": "Subtle, under the radar, smart Blobs buying silently. Nobody's watching... yet.",
        "mood": "watchful",
        "min_move": 2.0
    }
}

# === TICKER DOMAINS (for Clearbit logos) ===
TICKER_DOMAINS = {
    "NVDA": "nvidia.com",
    "PLTR": "palantir.com",
    "AMD": "amd.com",
    "LUNR": "intuitivemachines.com",
    "SMCI": "supermicro.com",
    "AI": "c3.ai",
    "SOUN": "soundhound.ai",
    "LMT": "lockheedmartin.com",
    "RTX": "rtx.com",
    "NOC": "northropgrumman.com",
    "LDOS": "leidos.com",
    "KTOS": "kratosdefense.com",
    "IONQ": "ionq.com",
    "RGTI": "rigetti.com",
    "RKLB": "rocketlabusa.com",
    "JOBY": "jobyaviation.com",
    "TSLA": "tesla.com",
    "RIVN": "rivian.com",
    "LCID": "lucidmotors.com",
    "COIN": "coinbase.com",
    "MSTR": "microstrategy.com",
    "MARA": "mara.com",
    "AAPL": "apple.com",
    "MSFT": "microsoft.com",
    "GOOGL": "google.com",
    "META": "meta.com",
    "AMZN": "amazon.com",
    "MRVL": "marvell.com",
}

# === TICKER IMAGES (hardcoded reliable Unsplash URLs) ===
TICKER_IMAGES = {
    "LUNR": "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400",  # spacecraft
    "RKLB": "https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400",  # rocket launch
    "NVDA": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400",  # circuit board
    "PLTR": "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400",     # data dashboard
    "AMD": "https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=400",      # cpu chip
    "SMCI": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400",     # server room
    "KTOS": "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400",  # drone
    "LMT": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400",   # fighter jet
    "RTX": "https://images.unsplash.com/photo-1569982175971-d92b01cf8694?w=400",   # missile defense
    "NOC": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400",   # stealth
    "IONQ": "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400",  # quantum
    "SOUN": "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400",  # sound waves
    "AI": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400",    # AI brain
    "TSLA": "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400",     # electric car
    "RIVN": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400",     # truck offroad
    "COIN": "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=400",  # bitcoin
    "MSTR": "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=400",  # bitcoin
    "META": "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=400",  # VR headset
    "AAPL": "https://images.unsplash.com/photo-1491933382434-500287f9b54b?w=400",  # apple products
    "MSFT": "https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=400",  # cloud
    "GOOGL": "https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=400", # google
    "AMZN": "https://images.unsplash.com/photo-1523474253046-8cd2748b5fd2?w=400",  # warehouse
    "JOBY": "https://images.unsplash.com/photo-1559060017-445fb0722e55?w=400",     # flying
    "MRVL": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400",  # chip
    "RGTI": "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400",  # quantum
}

# === SECTOR IMAGES (fallback for tickers not in TICKER_IMAGES) ===
SECTOR_IMAGES = {
    "ai_chips": "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400",
    "defense": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400",
    "underdogs": "https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?w=400",
    "ev_energy": "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400",
    "crypto_adjacent": "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?w=400",
    "big_tech": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400",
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
    """A significant stock movement"""
    ticker: str
    name: str
    price: float
    change_percent: float
    volume: int
    avg_volume: int
    market_cap: float
    sector: str
    category: str  # from watchlist
    ceo: Optional[Dict] = None
    news: Optional[List[str]] = None


@dataclass
class MarketLegend:
    """A generated story"""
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
    logo_url: Optional[str] = None
    header_image: Optional[str] = None
    # New article ecosystem fields
    article_type: str = "market_legend"
    access_level: str = "all"
    perspective: str = "neutral"
    ech_cost_burner: int = 0
    ech_cost_common: int = 0
    release_burner: Optional[str] = None
    release_common: Optional[str] = None
    parent_id: Optional[int] = None


# === IMAGE HELPER FUNCTIONS ===

def get_logo_url(ticker: str) -> Optional[str]:
    """Get company logo URL from Clearbit"""
    domain = TICKER_DOMAINS.get(ticker)
    if domain:
        return f"https://logo.clearbit.com/{domain}"
    return None


def get_header_image(ticker: str, category: str) -> str:
    """Get header image URL from hardcoded reliable Unsplash URLs"""

    # Get ticker-specific image first
    if ticker in TICKER_IMAGES:
        return TICKER_IMAGES[ticker]

    # Fallback to sector image
    if category in SECTOR_IMAGES:
        return SECTOR_IMAGES[category]

    # Default fallback
    return "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400"


def get_all_tickers() -> List[str]:
    """Get all tickers from watchlist"""
    tickers = []
    for category, symbols in WATCHLIST.items():
        tickers.extend(symbols)
    return list(set(tickers))


def fetch_stock_data(tickers: List[str]) -> Dict[str, Any]:
    """Fetch stock data via yfinance"""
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

                    # Get extra info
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
    """Fetch daily movers (winners/losers)"""
    tickers = get_all_tickers()
    stock_data = fetch_stock_data(tickers)

    moves = []
    for ticker, data in stock_data.items():
        change = data.get("change_percent", 0)

        # Only significant moves
        if abs(change) >= min_move:
            # Find category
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
    """Fetch recent news for a ticker"""
    try:
        stock = yf.Ticker(ticker)
        news = stock.news[:limit] if stock.news else []
        return [item.get("title", "") for item in news]
    except:
        return []


def categorize_story(move: StockMove) -> str:
    """Determine story type based on move"""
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
    """Generate a story with Claude"""
    if client is None:
        client = get_client()

    story_type = categorize_story(move)
    story_config = STORY_TYPES[story_type]

    # Fetch news
    news = get_stock_news(move.ticker)
    news_text = " | ".join(news) if news else "No recent news available."

    # CEO info
    ceo = move.ceo or {"name": "Unknown CEO", "alias": "The Unknown", "trait": "mysterious leader"}

    # Build prompt
    prompt = f"""You are a financial storyteller for The Greenbanaanas Gazette, a metaverse newspaper.

CONTEXT:
- Blobs: the winners, smart investors who got in early
- Arbs: the losers, panic sellers who are always too late
- Burner Phones: secret insider alerts for the elite
- Common Phones: regular news for common folk
- The Park: where Blobs celebrate their winnings
- The Gazette: the newspaper that sees everything

STOCK DATA:
{move.ticker} ({move.name}): {move.change_percent:+.1f}% today
Price: ${move.price}
Volume: {move.volume:,} (normal: {move.avg_volume:,})
Sector: {move.sector}

CEO: {ceo['name']} aka "{ceo['alias']}" - {ceo['trait']}

Recent news: {news_text}

TASK:
Write a {story_type.replace('_', ' ').upper()} in maximum 80 words.
Style: {story_config['description']}

Rules:
- Film noir meets Wall Street
- CEO as hero or villain (depending on movement)
- Reference Blobs, Arbs, or Burner Phones
- English with finance terms
- Dramatic, punchy, memorable
- Start DIRECTLY with the story, no intro

Also provide a catchy headline (max 8 words).

Format your answer as JSON:
{{"headline": "...", "narrative": "...", "entities": ["entity1", "entity2"]}}
"""

    try:
        response = client.ask(
            prompt=prompt,
            system="You are a masterful financial storyteller. Output only valid JSON.",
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

        sentiment = "bullish" if move.change_percent > 0 else "bearish"
        return MarketLegend(
            ticker=move.ticker,
            story_type=story_type,
            headline=result.get("headline", f"{move.ticker} Makes a Move"),
            narrative=result.get("narrative", ""),
            move=f"{move.change_percent:+.1f}%",
            ceo=move.ceo,
            sentiment=sentiment,
            entities=result.get("entities", []),
            category=move.category,
            price=move.price,
            volume_ratio=round(move.volume / max(move.avg_volume, 1), 2),
            created_at=datetime.now().isoformat(),
            logo_url=get_logo_url(move.ticker),
            header_image=get_header_image(move.ticker, move.category)
        )

    except Exception as e:
        print(f"[ERROR] Legend generation failed: {e}")
        # Fallback
        sentiment = "bullish" if move.change_percent > 0 else "bearish"
        return MarketLegend(
            ticker=move.ticker,
            story_type=story_type,
            headline=f"{ceo['alias']} {'Triumphs' if move.change_percent > 0 else 'Falls'}",
            narrative=f"{move.name} moves {move.change_percent:+.1f}%. The market reacts.",
            move=f"{move.change_percent:+.1f}%",
            ceo=move.ceo,
            sentiment=sentiment,
            entities=[move.sector],
            category=move.category,
            price=move.price,
            volume_ratio=round(move.volume / max(move.avg_volume, 1), 2),
            created_at=datetime.now().isoformat(),
            logo_url=get_logo_url(move.ticker),
            header_image=get_header_image(move.ticker, move.category)
        )


def generate_featured_legend(move: StockMove, client: Optional[ClaudeClient] = None) -> MarketLegend:
    """Generate a LONG featured story for the homepage (200-300 words)"""
    if client is None:
        client = get_client()

    story_type = categorize_story(move)
    story_config = STORY_TYPES[story_type]

    # Fetch news
    news = get_stock_news(move.ticker, limit=5)
    news_text = " | ".join(news) if news else "No recent news available."

    # CEO info with HQ
    ceo = move.ceo or {"name": "Unknown CEO", "alias": "The Unknown", "trait": "mysterious leader", "hq": "Unknown"}
    hq = ceo.get("hq", "Silicon Valley")

    # Calculate tension based on volatility
    volume_ratio = move.volume / max(move.avg_volume, 1)
    tension = min(99, int(50 + abs(move.change_percent) * 3 + volume_ratio * 10))

    prompt = f"""You are the editor-in-chief of The Greenbanaanas Gazette, a metaverse newspaper styled like 1920s Wall Street journalism.

THE WORLD OF GREENBANAANAS:
- Blobs: the winners, early investors who always know. They celebrate in The Park with champagne.
- Arbs: the losers, panic sellers always too late. They wander defeated through metaverse streets.
- Burner Phones: elite insider alert devices that buzz with secret tips before anyone else knows.
- Common Phones: regular news devices for ordinary folk who get the news last.
- The Park: luxury district where Blobs toast victories under neon lights.
- The Gazette: the all-seeing newspaper that reports the truth others fear to print.

TODAY'S LEAD STORY:
Ticker: {move.ticker} ({move.name})
Movement: {move.change_percent:+.1f}%
Current Price: ${move.price}
Volume: {move.volume:,} vs average {move.avg_volume:,} ({volume_ratio:.1f}x normal)
Sector: {move.sector}
Headquarters: {hq}

THE PROTAGONIST:
{ceo['name']} - known in the metaverse as "{ceo['alias']}"
Character: {ceo['trait']}

RECENT NEWS: {news_text}

ASSIGNMENT:
Write a 200-250 word FRONT PAGE STORY for The Greenbanaanas Gazette.
Story type: {story_type.replace('_', ' ').upper()}

MANDATORY ELEMENTS:
1. Open with a cinematic scene (location, atmosphere, tension)
2. Feature {ceo['alias']} as the central character - describe their actions/reactions
3. Show the Blobs' reaction (celebrating if bullish, nervously watching if bearish)
4. Show the Arbs' fate (panicking, crying, scrambling)
5. Include a Burner Phone moment - the elite getting the alert
6. Include specific price/percentage in the narrative naturally
7. End with a mysterious forward-looking statement or ominous hint
8. Write in dramatic, punchy sentences. Film noir meets financial thriller.
9. ALL TEXT MUST BE IN ENGLISH.

HEADLINE: Maximum 8 words, dramatic, memorable, captures the essence.

Format ONLY as valid JSON:
{{"headline": "Your Headline Here", "narrative": "Your 200-250 word story here...", "entities": ["entity1", "entity2"]}}
"""

    try:
        response = client.ask(
            prompt=prompt,
            system="You are a legendary financial journalist writing for a noir-style metaverse newspaper. Output ONLY valid JSON. Write dramatically, cinematically, 200-250 words minimum. English only.",
            temperature=0.9,
            max_tokens=1200
        )

        # Parse response
        clean = response.strip()
        if clean.startswith("```"):
            clean = clean.split("```")[1]
            if clean.startswith("json"):
                clean = clean[4:]

        result = json.loads(clean)

        sentiment = "bullish" if move.change_percent > 0 else "bearish"
        return MarketLegend(
            ticker=move.ticker,
            story_type=story_type,
            headline=result.get("headline", f"{ceo['alias']} Moves Markets"),
            narrative=result.get("narrative", ""),
            move=f"{move.change_percent:+.1f}%",
            ceo=move.ceo,
            sentiment=sentiment,
            entities=result.get("entities", []),
            category=move.category,
            price=move.price,
            volume_ratio=round(volume_ratio, 2),
            created_at=datetime.now().isoformat(),
            logo_url=get_logo_url(move.ticker),
            header_image=get_header_image(move.ticker, move.category)
        )

    except Exception as e:
        print(f"[ERROR] Featured legend generation failed: {e}")
        # Generate rich fallback narrative
        return _generate_fallback_featured(move, ceo, hq, volume_ratio, story_type)


def _generate_fallback_featured(move: StockMove, ceo: Dict, hq: str, volume_ratio: float, story_type: str) -> MarketLegend:
    """Generate a rich fallback story when Claude API is unavailable"""
    direction = "surges" if move.change_percent > 0 else "plunges"
    blob_action = "pop champagne corks" if move.change_percent > 0 else "watch nervously"
    arb_action = "scramble for exits" if move.change_percent > 0 else "smell blood in the water"
    mood = "euphoria" if move.change_percent > 0 else "panic"

    narrative = f"""The screens in {hq} flash red and green as {ceo['alias']} watches the numbers roll. {move.ticker} {direction} {abs(move.change_percent):.1f}% to ${move.price}, and across the metaverse, Burner Phones are buzzing with the alert that will make or break fortunes tonight.

In The Park, the Blobs {blob_action}. They saw this coming—they always do. Their early positions are paying off handsomely, and the neon lights of celebration flicker across their smug faces. Volume is running at {volume_ratio:.1f}x normal as the rest of the market scrambles to catch up.

Meanwhile, the Arbs {arb_action}. Their Common Phones light up with the news everyone else already knew. Too late, as always. The streets of the metaverse echo with their desperate trades and whispered regrets.

{ceo['name']}, the {ceo['trait']}, remains silent in their corner office. The market has spoken, and {move.name} has delivered its verdict. But those who truly understand know this is just the beginning. The real move hasn't even started yet.

What comes next? Only the Burner Phone elite will know first. The rest will read about it tomorrow—in The Gazette."""

    headline = f"{ceo['alias']} {'Triumphs' if move.change_percent > 0 else 'Falls'} as {move.ticker} {'Soars' if move.change_percent > 0 else 'Crashes'}"
    sentiment = "bullish" if move.change_percent > 0 else "bearish"

    now = datetime.now()
    return MarketLegend(
        ticker=move.ticker,
        story_type=story_type,
        headline=headline,
        narrative=narrative,
        move=f"{move.change_percent:+.1f}%",
        ceo=move.ceo,
        sentiment=sentiment,
        entities=[move.name, ceo['name'], move.sector],
        category=move.category,
        price=move.price,
        volume_ratio=round(volume_ratio, 2),
        created_at=now.isoformat(),
        logo_url=get_logo_url(move.ticker),
        header_image=get_header_image(move.ticker, move.category),
        article_type="market_legend",
        access_level="all",
        perspective="neutral",
        ech_cost_burner=0,
        ech_cost_common=0,
        release_burner=now.isoformat(),
        release_common=(now + timedelta(hours=24)).isoformat()
    )


def generate_blob_report(move: StockMove, parent_id: Optional[int] = None, client: Optional[ClaudeClient] = None) -> MarketLegend:
    """Generate a Blob perspective article - smug winners"""
    if client is None:
        client = get_client()

    ceo = move.ceo or {"name": "Unknown", "alias": "The Unknown", "trait": "mysterious leader"}
    direction = "rockets" if move.change_percent > 0 else "craters"
    outcome = "victory" if move.change_percent > 0 else "warned us"

    prompt = f"""THE GREENBANAANAS GAZETTE - BLOB REPORT

STOCK: {move.ticker} ({move.name}) {move.change_percent:+.1f}%
PRICE: ${move.price}
CEO: {ceo['alias']}

{PERSPECTIVE_PROMPTS['blob']}

Write about how the Blobs predicted this {move.ticker} move. They had Burner Phone alerts.
They're celebrating in The Park now with their $ECH gains.
Format: {{"headline": "...", "narrative": "..."}}
"""

    try:
        response = client.ask(prompt=prompt, system="You are a Blob reporter. Output JSON only.", temperature=0.85, max_tokens=600)
        clean = response.strip()
        if clean.startswith("```"): clean = clean.split("```")[1].replace("json", "")
        result = json.loads(clean)
        headline = result.get("headline", f"Blobs Celebrate as {move.ticker} {outcome.title()}")
        narrative = result.get("narrative", "")
    except:
        headline = f"Blobs Knew: {move.ticker} {direction.title()} {abs(move.change_percent):.1f}%"
        narrative = f"""Another day, another win for the green-marked elite. The Blobs saw {move.ticker}'s {move.change_percent:+.1f}% move coming from a mile away—their Burner Phones buzzed with the alert hours before the Common Phone masses caught wind.

In The Park, champagne flows freely tonight. {ceo['alias']}'s latest move was no surprise to those with insider access. "We positioned last week," one Blob smirked, counting his $ECH gains on his encrypted device. "While the Arbs were still reading yesterday's news on their Common Phones, we were already in."

The numbers don't lie: {move.ticker} now sits at ${move.price}, volume running {move.volume / max(move.avg_volume, 1):.1f}x normal. For the Blobs, it's just another Tuesday. For everyone else? They'll read about it in tomorrow's Gazette—24 hours too late."""

    now = datetime.now()
    return MarketLegend(
        ticker=move.ticker,
        story_type="blob_report",
        headline=headline,
        narrative=narrative,
        move=f"{move.change_percent:+.1f}%",
        ceo=move.ceo,
        sentiment="bullish" if move.change_percent > 0 else "bearish",
        entities=[move.name, "Blobs", "The Park"],
        category=move.category,
        price=move.price,
        volume_ratio=round(move.volume / max(move.avg_volume, 1), 2),
        created_at=now.isoformat(),
        logo_url=get_logo_url(move.ticker),
        header_image=get_header_image(move.ticker, move.category),
        article_type="blob_report",
        access_level="all",
        perspective="blob",
        ech_cost_burner=0,
        ech_cost_common=0,
        release_burner=now.isoformat(),
        release_common=(now + timedelta(hours=12)).isoformat(),
        parent_id=parent_id
    )


def generate_arb_alert(move: StockMove, parent_id: Optional[int] = None, client: Optional[ClaudeClient] = None) -> MarketLegend:
    """Generate an Arb perspective article - panicking losers"""
    if client is None:
        client = get_client()

    ceo = move.ceo or {"name": "Unknown", "alias": "The Unknown", "trait": "mysterious leader"}
    disaster = "exploded" if move.change_percent > 0 else "collapsed"

    prompt = f"""THE GREENBANAANAS GAZETTE - ARB ALERT

STOCK: {move.ticker} ({move.name}) {move.change_percent:+.1f}%
PRICE: ${move.price}
CEO: {ceo['alias']}

{PERSPECTIVE_PROMPTS['arb']}

Write about Arb traders panicking over {move.ticker}. They're always late, always wrong.
Their Common Phones gave them the news too late. They're losing money.
Format: {{"headline": "...", "narrative": "..."}}
"""

    try:
        response = client.ask(prompt=prompt, system="You are an Arb panic reporter. Output JSON only.", temperature=0.85, max_tokens=600)
        clean = response.strip()
        if clean.startswith("```"): clean = clean.split("```")[1].replace("json", "")
        result = json.loads(clean)
        headline = result.get("headline", f"Arbs Crushed as {move.ticker} {disaster.title()}")
        narrative = result.get("narrative", "")
    except:
        headline = f"ARB ALERT: {move.ticker} {disaster.title()} - Casualties Mount"
        loss_type = "shorts squeezed into oblivion" if move.change_percent > 0 else "longs liquidated en masse"
        narrative = f"""Chaos in the trading pits. The Arbs never saw it coming—or rather, they saw it 24 hours too late, when their Common Phones finally buzzed with news the Blobs already knew.

{move.ticker} {disaster} {abs(move.change_percent):.1f}% to ${move.price}, leaving a trail of {loss_type}. The metaverse streets echo with desperate cries as stop-losses trigger in cascades. "My position... it's gone," one Arb muttered, staring at his Common Phone in disbelief.

While {ceo['alias']} remains silent in their tower, the Arbs scramble for exits that no longer exist. Volume hit {move.volume / max(move.avg_volume, 1):.1f}x normal—most of it panic selling. In The Park, the Blobs watch the carnage unfold, raising glasses to another perfect prediction.

The Gazette warned you. But you were reading yesterday's paper."""

    now = datetime.now()
    return MarketLegend(
        ticker=move.ticker,
        story_type="arb_alert",
        headline=headline,
        narrative=narrative,
        move=f"{move.change_percent:+.1f}%",
        ceo=move.ceo,
        sentiment="bearish" if move.change_percent > 0 else "bullish",  # Inverse for Arbs
        entities=[move.name, "Arbs", "Common Phone"],
        category=move.category,
        price=move.price,
        volume_ratio=round(move.volume / max(move.avg_volume, 1), 2),
        created_at=now.isoformat(),
        logo_url=get_logo_url(move.ticker),
        header_image=get_header_image(move.ticker, move.category),
        article_type="arb_alert",
        access_level="all",
        perspective="arb",
        ech_cost_burner=0,
        ech_cost_common=0,
        release_burner=now.isoformat(),
        release_common=(now + timedelta(hours=12)).isoformat(),
        parent_id=parent_id
    )


def generate_burner_exclusive(move: StockMove, client: Optional[ClaudeClient] = None) -> MarketLegend:
    """Generate a Burner Phone exclusive - insider tip style"""
    if client is None:
        client = get_client()

    ceo = move.ceo or {"name": "Unknown", "alias": "The Unknown", "trait": "mysterious leader"}

    prompt = f"""BURNER PHONE EXCLUSIVE - ENCRYPTED CHANNEL

INCOMING: {move.ticker} {move.change_percent:+.1f}% @ ${move.price}
SOURCE: {ceo['alias']} inner circle

{PERSPECTIVE_PROMPTS['insider']}

This is premium intel for Burner Phone users only. Cryptic, urgent, valuable.
Format: {{"headline": "...", "narrative": "..."}}
"""

    try:
        response = client.ask(prompt=prompt, system="You write encrypted Burner Phone alerts. Output JSON only.", temperature=0.9, max_tokens=400)
        clean = response.strip()
        if clean.startswith("```"): clean = clean.split("```")[1].replace("json", "")
        result = json.loads(clean)
        headline = result.get("headline", f"EYES ONLY: {move.ticker} Intel")
        narrative = result.get("narrative", "")
    except:
        headline = f"📱 BURNER ALERT: {move.ticker} - Act Now"
        direction = "↑" if move.change_percent > 0 else "↓"
        narrative = f"""EYES ONLY - BURNER CHANNEL ALPHA

{move.ticker} {direction} {abs(move.change_percent):.1f}%. This is not a drill.

{ceo['alias']} made a move. The Common Phone crowd won't know for 24hrs. You're seeing this now because you're one of us.

Position accordingly. Delete after reading.

Volume: {move.volume / max(move.avg_volume, 1):.1f}x. Smart money moving.

The Park is buzzing. Be there or be nowhere.

— End transmission —"""

    now = datetime.now()
    return MarketLegend(
        ticker=move.ticker,
        story_type="burner_exclusive",
        headline=headline,
        narrative=narrative,
        move=f"{move.change_percent:+.1f}%",
        ceo=move.ceo,
        sentiment="bullish" if move.change_percent > 0 else "bearish",
        entities=[move.name, "Burner Phone", "Alpha Channel"],
        category=move.category,
        price=move.price,
        volume_ratio=round(move.volume / max(move.avg_volume, 1), 2),
        created_at=now.isoformat(),
        logo_url=get_logo_url(move.ticker),
        header_image=get_header_image(move.ticker, move.category),
        article_type="burner_exclusive",
        access_level="burner",
        perspective="insider",
        ech_cost_burner=5,
        ech_cost_common=10,
        release_burner=now.isoformat(),
        release_common=(now + timedelta(hours=48)).isoformat()
    )


def sync_legends_to_postgres(legends: List[MarketLegend]) -> Dict[str, Any]:
    """Sync legends to PostgreSQL with article ecosystem fields"""
    if not HAS_PSYCOPG2 or not legends:
        return {"success": False, "synced": 0}

    synced_ids = []
    try:
        conn = psycopg2.connect(**PG_CONFIG)
        cur = conn.cursor()

        for i, legend in enumerate(legends):
            # First market_legend is featured
            is_featured = (i == 0 and legend.article_type == "market_legend")
            # Get HQ location from CEO profile
            location = legend.ceo.get("hq", "Unknown") if legend.ceo else "Unknown"
            # Calculate tension
            tension = min(99, int(50 + abs(float(legend.move.replace('%', '').replace('+', ''))) * 3 + legend.volume_ratio * 10))

            # Insert with RETURNING to get the ID
            cur.execute("""
                INSERT INTO market_legends
                (ticker, story_type, headline, narrative, move, ceo_name, ceo_alias,
                 sentiment, entities, category, price, volume_ratio, location, tension, is_featured,
                 logo_url, header_image, article_type, access_level, perspective,
                 ech_cost_burner, ech_cost_common, release_burner, release_common, parent_id, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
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
                float(legend.price),
                float(legend.volume_ratio),
                location,
                tension,
                is_featured,
                legend.logo_url,
                legend.header_image,
                legend.article_type,
                legend.access_level,
                legend.perspective,
                legend.ech_cost_burner,
                legend.ech_cost_common,
                legend.release_burner,
                legend.release_common,
                legend.parent_id,
                legend.created_at
            ))
            row = cur.fetchone()
            if row:
                synced_ids.append(row[0])

        conn.commit()
        cur.close()
        conn.close()

        return {"success": True, "synced": len(synced_ids), "ids": synced_ids}
    except Exception as e:
        print(f"[ERROR] Sync failed: {e}")
        return {"success": False, "error": str(e)}


def run_market_legends(min_move: float = 3.0, max_legends: int = 5, dual_perspective: bool = True) -> Dict[str, Any]:
    """
    Main function: fetch moves and generate legends with dual perspectives
    """
    print("=" * 50)
    print("MARKET LEGENDS - Generating Stories...")
    print("=" * 50)

    # Fetch moves
    print("\n[FETCH] Scanning watchlist for movers...")
    moves = fetch_stock_moves(min_move=min_move)

    if not moves:
        print("[INFO] No significant moves found today")
        return {"success": True, "legends": [], "message": "No significant moves"}

    print(f"[FOUND] {len(moves)} stocks met >{min_move}% move")

    all_articles = []
    client = get_client()

    for i, move in enumerate(moves[:max_legends]):
        print(f"\n[GENERATE] {move.ticker}: {move.change_percent:+.1f}%")

        # 1. Main article (market_legend)
        if i == 0:
            print("  -> FEATURED STORY (long narrative)")
            main_article = generate_featured_legend(move, client)
        else:
            main_article = generate_legend(move, client)

        all_articles.append(main_article)
        print(f"  -> {main_article.article_type}: {main_article.headline}")

        # Sync main article first to get its ID
        sync_main = sync_legends_to_postgres([main_article])
        parent_id = sync_main.get("ids", [None])[0] if sync_main.get("success") else None

        if dual_perspective and parent_id:
            # 2. Blob Report (winners perspective)
            print(f"  -> Generating Blob Report...")
            blob_article = generate_blob_report(move, parent_id=parent_id, client=client)
            all_articles.append(blob_article)
            print(f"     🟢 {blob_article.headline[:50]}...")

            # 3. Arb Alert (losers perspective)
            print(f"  -> Generating Arb Alert...")
            arb_article = generate_arb_alert(move, parent_id=parent_id, client=client)
            all_articles.append(arb_article)
            print(f"     🔴 {arb_article.headline[:50]}...")

            # 4. Burner Exclusive (for big moves)
            if abs(move.change_percent) >= 5:
                print(f"  -> Generating Burner Exclusive...")
                burner_article = generate_burner_exclusive(move, client=client)
                all_articles.append(burner_article)
                print(f"     📱 {burner_article.headline[:50]}...")

            # Sync perspective articles
            perspective_articles = [a for a in all_articles if a.parent_id == parent_id]
            if perspective_articles:
                sync_perspectives = sync_legends_to_postgres(perspective_articles)
                print(f"     Synced {sync_perspectives.get('synced', 0)} perspective articles")

    total_synced = len([a for a in all_articles if a.parent_id is None])  # Main articles already synced

    print("\n" + "=" * 50)
    print(f"COMPLETE: {len(all_articles)} total articles generated")
    print(f"  - Main stories: {len(moves[:max_legends])}")
    if dual_perspective:
        print(f"  - Blob reports: {len([a for a in all_articles if a.article_type == 'blob_report'])}")
        print(f"  - Arb alerts: {len([a for a in all_articles if a.article_type == 'arb_alert'])}")
        print(f"  - Burner exclusives: {len([a for a in all_articles if a.article_type == 'burner_exclusive'])}")
    print("=" * 50)

    return {
        "success": True,
        "articles": [asdict(a) for a in all_articles],
        "count": len(all_articles)
    }


# === Convenience Functions ===

def get_latest_legends(limit: int = 5) -> List[Dict]:
    """Get latest legends from database"""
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
    parser.add_argument("--min-move", type=float, default=3.0, help="Minimum %% move")
    parser.add_argument("--max", type=int, default=5, help="Max legends to generate")
    parser.add_argument("--scan", action="store_true", help="Scan only, don't generate")
    parser.add_argument("--recent", type=int, default=0, help="Show N recent legends")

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
