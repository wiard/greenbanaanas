// Fallback content for the Gazette template system
// Used when primary content is missing or to fill empty spaces

export const FALLBACK_QUOTES = [
  { text: "Information is the only currency that matters.", author: "The Gazette", icon: "📰" },
  { text: "The Blobs don't predict. They position.", author: "Anonymous Trader", icon: "🟢" },
  { text: "By the time you read this, someone already profited.", author: "Burner Phone Alert", icon: "📱" },
  { text: "In the metaverse, the informed survive. The rest become content.", author: "Reality Engine", icon: "🌐" },
  { text: "Every $ECH tells a story. Most are tragedies.", author: "The Bank", icon: "🏦" },
  { text: "The Arbs think they're playing. The Blobs know they're farming.", author: "The Park", icon: "🎰" },
  { text: "Common phones show the past. Burner phones show the future.", author: "Upgrade Now", icon: "⚡" },
  { text: "Trust no oracle. Question every feed. Profit from the doubt.", author: "Oracle Network", icon: "🔮" },
  { text: "The blockchain remembers what you'd rather forget.", author: "Blockrunner", icon: "⛓️" },
  { text: "In Greenbanaanas, even the losers are documented.", author: "The Gazette Archives", icon: "📚" }
];

export const FALLBACK_STATS = [
  { label: "24H Volume", value: "2.4M $ECH", change: "+12.3%", positive: true },
  { label: "Active Traders", value: "1,247", change: "+5%", positive: true },
  { label: "Blob Win Rate", value: "73%", change: "+2%", positive: true },
  { label: "Arb Survival", value: "27%", change: "-3%", positive: false },
  { label: "Top Gainer", value: "$LUNR", change: "+847%", positive: true },
  { label: "Biggest Drop", value: "$VOID", change: "-42%", positive: false }
];

export const FALLBACK_PROMOS = [
  {
    id: "park",
    title: "THE PARK",
    tagline: "Where fortunes are made",
    cta: "Enter Now",
    url: "https://park.greenbanaanas.com",
    icon: "🎰",
    style: "dark"
  },
  {
    id: "bank",
    title: "THE BANK",
    tagline: "Your $ECH, growing",
    cta: "Open Account",
    url: "https://bank.greenbanaanas.com",
    icon: "🏦",
    style: "light"
  },
  {
    id: "burnerphone",
    title: "BURNER PHONE",
    tagline: "See it first",
    cta: "Upgrade",
    url: "https://burnerphone.greenbanaanas.com",
    icon: "📱",
    style: "neon"
  },
  {
    id: "blobs",
    title: "BLOB PORTAL",
    tagline: "Meet the winners",
    cta: "View Blobs",
    url: "https://blobs.greenbanaanas.com",
    icon: "🟢",
    style: "dark"
  },
  {
    id: "reality",
    title: "REALITY ENGINE",
    tagline: "Watch it unfold",
    cta: "Enter Reality",
    url: "https://reality.greenbanaanas.com",
    icon: "🌐",
    style: "neon"
  }
];

export const FALLBACK_HEADLINES = [
  "Market Volatility Reaches New Heights as Blobs Consolidate Positions",
  "Anonymous Trader Turns 10 $ECH into 10,000 in Single Session",
  "Reality Engine Predicts Major Shift in Blob-Arb Balance",
  "Burner Phone Users Report 24-Hour Advantage on Market Moves",
  "The Bank Announces New Staking Tiers for Elite Holders"
];

export const FILLER_CONFIG = {
  QuoteBlock: { minHeight: 80, maxHeight: 150, priority: 3 },
  StatsBar: { minHeight: 60, maxHeight: 80, priority: 2 },
  AdBanner: { minHeight: 80, maxHeight: 120, priority: 4 },
  PortalPromo: { minHeight: 100, maxHeight: 150, priority: 5 },
  MiniArticle: { minHeight: 150, maxHeight: 250, priority: 1 }
};

// Utility to get random fallback content
export function getRandomQuote() {
  return FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
}

export function getRandomStats(count = 3) {
  const shuffled = [...FALLBACK_STATS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

export function getRandomPromo() {
  return FALLBACK_PROMOS[Math.floor(Math.random() * FALLBACK_PROMOS.length)];
}

export function getRandomHeadline() {
  return FALLBACK_HEADLINES[Math.floor(Math.random() * FALLBACK_HEADLINES.length)];
}
