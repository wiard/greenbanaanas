# THE GREENBANAANAS GAZETTE
## Central Hub Architecture & Implementation Guide

---

## 🎯 VISION

The Gazette is not a feature. **The Gazette IS Greenbanaanas.**

Everything flows through the newspaper:
- Users discover features through STORIES, not menus
- Information is the PRODUCT, not a byproduct
- $ECH flows to those who KNOW
- Phone type determines your place in the hierarchy

---

## 🏗️ ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────┐
│                     THE GAZETTE                                 │
│              (Central Hub / Homepage)                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📰 NEWS/CONTENT          →  Keeps users engaged                │
│  📱 PHONE SYSTEM          →  User tiers & access                │
│  💰 $ECH ECONOMY          →  Everything costs/earns tokens      │
│  🔗 PORTAL LINKS          →  Navigation to all features         │
│  🎰 PREDICTIONS           →  Betting on outcomes                │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  The Gazette CONNECTS:                                          │
│                                                                 │
│  🎰 The Park      → "Betting results in today's edition"        │
│  🏦 Bank          → "DeFi rates announced"                      │
│  👛 Wallet        → "$ECH balance check"                        │
│  🎨 Blobs/Mint    → "New Blobs spotlight"                       │
│  🏎️ Automotoverse → "Race results & standings"                  │
│  🏗️ Blockamotoverse → "Territory updates"                       │
│  📱 Burner Phone  → "Exclusive alerts"                          │
│  🔮 Oracles       → "Predictions & outcomes"                    │
│  🌍 Reality Engine→ "World events feed"                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📱 PHONE HIERARCHY

The phone system creates natural FOMO and upgrade desire.

```
┌─────────────────────────┬─────────────────────────┐
│    📞 COMMON PHONE      │    📱 BURNER PHONE      │
├─────────────────────────┼─────────────────────────┤
│ FREE                    │ 50 $ECH/month           │
├─────────────────────────┼─────────────────────────┤
│ Sees news 24h LATE      │ Sees news FIRST         │
│                         │                         │
│ Basic info only:        │ Gets INSIDER HINTS:     │
│ "Race tomorrow"         │ "Jensen's engine was    │
│                         │  upgraded this morning" │
│                         │                         │
│ No prediction hints     │ Burner Alerts with      │
│                         │ insider analysis        │
│                         │                         │
│ Win rate: ~40%          │ Win rate: ~65%          │
│                         │                         │
│ Reads what Blobs        │ IS the news before      │
│ already knew            │ it happens              │
├─────────────────────────┼─────────────────────────┤
│ For: ARBS (losers)      │ For: BLOBS (winners)    │
└─────────────────────────┴─────────────────────────┘
```

---

## 🟢🔴 BLOB vs ARB PERSPECTIVES

Every story has TWO versions:

### BLOB REPORT (Winners)
```
Tone: Triumphant, smug, insider knowledge
Voice: "We saw it coming. We always do."
References: Early positions, Burner Phone alerts, $ECH gains
```

### ARB ALERT (Losers)  
```
Tone: Desperate, fearful, regretful
Voice: "Too late. As always."
References: Missed signals, Common Phone delays, panic exits
```

---

## 🎰 PREDICTION SYSTEM

### Flow

```
1. GAZETTE ANNOUNCES    →  "Tomorrow in The Park..."
2. USERS PREDICT        →  Place $ECH on outcomes
3. PHONE ADVANTAGE      →  Burner users get hints
4. EVENT HAPPENS        →  Oracle verifies result
5. GAZETTE REPORTS      →  Winners celebrated, losers mourned
6. $ECH DISTRIBUTED     →  To the winners
```

### Prediction Types

```python
PREDICTION_TYPES = {
    "market": {
        "source": "market_legends",
        "oracle": "yahoo_finance_api",
        "examples": [
            "Will NVDA close above $900?",
            "PLTR vs AMD: Who gains more?",
            "AI sector: Bull or Bear?"
        ]
    },
    "automotoverse": {
        "source": "race_engine",
        "oracle": "internal_simulation",
        "examples": [
            "Race winner",
            "Fastest lap",
            "Crash yes/no"
        ]
    },
    "blockamotoverse": {
        "source": "territory_engine",
        "oracle": "blockchain_events", 
        "examples": [
            "Block value change",
            "Territory control outcome",
            "Development announcement"
        ]
    }
}
```

---

## 📰 ARTICLE TYPES

```python
ARTICLE_TYPES = {
    "market_legend": {
        "icon": "📈",
        "description": "CEO drama, major stock moves",
        "access": "all"
    },
    "blob_report": {
        "icon": "🟢",
        "perspective": "winners",
        "description": "How the smart money played it",
        "access": "all"
    },
    "arb_alert": {
        "icon": "🔴",
        "perspective": "losers",
        "description": "Panic reports, exit warnings",
        "access": "all"
    },
    "burner_exclusive": {
        "icon": "📱",
        "description": "Insider scoops, early info",
        "access": "burner_only"
    },
    "race_report": {
        "icon": "🏎️",
        "description": "Automotoverse race results",
        "access": "all"
    },
    "territory_update": {
        "icon": "🏗️",
        "description": "Blockamotoverse territory news",
        "access": "all"
    },
    "prediction_result": {
        "icon": "🎰",
        "description": "The Park outcomes & winners",
        "access": "all"
    },
    "ech_update": {
        "icon": "💰",
        "description": "$ECH economy news",
        "access": "all"
    }
}
```

---

## 💰 $ECH ECONOMY

### Earning $ECH
- Correct prediction: +payout based on odds
- Daily reading streak: +1 $ECH
- Referring new users: +10 $ECH
- Writing tips that come true: +20 $ECH

### Spending $ECH
- Burner Phone subscription: 50/month
- Early article access: 3-10 $ECH
- Premium predictions: 5 $ECH
- The Park bets: variable

### Flow
```
READ → PREDICT → WIN → EARN → UPGRADE → SEE FIRST → WIN MORE
```

---

## 🗄️ DATABASE SCHEMA

### articles
```sql
CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    headline VARCHAR(255) NOT NULL,
    narrative TEXT NOT NULL,
    ticker VARCHAR(10),
    move_percent DECIMAL(5,2),
    ceo_name VARCHAR(100),
    ceo_alias VARCHAR(100),
    location VARCHAR(100),
    tension_percent INTEGER,
    image_url TEXT,
    access_level VARCHAR(20) DEFAULT 'all',
    release_burner TIMESTAMP,
    release_common TIMESTAMP,
    ech_cost_burner INTEGER DEFAULT 0,
    ech_cost_common INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### predictions
```sql
CREATE TABLE predictions (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    description TEXT,
    options JSONB NOT NULL,
    hint_burner TEXT,
    opens_burner TIMESTAMP NOT NULL,
    opens_common TIMESTAMP NOT NULL,
    closes_at TIMESTAMP NOT NULL,
    resolves_at TIMESTAMP,
    outcome VARCHAR(100),
    total_pool INTEGER DEFAULT 0,
    odds JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### user_predictions
```sql
CREATE TABLE user_predictions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    prediction_id INTEGER REFERENCES predictions(id),
    choice VARCHAR(100) NOT NULL,
    amount_ech INTEGER NOT NULL,
    phone_type_at_time VARCHAR(20),
    placed_at TIMESTAMP DEFAULT NOW(),
    won BOOLEAN,
    payout INTEGER
);
```

### user_article_reads
```sql
CREATE TABLE user_article_reads (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    article_id INTEGER REFERENCES articles(id),
    ech_paid INTEGER DEFAULT 0,
    read_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔌 API ENDPOINTS

### Articles
```
GET    /api/gazette/articles              → List (filtered by phone)
GET    /api/gazette/articles/:id          → Single article
GET    /api/gazette/featured              → Featured article
GET    /api/gazette/market-legends        → Market stories
GET    /api/gazette/blob-reports          → Blob perspective
GET    /api/gazette/arb-alerts            → Arb perspective
POST   /api/gazette/read/:id              → Mark read, deduct $ECH
```

### Predictions (The Park)
```
GET    /api/park/predictions              → Active predictions
GET    /api/park/predictions/:id          → Single prediction
POST   /api/park/predict                  → Place prediction
GET    /api/park/my-predictions           → User's predictions
GET    /api/park/leaderboard              → Top predictors
GET    /api/park/results                  → Recent outcomes
```

### Phone
```
GET    /api/phone/status                  → Current phone type
POST   /api/phone/upgrade                 → Upgrade to Burner
GET    /api/phone/benefits                → Compare phone types
```

---

## 🎨 PAGE TEMPLATE SYSTEM

### Slots (always filled, never empty)

```javascript
PAGE_TEMPLATE = {
    slots: [
        { id: "header", component: "GazetteHeader", type: "fixed" },
        { id: "featured", component: "FeaturedArticle", type: "required" },
        { id: "sidebar", component: "PhoneCTA", position: "right-of-featured" },
        { id: "filler-1", component: "AutoFill", type: "auto-fill" },
        { id: "manifesto", component: "ManifestoBanner", type: "fixed" },
        { id: "star-article", component: "StarArticle", type: "required" },
        { id: "secondary-grid", component: "ArticleGrid", count: 3 },
        { id: "predictions", component: "UpcomingPredictions", type: "dynamic" },
        { id: "sections", component: "SectionBlocks", type: "dynamic" },
        { id: "footer", component: "GazetteFooter", type: "fixed" }
    ]
}
```

### Auto-Fill Options
```javascript
FILLERS = [
    "QuoteBlock",       // Dramatic quote with image
    "StatsBar",         // Day's movers ticker
    "BlobVsArb",        // Comparison block
    "HowItWorks",       // Explainer
    "PortalPromo",      // Ad for Park/Bank/etc
    "PredictionTeaser"  // Upcoming bet
]
```

### CSS Design Tokens
```css
:root {
    --bg-primary: #f5f0e8;
    --bg-secondary: #ebe6de;
    --text-primary: #1a1a1a;
    --accent-green: #2d5a27;
    --accent-red: #8b2635;
    --space-sm: 0.5rem;
    --space-md: 1rem;
    --space-lg: 2rem;
    --banner-height: 120px;
    --sidebar-width: 280px;
}
```

---

## 🔗 PORTAL ADVERTISEMENTS

All portals promoted via Gazette ads:

```javascript
PORTAL_ADS = [
    {
        id: "the-park",
        icon: "🎰",
        title: "THE PARK",
        tagline: "Where fortunes are made and lost",
        cta: "Place Your Bets",
        url: "/park"
    },
    {
        id: "bank",
        icon: "🏦",
        title: "GREENBANAANAS BANK",
        tagline: "Stake your $ECH. 5-20% APY.",
        cta: "Open Account",
        url: "/bank"
    },
    {
        id: "automotoverse",
        icon: "🏎️",
        title: "AUTOMOTOVERSE",
        tagline: "Race. Bet. Win.",
        cta: "Enter the Grid",
        url: "/automotoverse"
    },
    {
        id: "blockamotoverse",
        icon: "🏗️",
        title: "BLOCKAMOTOVERSE",
        tagline: "Claim your territory",
        cta: "View Map",
        url: "/blockamotoverse"
    },
    {
        id: "mint",
        icon: "🎨",
        title: "MINT A BLOB",
        tagline: "Join the winners",
        cta: "Mint Now",
        url: "/mint"
    }
]
```

---

## 📋 CRITICAL RULES

1. **NO EXTERNAL LINKS** - All content internal to Greenbanaanas
2. **NO EMPTY SPACES** - Template auto-fills gaps
3. **ENGLISH ONLY** - All narratives in English
4. **TWO PERSPECTIVES** - Every market story has Blob + Arb version
5. **PHONE GATES** - Burner users see everything first
6. **$ECH FLOWS** - Reading/predicting always has economic consequence

---

## 🚀 IMPLEMENTATION PRIORITY

### Phase 1: Foundation
- [ ] Database schema
- [ ] Article CRUD API
- [ ] Phone-based access filtering
- [ ] Basic Gazette homepage

### Phase 2: Predictions
- [ ] Prediction system for markets
- [ ] The Park integration
- [ ] Oracle connections
- [ ] $ECH payout logic

### Phase 3: Games Integration
- [ ] Automotoverse race predictions
- [ ] Blockamotoverse territory predictions
- [ ] Results → Gazette articles pipeline

### Phase 4: Polish
- [ ] Template auto-fill system
- [ ] Full portal ad rotation
- [ ] Leaderboards
- [ ] Reading streaks

---

## 📝 CONTENT GENERATION PROMPTS

### Market Legend
```
You are a financial storyteller for The Greenbanaanas Gazette.

CONTEXT:
- Blobs: winners, smart money, use Burner Phones
- Arbs: losers, panic sellers, use Common Phones
- $ECH: the currency of knowing

STOCK DATA:
{ticker}: {move}% today
CEO: {ceo_name} aka "{alias}"
News: {news_summary}

Write a dramatic 200-word story. Film noir meets Wall Street.
English only. Reference Blobs, Arbs, Burner Phones, The Park.
```

### Blob Report
```
Write from the perspective of a smug, successful Blob investor.
Tone: triumphant, insider knowledge, slightly condescending.
They use Burner Phones. They knew before everyone else.
Reference: The Park, $ECH gains, Common Phone users being late.
```

### Arb Alert
```
Write from the perspective of panicking Arb traders.
Tone: desperate, fearful, regretful.
They're always late, always wrong, always losing.
Reference: missed signals, Common Phone delays, Blob dominance.
```

---

*This document is the source of truth for The Greenbanaanas Gazette.*
*All development should align with this architecture.*
