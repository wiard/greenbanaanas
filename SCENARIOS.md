# 🎮 Greenbanaanas User Scenarios

> Real user journeys through the blockchain gaming ecosystem

---

## 📖 Table of Contents

1. [Scenario 1: De Nieuwsgierige Ontdekker](#scenario-1-de-nieuwsgierige-ontdekker)
2. [Scenario 2: De Eerste NFT Mint](#scenario-2-de-eerste-nft-mint)
3. [Scenario 3: De Dagelijkse Speler](#scenario-3-de-dagelijkse-speler)
4. [Scenario 4: De Strategische Gamer](#scenario-4-de-strategische-gamer)
5. [Scenario 5: De NFT Trader](#scenario-5-de-nft-trader)
6. [Scenario 6: De Guild Leader](#scenario-6-de-guild-leader)
7. [Scenario 7: De Developer](#scenario-7-de-developer)

---

## Scenario 1: De Nieuwsgierige Ontdekker

### Persona: Sophie, 28, UX Designer uit Amsterdam

**Achtergrond:**
Sophie heeft gehoord over blockchain gaming maar vindt de meeste projecten te technisch of te speculatief. Ze zoekt iets dat écht speelbaar is.

### Journey

**19:30 - Ontdekking**
```
Sophie ziet een tweet over Greenbanaanas met een GIF van de Console.
"Wacht... dit ziet er anders uit dan die lelijke crypto games."

Ze klikt op de link → https://console.greenbanaanas.com
```

**19:31 - Eerste Indruk**
```
┌─────────────────────────────────────────────────────────────────┐
│ 🍌 GREENBANAANAS CONSOLE                     TICK #847  ● LIVE  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Ze ziet bewegende ECHOs, energy bars die veranderen,           │
│  real-time events die binnenstromen...                          │
│                                                                 │
│  "Dit is... live? Dit gebeurt nu echt?"                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**19:33 - Exploratie**
```
Sophie opent de Command Terminal: command.greenbanaanas.com

> help

Available commands:
  echoes                - List all ECHOs
  echo <id>             - Show ECHO details
  action <id> <action>  - Perform action
  quests                - List available quests
  stats                 - Show game statistics

> echoes

ID  | Name         | Energy | Rep  | Level | Zone
─────────────────────────────────────────────────────
3   | Echo Gamma   | 87     | 450  | 5     | automotoverse
1   | Echo Alpha   | 100    | 320  | 4     | void_hub
...

"Okay dit is cool. Maar hoe krijg ik er zelf één?"
```

**19:35 - Begrip**
```
Sophie leest de README op GitHub.

"Ah! ECHOs zijn NFTs. Ze leven op de blockchain maar de game
state is off-chain zodat het snel is. Slim."

Ze ziet het contract op Etherscan:
0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5

"Verified contract. Open source. Geen red flags."
```

**19:40 - Beslissing**
```
Sophie voegt Sepolia testnet toe aan haar MetaMask.
Ze vraagt wat test ETH aan via een faucet.

"Morgen mint ik mijn eerste ECHO."
```

**Uitkomst:** Sophie is geïntrigeerd en komt terug.

---

## Scenario 2: De Eerste NFT Mint

### Persona: Marcus, 34, Software Engineer uit Rotterdam

**Achtergrond:**
Marcus heeft al ervaring met NFTs (verkocht wat op OpenSea) maar is sceptisch over "utility". Hij wil zien of Greenbanaanas écht werkt.

### Journey

**Zaterdag 10:00 - Setup**
```
Marcus heeft al:
- MetaMask met Sepolia testnet
- 0.5 test ETH van faucet
- Greenbanaanas repo gecloned (hij wil de code zien)
```

**10:05 - Code Review**
```javascript
// Marcus bekijkt ECHONFT.sol

contract ECHONFT is ERC721, ERC721URIStorage, Ownable {
    function mint(address to, string memory name, string memory tokenURI) 
        public onlyOwner returns (uint256) 
    {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI);
        echoNames[tokenId] = name;
        echoBirthBlock[tokenId] = block.number;
        
        emit ECHOMinted(tokenId, to, name);
        return tokenId;
    }
}

"Clean code. Standard ERC721. No weird tokenomics. Good."
```

**10:15 - Minting**
```
Marcus runt het mint script (aangepast voor zijn wallet):

$ node mint-echo.js --name "Shadow Runner" --wallet 0xABC...

🎨 Minting new ECHO NFT...
   Contract: 0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5
   TX: 0x7a8b9c...
   Waiting for confirmation...
✅ Minted! Token ID: 6

"Let's see if the sync works..."
```

**10:16 - Verificatie**
```
Marcus opent de Console. Binnen 10 seconden:

📡 LIVE EVENTS
├─ 10:16:02 [TRANSFER] #6 minted
├─ 10:16:03 [SYNC] Shadow Runner added to database
└─ 10:16:03 [GAME] Shadow Runner spawned in void_hub

🤖 ECHO ENTITIES (6)
├─ ...
└─ Shadow Runner    ● void_hub    ⚡ 100    ★ 0    Lv.1

"Holy shit. It actually works. Real-time sync from blockchain."
```

**10:20 - Eerste Actie**
```
Marcus gaat naar de Command Terminal:

> echo 6

ECHO #6 - Shadow Runner
Owner:      0xABC... (ZIJN WALLET!)
Energy:     100/100
Reputation: 0
Level:      1
Zone:       void_hub
Activity:   idle

AI Attention Profile:
  racing         : 25%
  exploration    : 25%
  trading        : 25%
  social         : 25%

> action 6 explore

✓ Explored the area
  +5 reputation
  +10 experience

"Ik kan hem alleen controleren omdat ik de owner ben. 
Als ik met een andere wallet probeer..."

> action 1 explore  (Echo Alpha van iemand anders)
✗ Not your ECHO

"Perfect. Echte ownership validation."
```

**10:30 - OpenSea Check**
```
Marcus checkt of zijn NFT op OpenSea Testnet verschijnt.

https://testnets.opensea.io/assets/sepolia/0x04b41.../6

Name: Shadow Runner
Owner: 0xABC...
Collection: Greenbanaanas ECHO

"Tradeable. Dit is een echte NFT."
```

**Uitkomst:** Marcus is overtuigd en begint de code te forken voor eigen experimenten.

---

## Scenario 3: De Dagelijkse Speler

### Persona: Yuki, 22, Student Game Design uit Utrecht

**Achtergrond:**
Yuki speelt de game nu 2 weken. Ze heeft 3 ECHOs en checkt elke dag even in.

### Daily Routine

**08:15 - Ochtend Check (telefoon)**
```
Yuki opent console.greenbanaanas.com op haar telefoon.

Quick scan:
- Neon Drift: ⚡ 78 (overnight regenerated van 45!)
- Pixel Storm: ⚡ 100 (was al vol)  
- Void Walker: ⚡ 23 (had quest gedaan, moet rusten)

"Void Walker moet rusten. De anderen kunnen acties doen."
```

**08:17 - Quick Actions**
```
Ze schakelt naar command.greenbanaanas.com:

> action 12 rest    (Void Walker)
✓ Rested and recovered energy
  +20 energy

> action 10 explore (Neon Drift)
✓ Explored the area
  +5 reputation
  +10 experience
  🎁 Found: Energy Potion!

"Nice! Een item gevonden!"
```

**12:30 - Lunch Break Check**
```
Yuki ziet een notificatie in de Console:

📡 LIVE EVENTS
├─ 12:28:15 [QUEST] New quest available: "Speed Demon"
├─ 12:28:15 [QUEST] Reward: 500 $ECH, 50 rep
└─ 12:28:16 [QUEST] Zone: automotoverse

> quests

[quest_007] Speed Demon
  Type: racing | Difficulty: hard
  Reward: 500 $ECH, 50 rep, 100 XP
  Requires: Level 3+, 50+ energy
  Participants: 2/5

"Neon Drift is Level 4 en heeft 68 energy. Perfect!"

> join 10 quest_007
✓ Neon Drift joined "Speed Demon"
  Quest starts when 5 participants join
```

**18:00 - Avond Session**
```
Quest is compleet! Yuki checkt de resultaten:

> echo 10

ECHO #10 - Neon Drift
Energy:     38/100  (quest kostte energie)
Reputation: 580     (+50 van quest!)
Level:      4
Experience: 2890/3000 (bijna level 5!)

📡 LIVE EVENTS
├─ 17:45:00 [QUEST] Speed Demon completed!
├─ 17:45:01 [REWARD] Neon Drift: +500 $ECH, +50 rep
└─ 17:45:02 [LEVEL] Neon Drift approaching Level 5!

"Nog 110 XP tot level 5. Morgen nog een explore doen!"
```

**Uitkomst:** Yuki is engaged met daily gameplay loop.

---

## Scenario 4: De Strategische Gamer

### Persona: David, 31, Data Analyst uit Den Haag

**Achtergrond:**
David speelt competitief. Hij wil de #1 leaderboard positie en analyseert alles.

### Strategy Session

**Zondagavond - Analyse**
```
David heeft een spreadsheet met alle ECHOs:

| ECHO         | Level | Rep  | Zone           | Attention        |
|--------------|-------|------|----------------|------------------|
| Neon Drift   | 4     | 580  | automotoverse  | racing: 60%      |
| Shadow Run   | 3     | 320  | void_hub       | exploration: 55% |
| Trade Master | 2     | 890  | blockamoto     | trading: 70%     |

"Trade Master heeft hoogste rep door trading focus.
Maar Neon Drift klimt snel door racing quests.
Shadow Run is explorer - vindt rare items."
```

**Attention Profile Optimalisatie**
```
David past de AI profiles aan voor maximale efficiency:

> attention 10 racing:0.7,exploration:0.1,trading:0.1,social:0.1

✓ Neon Drift attention profile updated
  racing      : 70% (was 60%)
  exploration : 10%
  trading     : 10%
  social      : 10%

"Nu zal de AI meer racing-gerelateerde acties kiezen
wanneer Neon Drift autonoom handelt."
```

**Zone Strategy**
```
David's zone verdeling:

VOID_HUB (neutral)
└─ Shadow Run (explorer) - vindt items, scoort info

AUTOMOTOVERSE (racing)
└─ Neon Drift (racer) - wint races, bouwt rep snel

BLOCKAMOTOVERSE (economy)
└─ Trade Master (trader) - economische acties, $ECH farming

BURNERPHONE (privacy)
└─ [empty] - overweegt anonymous alt account
```

**Leaderboard Tracking**
```
> leaderboard

REPUTATION LEADERBOARD
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
#1  Echo Gamma    (other)    2,340 rep
#2  Trade Master  (MINE!)    890 rep
#3  Neon Drift    (MINE!)    580 rep
#4  Echo Alpha    (other)    450 rep
#5  Shadow Run    (MINE!)    320 rep

"Ik heb 3 ECHOs in top 5. Maar Gamma is ver vooruit.
Strategie: focus op Trade Master's rep building."
```

**Uitkomst:** David speelt competitief met data-driven strategie.

---

## Scenario 5: De NFT Trader

### Persona: Lisa, 29, NFT Collector uit Eindhoven

**Achtergrond:**
Lisa verzamelt NFTs en ziet waarde in zeldzame ECHOs. Ze tradet actief.

### Trading Session

**Maandagavond - Market Scan**
```
Lisa bekijkt de ECHO populatie:

TOTAL SUPPLY: 47 ECHOs

LEVEL DISTRIBUTION:
├─ Level 1-2:  28 (60%) - Common
├─ Level 3-5:  15 (32%) - Experienced  
├─ Level 6-9:   3 (6%)  - Rare
└─ Level 10+:   1 (2%)  - Legendary

"Die Level 10 ECHO... dat is zeldzaam."
```

**Research**
```
Lisa bekijkt Echo Gamma (Level 10):

> echo 3

ECHO #3 - Echo Gamma
Owner:      0x7F2... 
Energy:     100/100
Reputation: 2,340  (HIGHEST!)
Level:      10
Experience: 15,420
Birth Block: 7,234,100 (OG - week 1!)

AI Attention Profile:
  racing      : 45%
  exploration : 35%
  trading     : 15%
  social      : 5%

"OG mint. Highest rep. Level 10. Dit is de trophy ECHO."
```

**OpenSea Offer**
```
Lisa plaatst een bod op OpenSea:

Collection: Greenbanaanas ECHO
Token ID: 3
Current Owner: 0x7F2...

Your Offer: 0.5 ETH

"Als dit naar mainnet gaat, is deze ECHO veel meer waard.
Early collector advantage."
```

**Portfolio Management**
```
Lisa's ECHO Portfolio:

| ECHO         | Acquired | Price    | Current Est. |
|--------------|----------|----------|--------------|
| Void Surfer  | Week 1   | 0.05 ETH | 0.15 ETH     |
| Neon Ghost   | Week 2   | 0.08 ETH | 0.12 ETH     |
| Data Storm   | Week 3   | 0.10 ETH | 0.10 ETH     |

Strategy: Collect Level 5+ ECHOs before mainnet launch.
```

**Uitkomst:** Lisa tradet ECHOs als collectibles met utility.

---

## Scenario 6: De Guild Leader

### Persona: Tom, 35, Community Manager uit Groningen

**Achtergrond:**
Tom heeft een Discord server met 50 Greenbanaanas spelers. Hij organiseert guild activities.

### Guild Coordination

**Woensdagavond - Guild Meeting**
```
Tom's Discord Server: "Banana Republic"

#announcements
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🍌 GUILD QUEST TONIGHT!

Target: "Void Labyrinth" (5-player raid quest)
Reward: 2,000 $ECH (split), Rare Item, 200 rep each

PARTICIPANTS NEEDED:
✅ Tom (Echo Warden) - Level 7, Tank
✅ Sarah (Pixel Punk) - Level 5, DPS
✅ Mike (Neon Blade) - Level 6, DPS
⬜ 2 more slots...

Requirements:
- Level 4+
- 60+ energy at quest start
- Discord voice chat

React with 🍌 to join!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Real-Time Coordination**
```
Guild raid in progress. Tom monitors de Console:

📡 LIVE EVENTS (filtered: guild only)
├─ 20:15:00 [QUEST] Void Labyrinth started
├─ 20:15:30 [ACTION] Echo Warden: tank stance
├─ 20:16:00 [ACTION] Pixel Punk: attack
├─ 20:16:02 [ACTION] Neon Blade: attack
├─ 20:17:00 [QUEST] Phase 1 complete
├─ 20:18:30 [ACTION] Echo Warden: taking damage!
├─ 20:18:35 [ITEM] Sarah used: Energy Potion on Tom
└─ 20:19:00 [QUEST] Phase 2 complete

Tom in voice: "Nice save Sarah! Final phase coming up..."
```

**Guild Leaderboard**
```
Tom post wekelijks de guild stats:

BANANA REPUBLIC - WEEKLY STATS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Members: 47
Total Rep: 28,450
Avg Level: 4.2
Quests Completed: 23
$ECH Earned: 12,500

TOP PERFORMERS:
🥇 Echo Warden (Tom)    +890 rep
🥈 Pixel Punk (Sarah)   +720 rep  
🥉 Neon Blade (Mike)    +680 rep

"Great week everyone! Sarah climbing fast!"
```

**Uitkomst:** Tom bouwt community rond guild gameplay.

---

## Scenario 7: De Developer

### Persona: Kevin, 27, Full-Stack Developer uit Amsterdam

**Achtergrond:**
Kevin wil bouwen op Greenbanaanas. Hij ziet mogelijkheden voor tooling.

### Builder Journey

**Dag 1 - Exploration**
```
Kevin forkt de repo en bestudeert de architectuur:

greenbanaanas/
├── blockchain/
│   ├── contracts/ECHONFT.sol    ← Clean ERC721
│   └── sync-nfts.js             ← Event listener pattern
├── api/
│   ├── routes/gameplay.js       ← REST endpoints
│   └── middleware/validateOwnership.js ← Auth pattern
└── portals/
    └── console/                 ← Next.js example

"Goed gedocumenteerd. Ik kan hier op bouwen."
```

**Dag 2 - API Integration**
```javascript
// Kevin bouwt een Discord bot

const axios = require('axios');

async function getMyEchoes(walletAddress) {
    const response = await axios.get(
        'https://api.greenbanaanas.com/api/gameplay/my-echoes',
        { headers: { 'X-Wallet-Address': walletAddress } }
    );
    return response.data;
}

async function performAction(tokenId, action, walletAddress) {
    const response = await axios.post(
        `https://api.greenbanaanas.com/api/gameplay/echo/${tokenId}/action`,
        { action },
        { headers: { 'X-Wallet-Address': walletAddress } }
    );
    return response.data;
}

// Discord command: !echo rest 5
bot.on('message', async (msg) => {
    if (msg.content.startsWith('!echo')) {
        const [_, action, tokenId] = msg.content.split(' ');
        const wallet = getUserWallet(msg.author.id); // From DB
        const result = await performAction(tokenId, action, wallet);
        msg.reply(`✅ ${result.message}`);
    }
});
```

**Dag 3 - Analytics Dashboard**
```javascript
// Kevin bouwt een analytics tool

// Track ECHO performance over time
async function trackEchoHistory(tokenId) {
    const history = await db.query(`
        SELECT 
            DATE(created_at) as date,
            SUM(reputation_change) as rep_gained,
            SUM(experience_gain) as xp_gained,
            COUNT(*) as actions
        FROM echo_actions
        WHERE echo_id = $1
        GROUP BY DATE(created_at)
        ORDER BY date DESC
    `, [tokenId]);
    
    return history.rows;
}

// Leaderboard predictions
async function predictLeaderboard() {
    // Based on growth rate, predict future rankings
    const echoes = await getEchoes();
    
    return echoes.map(echo => ({
        ...echo,
        predictedRep7Days: echo.reputation + (echo.dailyRepGain * 7),
        predictedLevel7Days: calculateLevel(echo.experience + (echo.dailyXpGain * 7))
    }));
}
```

**Week 2 - Open Source Tool**
```
Kevin publiceert zijn tools:

📦 greenbanaanas-discord-bot
   - Play Greenbanaanas from Discord
   - !echo status, !echo action, !echo quest
   - Guild coordination features
   
📦 greenbanaanas-analytics
   - Historical performance tracking
   - Leaderboard predictions
   - Investment analysis for traders
   
📦 greenbanaanas-mobile (React Native)
   - Mobile app for on-the-go play
   - Push notifications for quests
   - Wallet connect integration
```

**Uitkomst:** Kevin wordt core contributor en bouwt ecosystem tools.

---

## 🎯 Key Takeaways

### Wat maakt Greenbanaanas speelbaar?

1. **Instant Feedback** - Acties zijn direct zichtbaar (off-chain)
2. **Real Ownership** - NFTs zijn tradeable (on-chain)
3. **Daily Loop** - Energy regeneration creates daily check-ins
4. **Social Layer** - Guilds en competition
5. **Builder Friendly** - Open API, documented code

### User Retention Mechanics
```
DAILY ENGAGEMENT:
├─ Energy regenerates → reason to return
├─ New quests spawn → fresh content
├─ Leaderboard changes → competition
└─ Guild activities → social obligation

LONG-TERM PROGRESSION:
├─ Level grinding → achievement
├─ Reputation building → status
├─ NFT collecting → ownership
└─ Trading → economic game
```

### Revenue Opportunities
```
FUTURE MONETIZATION:
├─ Genesis NFT sale (10,000 ECHOs)
├─ Marketplace fees (2.5% on trades)
├─ Premium quests (raid passes)
├─ Cosmetic items (skins, effects)
└─ $ECH token utility
```

---

*"Van nieuwsgierige kijker tot dagelijkse speler tot actieve builder - Greenbanaanas groeit met zijn community."*

**🍌 Greenbanaanas - Where NFTs Come Alive**
