import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import AuthModal from '../components/AuthModal';
import UserMenu from '../components/UserMenu';
import PostForm from '../components/PostForm';
import SocialWidget from '../components/SocialWidget';
import { Ad, AdVintage, AdBanner, AdSidebar } from '../components/Advertisement';
import { QuoteBlock, StatsBar, PortalPromo, HowItWorks, BlobVsArb, DramaticQuote } from '../components/gazette/fillers';
import { getRandomQuote, getRandomStats, getRandomPromo } from '../data/gazette-fallbacks';
import adsData from '../data/advertisements.json';

// Article type configuration
const ARTICLE_TYPE_CONFIG = {
  market_legend: { icon: '📈', label: 'MARKET', color: '#1a1a1a' },
  blob_report: { icon: '🟢', label: 'BLOB REPORT', color: '#16a34a' },
  arb_alert: { icon: '🔴', label: 'ARB ALERT', color: '#dc2626' },
  burner_exclusive: { icon: '📱', label: 'BURNER ONLY', color: '#7c3aed' }
};

export default function Gazette() {
  const [news, setNews] = useState([]);
  const [sectionPosts, setSectionPosts] = useState({});
  const [financialNews, setFinancialNews] = useState([]);
  const [marketSentiment, setMarketSentiment] = useState(null);
  const [marketLegends, setMarketLegends] = useState([]);
  const [communityPosts, setCommunityPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showPostForm, setShowPostForm] = useState(false);
  const [userPhoneType, setUserPhoneType] = useState('common'); // 'burner' or 'common'

  // Helper: Check if user has access to article
  const hasAccess = (article) => {
    if (!article.access_level || article.access_level === 'all') return true;
    if (article.access_level === 'burner' && userPhoneType === 'burner') return true;
    if (article.access_level === 'common') return true;
    return false;
  };

  // Helper: Get $ECH cost for article based on phone type
  const getEchCost = (article) => {
    if (userPhoneType === 'burner') {
      return article.ech_cost_burner || 0;
    }
    return article.ech_cost_common || 0;
  };

  // Helper: Check if article is early access for burner users
  const isEarlyAccess = (article) => {
    if (userPhoneType !== 'burner') return false;
    if (!article.release_burner || !article.release_common) return false;
    const now = new Date();
    const burnerRelease = new Date(article.release_burner);
    const commonRelease = new Date(article.release_common);
    return now >= burnerRelease && now < commonRelease;
  };

  // Helper: Get article type config
  const getTypeConfig = (article) => {
    return ARTICLE_TYPE_CONFIG[article.article_type] || ARTICLE_TYPE_CONFIG.market_legend;
  };

  useEffect(() => {
    // Check for existing user
    const stored = localStorage.getItem('ech_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }

    // Check phone type
    const phoneType = localStorage.getItem('ech_phone_type');
    if (phoneType) {
      setUserPhoneType(phoneType);
    }

    // Fetch content
    fetch('https://api.greenbanaanas.com/api/gazette/news')
      .then(r => r.json()).then(setNews).catch(() => []);

    ['financial', 'sports', 'crypto', 'blockamoto', 'automoto', 'social'].forEach(slug => {
      fetch(`https://api.greenbanaanas.com/api/gazette/section/${slug}`)
        .then(r => r.json())
        .then(data => setSectionPosts(prev => ({ ...prev, [slug]: data.posts || [] })))
        .catch(() => {});
    });

    // Fetch financial news from News Analyzer
    fetch('https://api.greenbanaanas.com/api/gazette/financial-news?limit=6')
      .then(r => r.json()).then(setFinancialNews).catch(() => []);

    fetch('https://api.greenbanaanas.com/api/gazette/market-sentiment')
      .then(r => r.json()).then(setMarketSentiment).catch(() => null);

    // Fetch Market Legends (for main stories)
    fetch('https://api.greenbanaanas.com/api/gazette/market-legends?limit=6')
      .then(r => r.json()).then(setMarketLegends).catch(() => []);

    // Fetch Community Posts
    fetch('https://api.greenbanaanas.com/api/gazette/posts?limit=10')
      .then(r => r.json()).then(setCommunityPosts).catch(() => []);
  }, []);

  // Get lead story - prefer market legend, fallback to scene
  const leadStory = marketLegends[0] || news[0];
  const isLeadLegend = marketLegends.length > 0;

  // Get star article - second legend (preferably with special perspective)
  const starArticle = marketLegends.length > 1 ? marketLegends[1] : null;

  // Get secondary stories - start from index 2 if we have star article
  const secondaryStories = marketLegends.length > 2
    ? marketLegends.slice(2, 5)
    : marketLegends.length > 1
      ? marketLegends.slice(1, 4)
      : news.slice(1, 4);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('ech_user');
    localStorage.removeItem('ech_wallet');
    setUser(null);
  };

  const formatDate = () => new Date().toLocaleDateString('en-US', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <>
      <Head>
        <title>The Greenbanaanas Gazette</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Libre+Baskerville:ital@0;1&display=swap" rel="stylesheet" />
      </Head>

      <div style={styles.container}>
        {/* MASTHEAD */}
        <header style={styles.header}>
          <div style={styles.topBar}>
            <span style={styles.edition}>METAVERSE EDITION</span>
            <span style={styles.date}>{formatDate()}</span>
            <div style={styles.topBarRight}>
              {user && (
                <button
                  onClick={() => setShowPostForm(true)}
                  style={styles.placePostButton}
                >
                  + Place a Post
                </button>
              )}
              <UserMenu user={user} onLogout={handleLogout} onOpenAuth={() => setShowAuth(true)} />
            </div>
          </div>
          <div style={styles.mastheadMain}>
            <div style={styles.mastheadLine}></div>
            <h1 style={styles.masthead}>The Greenbanaanas Gazette</h1>
            <div style={styles.mastheadLine}></div>
          </div>
          <p style={styles.tagline}>"All the news that's fit to fear"</p>
        </header>

        <main style={styles.main}>
          {/* LEAD STORY WITH SIDEBAR */}
          {leadStory && (
            <div style={styles.leadWrapper}>
              {/* HEADER - Full Width: Badges + Title */}
              <div style={styles.leadHeader}>
                {isLeadLegend && (
                  <div style={styles.leadBadges}>
                    {/* Article Type Badge */}
                    {leadStory.article_type && leadStory.article_type !== 'market_legend' && (
                      <span style={{
                        ...styles.articleTypeBadge,
                        background: getTypeConfig(leadStory).color
                      }}>
                        {getTypeConfig(leadStory).icon} {getTypeConfig(leadStory).label}
                      </span>
                    )}
                    {/* Early Access Badge */}
                    {isEarlyAccess(leadStory) && (
                      <span style={styles.earlyAccessBadge}>⚡ EARLY ACCESS</span>
                    )}
                    {/* Access Lock */}
                    {!hasAccess(leadStory) && (
                      <span style={styles.lockedBadge}>🔒 BURNER ONLY</span>
                    )}
                    {leadStory.logo_url && (
                      <img
                        src={leadStory.logo_url}
                        alt={leadStory.ticker}
                        style={styles.tickerLogo}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    )}
                    <span style={{
                      ...styles.tickerBadge,
                      background: leadStory.sentiment === 'bullish' ? '#16a34a' : '#dc2626'
                    }}>
                      ${leadStory.ticker}
                    </span>
                    <span style={{
                      ...styles.moveBadge,
                      color: leadStory.sentiment === 'bullish' ? '#16a34a' : '#dc2626'
                    }}>
                      {leadStory.move}
                    </span>
                    <span style={styles.storyTypeBadge}>
                      {leadStory.story_type === 'burner_phone_alert' ? '📱 BURNER ALERT' :
                       leadStory.story_type === 'winners_circle' ? '🏆 RISE' :
                       leadStory.story_type === 'losers_lament' ? '💀 FALL' : '⚔️ BATTLE'}
                    </span>
                    {/* $ECH Cost Badge */}
                    {getEchCost(leadStory) > 0 && (
                      <span style={styles.echCostBadge}>
                        💰 {getEchCost(leadStory)} $ECH
                      </span>
                    )}
                    {/* Perspective Badge */}
                    {leadStory.perspective && leadStory.perspective !== 'neutral' && (
                      <span style={{
                        ...styles.perspectiveBadge,
                        background: leadStory.perspective === 'blob' ? '#16a34a' :
                                    leadStory.perspective === 'arb' ? '#dc2626' : '#7c3aed'
                      }}>
                        {leadStory.perspective === 'blob' ? '🟢 BLOB VIEW' :
                         leadStory.perspective === 'arb' ? '🔴 ARB VIEW' : '👁️ INSIDER'}
                      </span>
                    )}
                  </div>
                )}
                <Link href={isLeadLegend ? `/article/legend-${leadStory.id}` : `/story/${leadStory.id}`} style={styles.articleLink}>
                  <h2 style={styles.leadHeadline}>
                    {isLeadLegend ? leadStory.headline : leadStory.title}
                  </h2>
                </Link>
              </div>

              {/* CONTENT - Grid: Article + Sidebar */}
              <div style={styles.leadContentGrid}>
                {/* ARTICLE CONTENT */}
                <article style={styles.leadArticle}>
                  <div style={styles.leadBody}>
                    {isLeadLegend && leadStory.header_image && (
                      <img
                        src={leadStory.header_image}
                        alt={leadStory.headline}
                        style={styles.floatImageLeft}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    )}
                    <p style={styles.leadText}>
                      <span style={styles.dropCap}>
                        {(isLeadLegend ? leadStory.narrative : leadStory.narrative)?.[0]}
                      </span>
                      {(isLeadLegend ? leadStory.narrative : leadStory.narrative)?.slice(1)}
                    </p>
                    <div style={styles.leadMeta}>
                      <span>📍 {isLeadLegend ? leadStory.location : leadStory.location_name}</span>
                      <span>🔥 Tension: {isLeadLegend ? leadStory.tension : Math.round((leadStory.tension || 0.5) * 100)}%</span>
                      {isLeadLegend && leadStory.ceo && (
                        <span style={styles.ceoTag}>👤 {leadStory.ceo.alias}</span>
                      )}
                    </div>
                  </div>
                </article>

                {/* SIDEBAR */}
                <aside style={styles.leadSidebar}>
                {/* CHOOSE YOUR PHONE - Comparison Box */}
                <div style={styles.phoneCompareBox}>
                  <div style={styles.phoneCompareHeader}>
                    <span style={styles.phoneCompareTitle}>CHOOSE YOUR PHONE</span>
                  </div>

                  <div style={styles.phoneCompareGrid}>
                    {/* Common Phone */}
                    <div style={styles.phoneCompareCard}>
                      <span style={styles.phoneCompareIcon}>📞</span>
                      <span style={styles.phoneCompareName}>COMMON PHONE</span>
                      <span style={styles.phoneCompareTagline}>"Wait in line"</span>
                      <ul style={styles.phoneCompareFeatures}>
                        <li style={styles.phoneCompareFeature}>✓ Free</li>
                        <li style={styles.phoneCompareFeature}>✓ Basic news</li>
                        <li style={styles.phoneCompareFeature}>✓ Standard access</li>
                      </ul>
                      <a
                        href="https://commonphone.greenbanaanas.com"
                        style={styles.phoneCompareBtnCommon}
                      >
                        Enter →
                      </a>
                    </div>

                    {/* Burner Phone */}
                    <div style={{...styles.phoneCompareCard, ...styles.phoneCompareCardBurner}}>
                      <span style={styles.phoneCompareIcon}>📱</span>
                      <span style={styles.phoneCompareName}>BURNER PHONE</span>
                      <span style={styles.phoneCompareTagline}>"See it first"</span>
                      <ul style={styles.phoneCompareFeatures}>
                        <li style={styles.phoneCompareFeature}>✓ 24hr early access</li>
                        <li style={styles.phoneCompareFeature}>✓ Insider hints</li>
                        <li style={styles.phoneCompareFeature}>✓ Priority</li>
                      </ul>
                      <a
                        href="https://burnerphone.greenbanaanas.com"
                        style={styles.phoneCompareBtnBurner}
                      >
                        Upgrade Now →
                      </a>
                    </div>
                  </div>

                  <p style={styles.phoneCompareFooter}>GREENBANAANAS METAVERSE</p>
                </div>

                {/* $ECH Ad */}
                <div style={styles.echAdBox}>
                  <div style={styles.echAdHeader}>
                    <span style={styles.echAdIcon}>💰</span>
                    <span style={styles.echAdTitle}>$ECH</span>
                  </div>
                  <p style={styles.echAdTagline}>The currency of knowing</p>
                  <div style={styles.echAdDivider}></div>
                  <p style={styles.echAdDesc}>
                    Earn by reading, predicting, and participating in the metaverse economy.
                  </p>
                  <a
                    href="https://wallet.greenbanaanas.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.echAdButton}
                  >
                    Get $ECH →
                  </a>
                </div>

                {/* Quick Links */}
                <div style={styles.sidebarLinks}>
                  <a href="https://commonphone.greenbanaanas.com" style={styles.sidebarLink}>
                    📞 Common Phone
                  </a>
                  <a href="https://burnerphone.greenbanaanas.com" style={styles.sidebarLink}>
                    📱 Burner Phone
                  </a>
                  <a href="https://park.greenbanaanas.com" style={styles.sidebarLink}>
                    🎰 The Park
                  </a>
                  <a href="https://bank.greenbanaanas.com" style={styles.sidebarLink}>
                    🏦 Bank
                  </a>
                </div>

                {/* Social Widget */}
                <SocialWidget showTwitter={false} showDiscord={true} limit={3} />
              </aside>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* FILLER ZONE: NO GAPS > 50px ALLOWED - Stack fillers directly */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          <div style={styles.fillerZone}>
            {/* 1. Dramatic Quote with Image */}
            <DramaticQuote
              quote="By the time you read this, someone already profited."
              author="Burner Phone Alert #4,291"
              imageUrl={leadStory?.header_image || null}
            />

            {/* 2. Stats Bar - Today's Movers */}
            <StatsBar title="TODAY'S MOVERS" />

            {/* 3. Blob vs Arb Comparison */}
            <BlobVsArb />

            {/* 4. How It Works Editorial */}
            <HowItWorks />
          </div>

          {/* MANIFESTO BANNER */}
          <div style={styles.manifestoBanner}>
            <div style={styles.manifestoLeft}>
              <span style={styles.manifestoTitle}>THE GREENBANAANAS UNIVERSE</span>
              <span style={styles.manifestoSubtitle}>An Experiment in Digital Reality</span>
            </div>
            <div style={styles.manifestoCenter}>
              <span style={styles.manifestoText}>
                <strong>BURNER PHONES</strong> see first. <strong>BLOBS</strong> win. <strong>ARBS</strong> lose. <strong>$ECH</strong> flows to those who know.
              </span>
            </div>
            <div style={styles.manifestoRight}>
              <span style={styles.manifestoWelcome}>Welcome to Greenbanaanas.</span>
            </div>
          </div>

          {/* FILLER: Portal Promo - The Park */}
          <PortalPromo promo={{
            icon: "🎰",
            title: "THE PARK",
            tagline: "Where fortunes are made and lost. Predict market moves, race outcomes, and more.",
            cta: "Place Your Bets",
            url: "https://park.greenbanaanas.com",
            style: "dark"
          }} />

          {/* STAR ARTICLE - with fallback if no content */}
          {starArticle ? (
            <div style={styles.starSection}>
              <div style={styles.starLabel}>
                <span style={styles.starIcon}>⭐</span>
                <span style={styles.starLabelText}>STAR ARTICLE</span>
                <span style={styles.starLine}></span>
              </div>
              <Link href={`/article/legend-${starArticle.id}`} style={styles.starLink}>
                <article style={styles.starArticle}>
                  {/* Left: Image */}
                  {starArticle.header_image && (
                    <div style={styles.starImageWrapper}>
                      <img
                        src={starArticle.header_image}
                        alt={starArticle.headline}
                        style={styles.starImage}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    </div>
                  )}

                  {/* Right: Content */}
                  <div style={styles.starContent}>
                    {/* Badges */}
                    <div style={styles.starBadges}>
                      {starArticle.logo_url && (
                        <img
                          src={starArticle.logo_url}
                          alt={starArticle.ticker}
                          style={styles.starLogo}
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      )}
                      <span style={{
                        ...styles.starTickerBadge,
                        background: starArticle.sentiment === 'bullish' ? '#16a34a' : '#dc2626'
                      }}>
                        ${starArticle.ticker} {starArticle.move}
                      </span>
                      <span style={{
                        ...styles.starTypeBadge,
                        background: starArticle.perspective === 'blob' ? '#16a34a' :
                                    starArticle.perspective === 'arb' ? '#dc2626' :
                                    starArticle.article_type === 'burner_exclusive' ? '#7c3aed' : '#1a1a1a'
                      }}>
                        {starArticle.perspective === 'blob' ? '🟢 BLOB REPORT' :
                         starArticle.perspective === 'arb' ? '🔴 ARB ALERT' :
                         starArticle.article_type === 'burner_exclusive' ? '📱 BURNER EXCLUSIVE' :
                         starArticle.story_type === 'winners_circle' ? '🏆 WINNERS CIRCLE' :
                         starArticle.story_type === 'losers_lament' ? '💀 LOSERS LAMENT' : '📈 MARKET LEGEND'}
                      </span>
                    </div>

                    {/* Headline */}
                    <h3 style={styles.starHeadline}>"{starArticle.headline}"</h3>

                    {/* Narrative excerpt */}
                    <p style={styles.starNarrative}>
                      {starArticle.narrative?.slice(0, 250)}...
                    </p>

                    {/* Meta */}
                    <div style={styles.starMeta}>
                      <span style={styles.starMetaItem}>📍 {starArticle.location}</span>
                      <span style={styles.starMetaItem}>🔥 Tension: {starArticle.tension}%</span>
                      {starArticle.ceo && (
                        <span style={styles.starMetaItem}>👤 {starArticle.ceo.alias}</span>
                      )}
                      <span style={styles.starReadMore}>Read more →</span>
                    </div>
                  </div>
                </article>
              </Link>
            </div>
          ) : (
            /* FILLER: Portal Promo when no star article */
            <PortalPromo />
          )}

          {/* FILLER: Dramatic Quote after star */}
          <DramaticQuote />

          {/* SECONDARY HEADLINES - Market Legends or Scenes */}
          <div style={styles.secondaryRow}>
            {secondaryStories.map((story, idx) => {
              const isLegend = story.ticker !== undefined;
              return (
                <article key={story.id || idx} style={styles.secondaryArticle}>
                  {isLegend ? (
                    <>
                      <div style={styles.secondaryBadgeRow}>
                        {/* Article Type Icon */}
                        {story.article_type && story.article_type !== 'market_legend' && (
                          <span style={{
                            ...styles.miniArticleTypeBadge,
                            background: getTypeConfig(story).color
                          }}>
                            {getTypeConfig(story).icon}
                          </span>
                        )}
                        {/* Early Access */}
                        {isEarlyAccess(story) && (
                          <span style={styles.miniEarlyBadge}>⚡</span>
                        )}
                        {/* Locked */}
                        {!hasAccess(story) && (
                          <span style={styles.miniLockedBadge}>🔒</span>
                        )}
                        {story.logo_url && (
                          <img
                            src={story.logo_url}
                            alt={story.ticker}
                            style={styles.miniTickerLogo}
                            onError={(e) => e.target.style.display = 'none'}
                          />
                        )}
                        <span style={{
                          ...styles.miniTickerBadge,
                          background: story.sentiment === 'bullish' ? '#16a34a' : '#dc2626'
                        }}>
                          ${story.ticker} {story.move}
                        </span>
                        <span style={styles.miniTypeBadge}>
                          {story.story_type === 'burner_phone_alert' ? '📱' :
                           story.story_type === 'winners_circle' ? '🏆' :
                           story.story_type === 'losers_lament' ? '💀' : '⚔️'}
                        </span>
                        {/* $ECH Cost */}
                        {getEchCost(story) > 0 && (
                          <span style={styles.miniEchBadge}>{getEchCost(story)}💰</span>
                        )}
                        {/* Perspective */}
                        {story.perspective && story.perspective !== 'neutral' && (
                          <span style={{
                            ...styles.miniPerspectiveBadge,
                            color: story.perspective === 'blob' ? '#16a34a' : '#dc2626'
                          }}>
                            {story.perspective === 'blob' ? '🟢' : '🔴'}
                          </span>
                        )}
                      </div>
                      <Link href={`/article/legend-${story.id}`} style={{
                        ...styles.articleLink,
                        opacity: hasAccess(story) ? 1 : 0.6
                      }}>
                        <h3 style={styles.secondaryHeadline}>{story.headline}</h3>
                      </Link>
                      <p style={styles.secondaryText}>{story.narrative?.slice(0, 150)}...</p>
                      <span style={styles.secondaryMeta}>
                        📍 {story.location} {story.ceo && `· ${story.ceo.alias}`}
                      </span>
                    </>
                  ) : (
                    <>
                      <span style={styles.secondaryMood}>{story.mood}</span>
                      <Link href={`/story/${story.id}`} style={styles.articleLink}>
                        <h3 style={styles.secondaryHeadline}>{story.title}</h3>
                      </Link>
                      <p style={styles.secondaryText}>{story.narrative?.slice(0, 150)}...</p>
                      <span style={styles.secondaryMeta}>📍 {story.location_name}</span>
                    </>
                  )}
                </article>
              );
            })}
          </div>

          {/* FILLER: Quote Block after secondary stories */}
          <QuoteBlock />

          {/* COMMUNITY POSTS - User-generated content */}
          {communityPosts.length > 0 && (
            <div style={styles.communitySection}>
              <div style={styles.communityHeader}>
                <h3 style={styles.communityTitle}>📢 COMMUNITY POSTS</h3>
                <span style={styles.communitySubtitle}>Paid with $ECH</span>
              </div>
              <div style={styles.communityGrid}>
                {communityPosts.map(post => (
                  <article key={post.id} style={styles.communityPost}>
                    <div style={styles.communityPostHeader}>
                      <span style={styles.communityPostType}>
                        {post.type === 'tip' ? '💡' :
                         post.type === 'advertisement' ? '📢' :
                         post.type === 'bounty' ? '🎯' :
                         post.type === 'announcement' ? '📣' : '💬'}
                        {' '}{post.type.toUpperCase()}
                      </span>
                      <span style={styles.communityPostMeta}>
                        {post.username || post.wallet_address?.slice(0, 8) + '...'} · {new Date(post.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {post.title && <h4 style={styles.communityPostTitle}>{post.title}</h4>}
                    <p style={styles.communityPostContent}>{post.content}</p>
                    {post.type === 'bounty' && post.bounty_amount > 0 && (
                      <div style={styles.communityBounty}>
                        🎯 Bounty: {post.bounty_amount} $ECH
                        {post.bounty_claimed_by ? ' (Claimed)' : ' (Open)'}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* MARKET INTELLIGENCE - with fallback filler */}
          {financialNews.length > 0 ? (
            <div style={styles.marketSection}>
              <div style={styles.marketHeader}>
                <h3 style={styles.marketTitle}>📊 MARKET INTELLIGENCE</h3>
                {marketSentiment && (
                  <div style={styles.sentimentBadge}>
                    <span style={{
                      ...styles.moodIndicator,
                      background: marketSentiment.mood === 'bullish' ? '#22c55e' :
                                  marketSentiment.mood === 'bearish' ? '#ef4444' : '#f59e0b'
                    }}>
                      {marketSentiment.mood === 'bullish' ? '📈' : marketSentiment.mood === 'bearish' ? '📉' : '➡️'}
                      {' '}{marketSentiment.mood?.toUpperCase()}
                    </span>
                    <span style={styles.sentimentScore}>
                      Sentiment: {marketSentiment.avg_sentiment > 0 ? '+' : ''}{marketSentiment.avg_sentiment}
                    </span>
                    <span style={styles.sentimentStats}>
                      {marketSentiment.bullish_count}↑ {marketSentiment.bearish_count}↓ {marketSentiment.neutral_count}→
                    </span>
                  </div>
                )}
              </div>
              <div style={styles.marketGrid}>
                {financialNews.map(item => (
                  <article key={item.id} style={styles.marketArticle}>
                    <div style={styles.marketMeta}>
                      <span style={{
                        ...styles.sentimentDot,
                        background: item.sentiment_score > 0.3 ? '#22c55e' :
                                    item.sentiment_score < -0.3 ? '#ef4444' : '#f59e0b'
                      }}></span>
                      <span style={styles.marketSource}>{item.source}</span>
                      <span style={styles.marketImpact}>{item.market_impact} impact</span>
                    </div>
                    <a href={item.link} target="_blank" rel="noopener noreferrer" style={styles.marketLink}>
                      <h5 style={styles.marketHeadline}>{item.title}</h5>
                    </a>
                    {item.ai_summary && (
                      <p style={styles.marketSummary}>{item.ai_summary.slice(0, 150)}...</p>
                    )}
                    {item.key_entities && item.key_entities.length > 0 && (
                      <div style={styles.marketEntities}>
                        {(typeof item.key_entities === 'string' ? JSON.parse(item.key_entities) : item.key_entities).slice(0, 3).map((entity, i) => (
                          <span key={i} style={styles.entityTag}>{entity}</span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>
          ) : (
            /* FILLER: Portal Promo when no market data */
            <PortalPromo promo={{
              id: "reality",
              title: "REALITY ENGINE",
              tagline: "Watch the market unfold",
              cta: "Enter Reality",
              url: "https://reality.greenbanaanas.com",
              icon: "🌐",
              style: "neon"
            }} />
          )}

          {/* FILLER: Portal Promo before sections */}
          <PortalPromo promo={{
            icon: "🏦",
            title: "GREENBANAANAS BANK",
            tagline: "Stake your $ECH. Earn 5-20% APY. Join the elite.",
            cta: "Open Account",
            url: "https://bank.greenbanaanas.com",
            style: "light"
          }} />

          {/* SOCIAL FEED - User posts */}
          {(sectionPosts.social || []).length > 0 && (
            <div style={styles.socialSection}>
              <div style={styles.socialHeader}>
                <h3 style={styles.socialTitle}>📸 SOCIAL FEED</h3>
                <a href="/post" style={styles.socialPostLink}>+ Write a Post</a>
              </div>
              <div style={styles.socialGrid}>
                {(sectionPosts.social || []).slice(0, 6).map(post => (
                  <article key={post.id} style={styles.socialPost}>
                    <div style={styles.socialPostTop}>
                      <span style={styles.socialAuthor}>
                        {post.author_display || post.author_name || post.author_wallet?.slice(0, 10) + '...'}
                      </span>
                      <span style={styles.socialDate}>
                        {new Date(post.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={styles.socialContent}>{post.content}</p>
                    <div style={styles.socialStats}>
                      <span>❤️ {post.likes || 0}</span>
                      <span>👁️ {post.views || 0}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* SECTION DIVIDER */}
          <div style={styles.sectionDivider}>
            <span>✦ SECTIONS ✦</span>
          </div>

          {/* THREE COLUMN LAYOUT */}
          <div style={styles.columnsContainer}>
            {/* LEFT COLUMN */}
            <div style={styles.columnLeft}>
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>💹 FINANCIAL</h4>
              </div>
              {(sectionPosts.financial || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <Link href={`/article/post-${post.id}`} style={styles.articleLink}>
                    <h5 style={styles.columnHeadline}>{post.title}</h5>
                  </Link>
                  <p style={styles.columnText}>{post.content?.slice(0, 200)}...</p>
                </article>
              ))}

              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>🎩 BLOCKAMOTOVERSE</h4>
              </div>
              {(sectionPosts.blockamoto || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <Link href={`/article/post-${post.id}`} style={styles.articleLink}>
                    <h5 style={styles.columnHeadline}>{post.title}</h5>
                  </Link>
                  <p style={styles.columnText}>{post.content?.slice(0, 200)}...</p>
                </article>
              ))}
            </div>

            {/* CENTER COLUMN */}
            <div style={styles.columnCenter}>
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>⚽ SPORTS</h4>
              </div>
              {(sectionPosts.sports || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <Link href={`/article/post-${post.id}`} style={styles.articleLink}>
                    <h5 style={styles.columnHeadline}>{post.title}</h5>
                  </Link>
                  <p style={styles.columnText}>{post.content?.slice(0, 250)}...</p>
                </article>
              ))}

              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>🏎️ AUTOMOTOVERSE</h4>
              </div>
              {(sectionPosts.automoto || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <Link href={`/article/post-${post.id}`} style={styles.articleLink}>
                    <h5 style={styles.columnHeadline}>{post.title}</h5>
                  </Link>
                  <p style={styles.columnText}>{post.content?.slice(0, 200)}...</p>
                </article>
              ))}
            </div>

            {/* RIGHT COLUMN */}
            <div style={styles.columnRight}>
              <div style={styles.sectionHeader}>
                <h4 style={styles.sectionTitle}>₿ CRYPTO</h4>
              </div>
              {(sectionPosts.crypto || []).slice(0, 2).map(post => (
                <article key={post.id} style={styles.columnArticle}>
                  <Link href={`/article/post-${post.id}`} style={styles.articleLink}>
                    <h5 style={styles.columnHeadline}>{post.title}</h5>
                  </Link>
                  <p style={styles.columnText}>{post.content?.slice(0, 200)}...</p>
                </article>
              ))}

              {/* Sidebar Ads */}
              <AdVintage ad={adsData.portals.find(p => p.id === 'park')} />
              <div style={{ marginTop: '1rem' }}>
                <AdVintage ad={adsData.portals.find(p => p.id === 'commonphone')} />
              </div>
              <div style={{ marginTop: '1rem' }}>
                <AdVintage ad={adsData.portals.find(p => p.id === 'burnerphone')} />
              </div>
            </div>
          </div>

          {/* BANNER AD - Between sections */}
          <div style={{ margin: '2rem 0' }}>
            <AdBanner ad={adsData.portals.find(p => p.id === 'bank')} />
          </div>

          {/* BOTTOM STORIES - with fallback if empty */}
          {news.length > 4 ? (
            <div style={styles.bottomRow}>
              {news.slice(4, 7).map(story => (
                <article key={story.id} style={styles.bottomArticle}>
                  <Link href={`/story/${story.id}`} style={styles.bottomLink}>
                    <h4 style={styles.bottomHeadline}>{story.title}</h4>
                  </Link>
                  <p style={styles.bottomText}>{story.narrative?.slice(0, 100)}...</p>
                </article>
              ))}
            </div>
          ) : (
            /* FILLER: Quote when no bottom stories */
            <QuoteBlock quote={{
              text: "Every story starts with a rumor. Every legend ends with a headline.",
              author: "The Gazette Archives",
              icon: "📰"
            }} />
          )}

          {/* FILLER: Quote before portal showcase */}
          <QuoteBlock />

          {/* PORTAL SHOWCASE */}
          <div style={styles.portalShowcase}>
            <div style={styles.portalHeader}>
              <span>✦</span>
              <h3 style={styles.portalTitle}>EXPLORE THE METAVERSE</h3>
              <span>✦</span>
            </div>
            <div style={styles.portalGrid}>
              {adsData.portals.filter(p => adsData.featured.includes(p.id)).map(portal => (
                <a
                  key={portal.id}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={styles.portalCard}
                >
                  <span style={styles.portalIcon}>{portal.icon}</span>
                  <span style={styles.portalName}>{portal.name}</span>
                  <span style={styles.portalTagline}>{portal.tagline}</span>
                </a>
              ))}
            </div>
          </div>
        </main>

        {/* FOOTER */}
        <footer style={styles.footer}>
          <div style={styles.footerPortals}>
            {adsData.portals.slice(0, 10).map(portal => (
              <a key={portal.id} href={portal.url} target="_blank" rel="noopener noreferrer">
                {portal.icon} {portal.name}
              </a>
            ))}
          </div>
          <div style={styles.footerLinks}>
            <a href="https://greenbanaanas.com">Home</a>
            <a href="/social">Social Feed</a>
            <a href="/post">Write for Us</a>
            <a href="/advertise">Advertise</a>
          </div>
          <p style={styles.footerText}>© 2026 The Greenbanaanas Gazette · Metaverse Edition · Your window into the metaverse</p>
        </footer>
      </div>

      {/* Post Form Modal */}
      {showPostForm && (
        <div style={styles.modalOverlay} onClick={() => setShowPostForm(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button
              style={styles.modalClose}
              onClick={() => setShowPostForm(false)}
            >
              ×
            </button>
            <PostForm
              walletId={user?.walletId}
              onSuccess={() => {
                setShowPostForm(false);
                // Refresh community posts
                fetch('https://api.greenbanaanas.com/api/gazette/posts?limit=10')
                  .then(r => r.json()).then(setCommunityPosts).catch(() => []);
              }}
              onClose={() => setShowPostForm(false)}
            />
          </div>
        </div>
      )}

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={handleLogin} />
    </>
  );
}

const styles = {
  container: { minHeight: '100vh', background: 'var(--bg-paper)', fontFamily: 'var(--font-body)', color: 'var(--text-primary)' },

  header: { padding: 'var(--space-md) var(--space-lg)', borderBottom: '1px solid var(--border-dark)' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 'var(--content-max-width)', margin: '0 auto', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wider)' },
  topBarRight: { display: 'flex', alignItems: 'center', gap: 'var(--space-md)' },
  placePostButton: {
    background: 'var(--bg-dark)',
    color: 'var(--text-inverse)',
    border: 'none',
    padding: 'var(--space-xs) var(--space-sm)',
    fontSize: 'var(--text-xs)',
    fontWeight: 600,
    letterSpacing: 'var(--tracking-wide)',
    cursor: 'pointer',
    transition: 'background var(--transition-fast)'
  },
  edition: { },
  date: { },
  mastheadMain: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-md)', margin: 'var(--space-md) 0' },
  mastheadLine: { flex: 1, height: '2px', background: 'var(--border-dark)', maxWidth: '200px' },
  masthead: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', fontWeight: 900, margin: 0, textAlign: 'center', letterSpacing: 'var(--tracking-tight)', color: 'var(--text-primary)' },
  tagline: { textAlign: 'center', fontStyle: 'italic', color: 'var(--text-muted)', margin: 'var(--space-sm) 0 0' },

  main: { maxWidth: 'var(--content-max-width)', margin: '0 auto', padding: 'var(--space-lg)' },

  // Lead with Sidebar Layout - RELATIVE container, overflow hidden clips sidebar
  leadWrapper: {
    position: 'relative',
    borderBottom: 'var(--border-thick)',
    paddingBottom: 'var(--space-md)',
    paddingRight: 'calc(var(--sidebar-width) + var(--space-lg))',
    marginBottom: 0,
    overflow: 'hidden'  // Sidebar can't extend beyond this container
  },
  // Filler Zone - above any overflow, has background to cover
  fillerZone: {
    position: 'relative',
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    margin: 0,
    padding: 0,
    background: 'var(--bg-paper)'  // Covers any sidebar overflow
  },
  leadHeader: {
    marginBottom: 'var(--space-md)'
  },
  leadContentGrid: {
    // No grid - just the article, sidebar is absolute
  },
  leadArticle: {
    // Article determines wrapper height - sidebar doesn't affect it
  },
  leadLink: { textDecoration: 'none', color: 'inherit' },
  articleLink: { textDecoration: 'none', color: 'inherit', cursor: 'pointer' },
  floatImage: { display: 'block', width: '320px', height: '200px', objectFit: 'cover', margin: '0 auto var(--space-md)', border: '1px solid var(--border-medium)', boxShadow: 'var(--shadow-sm)' },
  floatImageLeft: { float: 'left', width: '200px', height: '140px', objectFit: 'cover', marginRight: 'var(--space-md)', marginBottom: 'var(--space-sm)', border: '1px solid var(--border-medium)', boxShadow: 'var(--shadow-sm)' },
  leadHeadline: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, fontStyle: 'italic', lineHeight: 'var(--leading-tight)', margin: '0 0 var(--space-md)', textAlign: 'center', color: 'var(--text-primary)' },
  leadBody: {
    columns: 2,
    columnGap: 'var(--space-lg)',
    columnRule: '1px solid var(--border-light)',
    columnFill: 'balance'  // Distribute text evenly
  },
  leadText: { fontSize: 'var(--text-base)', lineHeight: 'var(--leading-relaxed)', textAlign: 'justify', margin: 0 },
  dropCap: { float: 'left', fontSize: 'var(--text-4xl)', fontFamily: 'var(--font-display)', fontWeight: 900, lineHeight: 0.8, marginRight: 'var(--space-sm)', marginTop: '0.1rem' },
  leadMeta: { display: 'flex', justifyContent: 'center', gap: 'var(--space-lg)', marginTop: 'var(--space-md)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', flexWrap: 'wrap', columnSpan: 'all', breakInside: 'avoid' },
  continueLink: { color: 'var(--text-primary)', fontWeight: 600 },
  ceoTag: { fontStyle: 'italic' },

  // Manifesto Banner - above sidebar overflow
  manifestoBanner: {
    position: 'relative',
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'var(--space-lg)',
    padding: 'var(--space-md) var(--space-lg)',
    margin: '0 0 var(--space-md) 0',
    background: 'var(--bg-secondary)',
    borderTop: 'var(--border-thin)',
    borderBottom: 'var(--border-thin)',
    overflow: 'hidden'
  },
  manifestoLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)',
    flexShrink: 0
  },
  manifestoTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 900,
    letterSpacing: 'var(--tracking-wider)',
    color: 'var(--text-primary)'
  },
  manifestoSubtitle: {
    fontSize: 'var(--text-xs)',
    fontStyle: 'italic',
    color: 'var(--text-muted)'
  },
  manifestoCenter: {
    flex: 1,
    textAlign: 'center',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical'
  },
  manifestoText: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text-secondary)',
    lineHeight: 'var(--leading-normal)'
  },
  manifestoRight: {
    textAlign: 'right',
    flexShrink: 0
  },
  manifestoWelcome: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    fontStyle: 'italic',
    color: 'var(--text-primary)'
  },

  // Star Article Section - above sidebar overflow
  starSection: {
    position: 'relative',
    zIndex: 10,
    background: 'var(--bg-paper)',
    borderBottom: 'var(--border-thick)',
    paddingBottom: 'var(--space-md)',
    marginBottom: 'var(--space-md)'
  },
  starLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-md)'
  },
  starIcon: {
    fontSize: 'var(--text-lg)'
  },
  starLabelText: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-widest)',
    color: 'var(--text-primary)'
  },
  starLine: {
    flex: 1,
    height: '1px',
    background: 'var(--border-medium)'
  },
  starLink: {
    textDecoration: 'none',
    color: 'inherit',
    display: 'block'
  },
  starArticle: {
    display: 'grid',
    gridTemplateColumns: 'var(--sidebar-width) 1fr',
    gap: 'var(--space-lg)',
    background: 'var(--bg-secondary)',
    border: 'var(--border-thick)',
    padding: 'var(--space-md)',
    transition: 'box-shadow var(--transition-normal)'
  },
  starImageWrapper: {
    position: 'relative'
  },
  starImage: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
    border: '1px solid var(--border-medium)'
  },
  starContent: {
    display: 'flex',
    flexDirection: 'column'
  },
  starBadges: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-sm)',
    flexWrap: 'wrap'
  },
  starLogo: {
    width: '28px',
    height: '28px',
    borderRadius: '4px',
    objectFit: 'contain',
    background: 'white',
    padding: '2px'
  },
  starTickerBadge: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-base)',
    fontWeight: 700,
    padding: 'var(--space-xs) var(--space-sm)',
    color: 'var(--text-inverse)'
  },
  starTypeBadge: {
    fontSize: 'var(--text-xs)',
    fontWeight: 700,
    padding: 'var(--space-xs) var(--space-sm)',
    color: 'var(--text-inverse)',
    letterSpacing: 'var(--tracking-wide)'
  },
  starHeadline: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xl)',
    fontWeight: 700,
    fontStyle: 'italic',
    lineHeight: 'var(--leading-tight)',
    margin: '0 0 var(--space-sm)',
    color: 'var(--text-primary)',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical'
  },
  starNarrative: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--leading-relaxed)',
    color: 'var(--text-secondary)',
    margin: '0 0 var(--space-md)',
    flex: 1,
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 4,
    WebkitBoxOrient: 'vertical'
  },
  starMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    fontSize: 'var(--text-sm)',
    color: 'var(--text-muted)',
    flexWrap: 'wrap',
    paddingTop: 'var(--space-sm)',
    borderTop: 'var(--border-thin)'
  },
  starMetaItem: {},
  starReadMore: {
    marginLeft: 'auto',
    fontWeight: 600,
    color: 'var(--text-primary)'
  },

  // Lead Sidebar - ABSOLUTE positioned, doesn't affect article height
  leadSidebar: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 'var(--sidebar-width)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-md)'
  },
  // CHOOSE YOUR PHONE - Comparison Box Styles
  phoneCompareBox: {
    background: '#1a1a1a',
    border: '2px solid #333',
    padding: 'var(--space-md)',
    overflow: 'hidden'
  },
  phoneCompareHeader: {
    textAlign: 'center',
    marginBottom: 'var(--space-md)',
    paddingBottom: 'var(--space-sm)',
    borderBottom: '1px solid #333'
  },
  phoneCompareTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-widest)',
    color: '#f5f5f5'
  },
  phoneCompareGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 'var(--space-sm)'
  },
  phoneCompareCard: {
    background: '#2a2a2a',
    padding: 'var(--space-sm)',
    textAlign: 'center',
    borderTop: '3px solid #ff8800'
  },
  phoneCompareCardBurner: {
    borderTop: '3px solid #00ff88'
  },
  phoneCompareIcon: {
    display: 'block',
    fontSize: 'var(--text-2xl)',
    marginBottom: 'var(--space-xs)'
  },
  phoneCompareName: {
    display: 'block',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xs)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-wide)',
    color: '#f5f5f5',
    marginBottom: 'var(--space-xs)'
  },
  phoneCompareTagline: {
    display: 'block',
    fontSize: '0.65rem',
    fontStyle: 'italic',
    color: '#888',
    marginBottom: 'var(--space-sm)'
  },
  phoneCompareFeatures: {
    listStyle: 'none',
    padding: 0,
    margin: '0 0 var(--space-sm)',
    textAlign: 'left'
  },
  phoneCompareFeature: {
    fontSize: '0.65rem',
    color: '#aaa',
    marginBottom: '2px'
  },
  phoneCompareBtnCommon: {
    display: 'block',
    padding: 'var(--space-xs) var(--space-sm)',
    background: '#ff8800',
    color: '#1a1a1a',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: 'var(--text-xs)',
    letterSpacing: 'var(--tracking-wide)',
    textAlign: 'center',
    transition: 'background var(--transition-fast)'
  },
  phoneCompareBtnBurner: {
    display: 'block',
    padding: 'var(--space-xs) var(--space-sm)',
    background: '#00ff88',
    color: '#1a1a1a',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: 'var(--text-xs)',
    letterSpacing: 'var(--tracking-wide)',
    textAlign: 'center',
    transition: 'background var(--transition-fast)'
  },
  phoneCompareFooter: {
    textAlign: 'center',
    fontSize: '0.55rem',
    color: '#666',
    letterSpacing: 'var(--tracking-widest)',
    marginTop: 'var(--space-sm)',
    marginBottom: 0
  },

  // Legacy phone ad styles (kept for compatibility)
  phoneAdBox: {
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    padding: 'var(--space-md)',
    border: 'var(--border-thick)'
  },
  phoneAdHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-sm)',
    paddingBottom: 'var(--space-sm)',
    borderBottom: 'var(--border-thin)'
  },
  phoneAdIcon: {
    fontSize: 'var(--text-lg)'
  },
  phoneAdTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-wider)'
  },
  phoneOptions: {
    display: 'flex',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-sm)'
  },
  phoneOption: {
    flex: 1,
    padding: 'var(--space-sm) var(--space-xs)',
    textAlign: 'center',
    background: 'var(--bg-paper)',
    border: '1px solid var(--border-medium)',
    cursor: 'pointer',
    transition: 'all var(--transition-fast)'
  },
  phoneOptionBurner: {
    background: '#f0e6f5',
    borderColor: '#7c3aed'
  },
  phoneOptionActive: {
    borderColor: 'var(--border-dark)',
    borderWidth: '2px'
  },
  phoneOptionIcon: {
    display: 'block',
    fontSize: 'var(--text-base)',
    marginBottom: 'var(--space-xs)'
  },
  phoneOptionName: {
    display: 'block',
    fontSize: 'var(--text-xs)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-wider)',
    color: 'var(--text-primary)'
  },
  phoneOptionDesc: {
    display: 'block',
    fontSize: '0.55rem',
    color: 'var(--text-muted)',
    marginTop: 'var(--space-xs)'
  },
  phoneAdDivider: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    margin: 'var(--space-sm) 0'
  },
  phoneAdDividerLine: {
    flex: 1,
    height: '1px',
    background: 'var(--border-medium)'
  },
  phoneAdDividerText: {
    color: 'var(--text-muted)',
    fontSize: 'var(--text-xs)'
  },
  phoneAdQuote: {
    fontStyle: 'italic',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--leading-normal)',
    margin: '0 0 var(--space-sm)',
    color: 'var(--text-secondary)',
    textAlign: 'center'
  },
  phoneAdBenefits: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
    textAlign: 'center',
    margin: '0 0 var(--space-sm)',
    lineHeight: 'var(--leading-normal)'
  },
  phoneAdButton: {
    display: 'block',
    width: '100%',
    padding: 'var(--space-sm)',
    background: 'var(--bg-dark)',
    color: 'var(--text-inverse)',
    textAlign: 'center',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: 'var(--text-xs)',
    letterSpacing: 'var(--tracking-wide)',
    border: 'none',
    cursor: 'pointer',
    transition: 'background var(--transition-fast)'
  },
  phoneAdPrice: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
    textAlign: 'center',
    margin: 'var(--space-xs) 0 0',
    letterSpacing: 'var(--tracking-wide)'
  },

  // $ECH Ad Box
  echAdBox: {
    background: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    padding: 'var(--space-md)',
    border: 'var(--border-thick)',
    textAlign: 'center'
  },
  echAdHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-xs)',
    marginBottom: 'var(--space-xs)'
  },
  echAdIcon: {
    fontSize: 'var(--text-lg)'
  },
  echAdTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-lg)',
    fontWeight: 900,
    letterSpacing: 'var(--tracking-wide)'
  },
  echAdTagline: {
    fontStyle: 'italic',
    fontSize: 'var(--text-sm)',
    color: 'var(--text-muted)',
    margin: '0 0 var(--space-sm)'
  },
  echAdDivider: {
    width: '60%',
    height: '1px',
    background: 'var(--border-medium)',
    margin: 'var(--space-sm) auto'
  },
  echAdDesc: {
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--leading-normal)',
    color: 'var(--text-secondary)',
    margin: '0 0 var(--space-sm)'
  },
  echAdButton: {
    display: 'inline-block',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--bg-dark)',
    color: 'var(--text-inverse)',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: 'var(--text-xs)',
    letterSpacing: 'var(--tracking-wide)',
    transition: 'background var(--transition-fast)'
  },

  sidebarLinks: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)'
  },
  sidebarLink: {
    display: 'block',
    padding: 'var(--space-sm)',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-medium)',
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontSize: 'var(--text-sm)',
    fontWeight: 500,
    transition: 'background var(--transition-fast)'
  },

  // Lead story badges (for market legends) - uses gz-badge class from tokens
  leadBadges: { display: 'flex', justifyContent: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-sm)', flexWrap: 'wrap', alignItems: 'center' },
  tickerLogo: { width: '32px', height: '32px', borderRadius: '4px', objectFit: 'contain', background: 'white', padding: '2px' },
  tickerBadge: { fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 700, padding: 'var(--space-xs) var(--space-sm)', color: 'var(--text-inverse)', letterSpacing: 'var(--tracking-wide)' },
  moveBadge: { fontFamily: 'var(--font-mono)', fontSize: 'var(--text-lg)', fontWeight: 700 },
  storyTypeBadge: { fontSize: 'var(--text-xs)', padding: 'var(--space-xs) var(--space-sm)', background: 'var(--bg-dark)', color: 'var(--text-inverse)', letterSpacing: 'var(--tracking-wider)' },

  secondaryRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-lg)', borderBottom: 'var(--border-thin)', paddingBottom: 'var(--space-md)', marginBottom: 'var(--space-md)' },
  secondaryArticle: { paddingRight: 'var(--space-lg)', borderRight: 'var(--border-thin)' },
  secondaryMood: { fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wider)' },
  secondaryLink: { textDecoration: 'none', color: 'inherit' },
  secondaryHeadline: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, lineHeight: 'var(--leading-tight)', margin: 'var(--space-sm) 0', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' },
  secondaryText: { fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-relaxed)', color: 'var(--text-secondary)', margin: 'var(--space-sm) 0', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' },
  secondaryMeta: { fontSize: 'var(--text-sm)', color: 'var(--text-muted)' },
  secondaryBadgeRow: { display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' },
  miniTickerLogo: { width: '20px', height: '20px', borderRadius: '2px', objectFit: 'contain', background: 'white', padding: '1px' },
  miniTickerBadge: { fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 600, padding: '0.15rem 0.4rem', color: 'var(--text-inverse)' },
  miniTypeBadge: { fontSize: 'var(--text-sm)' },

  // Article ecosystem badges - uses gz-badge class from tokens
  articleTypeBadge: { fontSize: 'var(--text-xs)', fontWeight: 700, padding: 'var(--space-xs) var(--space-sm)', color: 'var(--text-inverse)', letterSpacing: 'var(--tracking-wide)' },
  earlyAccessBadge: { fontSize: 'var(--text-xs)', fontWeight: 700, padding: 'var(--space-xs) var(--space-sm)', background: 'linear-gradient(90deg, #7c3aed, #a855f7)', color: 'var(--text-inverse)', letterSpacing: 'var(--tracking-wide)', animation: 'pulse 2s infinite' },
  lockedBadge: { fontSize: 'var(--text-xs)', fontWeight: 700, padding: 'var(--space-xs) var(--space-sm)', background: '#374151', color: '#9ca3af', letterSpacing: 'var(--tracking-wide)' },
  echCostBadge: { fontSize: 'var(--text-xs)', fontWeight: 600, padding: 'var(--space-xs) var(--space-sm)', background: '#fef3c7', color: '#92400e', border: '1px solid #f59e0b' },
  perspectiveBadge: { fontSize: 'var(--text-xs)', fontWeight: 700, padding: 'var(--space-xs) var(--space-sm)', color: 'var(--text-inverse)', letterSpacing: 'var(--tracking-wide)' },

  // Mini badges for secondary articles
  miniArticleTypeBadge: { fontSize: '0.6rem', fontWeight: 700, padding: '0.1rem 0.3rem', color: 'var(--text-inverse)', borderRadius: '2px' },
  miniEarlyBadge: { fontSize: 'var(--text-xs)' },
  miniLockedBadge: { fontSize: 'var(--text-xs)', opacity: 0.7 },
  miniEchBadge: { fontSize: 'var(--text-xs)', fontWeight: 600, color: '#92400e' },
  miniPerspectiveBadge: { fontSize: 'var(--text-sm)' },

  // Social Feed Section
  socialSection: {
    borderTop: 'var(--border-thick)',
    paddingTop: 'var(--space-md)',
    marginBottom: 'var(--space-lg)'
  },
  socialHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: 'var(--border-thin)',
    paddingBottom: 'var(--space-sm)',
    marginBottom: 'var(--space-md)'
  },
  socialTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-base)',
    fontWeight: 700,
    margin: 0,
    letterSpacing: 'var(--tracking-wider)',
    textTransform: 'uppercase'
  },
  socialPostLink: {
    fontSize: 'var(--text-sm)',
    color: 'var(--text-primary)',
    textDecoration: 'none',
    fontWeight: 600
  },
  socialGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: 'var(--space-md)'
  },
  socialPost: {
    background: 'var(--bg-secondary)',
    border: 'var(--border-thin)',
    padding: 'var(--space-md)'
  },
  socialPostTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-sm)',
    paddingBottom: 'var(--space-sm)',
    borderBottom: 'var(--border-thin)'
  },
  socialAuthor: {
    fontWeight: 700,
    fontSize: 'var(--text-sm)'
  },
  socialDate: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)'
  },
  socialContent: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--leading-relaxed)',
    margin: '0 0 var(--space-sm)',
    color: 'var(--text-secondary)'
  },
  socialStats: {
    display: 'flex',
    gap: 'var(--space-md)',
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)'
  },

  // Community Posts Section
  communitySection: {
    borderTop: 'var(--border-thick)',
    paddingTop: 'var(--space-md)',
    marginBottom: 'var(--space-md)'
  },
  communityHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: 'var(--border-thin)',
    paddingBottom: 'var(--space-sm)',
    marginBottom: 'var(--space-md)'
  },
  communityTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-base)',
    fontWeight: 700,
    margin: 0,
    letterSpacing: 'var(--tracking-wider)',
    textTransform: 'uppercase'
  },
  communitySubtitle: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
    fontStyle: 'italic'
  },
  communityGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 'var(--space-md)'
  },
  communityPost: {
    background: 'var(--bg-secondary)',
    border: 'var(--border-thin)',
    padding: 'var(--space-md)'
  },
  communityPostHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-sm)',
    flexWrap: 'wrap',
    gap: 'var(--space-xs)'
  },
  communityPostType: {
    fontSize: 'var(--text-xs)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-wide)',
    color: 'var(--text-primary)'
  },
  communityPostMeta: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)'
  },
  communityPostTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-base)',
    fontWeight: 700,
    margin: '0 0 var(--space-sm)',
    lineHeight: 'var(--leading-tight)'
  },
  communityPostContent: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--leading-relaxed)',
    color: 'var(--text-secondary)',
    margin: 0
  },
  communityBounty: {
    marginTop: 'var(--space-sm)',
    padding: 'var(--space-sm)',
    background: '#fef3c7',
    border: '1px solid #f59e0b',
    fontSize: 'var(--text-sm)',
    fontWeight: 600,
    color: '#92400e'
  },

  // Market Intelligence Section - consistent spacing
  marketSection: { borderTop: 'var(--border-thick)', paddingTop: 'var(--space-md)', marginBottom: 'var(--space-md)' },
  marketHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: 'var(--border-thin)', paddingBottom: 'var(--space-sm)', marginBottom: 'var(--space-md)', flexWrap: 'wrap', gap: 'var(--space-md)' },
  marketTitle: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-base)', fontWeight: 700, margin: 0, letterSpacing: 'var(--tracking-wider)', textTransform: 'uppercase' },
  sentimentBadge: { display: 'flex', alignItems: 'center', gap: 'var(--space-md)', fontSize: 'var(--text-sm)' },
  moodIndicator: { padding: 'var(--space-xs) var(--space-sm)', color: 'var(--text-inverse)', fontWeight: 600, fontSize: 'var(--text-xs)' },
  sentimentScore: { color: 'var(--text-muted)' },
  sentimentStats: { color: 'var(--text-muted)', fontSize: 'var(--text-xs)' },
  marketGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(var(--card-min-width), 1fr))', gap: 'var(--space-lg)' },
  marketArticle: { paddingRight: 'var(--space-lg)', borderRight: 'var(--border-thin)' },
  marketMeta: { display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' },
  sentimentDot: { width: '6px', height: '6px', borderRadius: '50%' },
  marketSource: { },
  marketImpact: { marginLeft: 'auto', fontStyle: 'italic', textTransform: 'none' },
  marketLink: { textDecoration: 'none', color: 'inherit' },
  marketHeadline: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 700, margin: '0 0 var(--space-sm)', lineHeight: 'var(--leading-tight)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' },
  marketSummary: { fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)', margin: '0 0 var(--space-sm)', textAlign: 'justify', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' },
  marketEntities: { display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', marginTop: 'var(--space-sm)' },
  entityTag: { background: 'transparent', border: '1px solid var(--border-medium)', padding: '0.1rem 0.4rem', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' },

  // Market Legends Section
  legendsSection: { background: 'var(--bg-dark)', padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)', borderRadius: '0' },
  legendsHeader: { borderBottom: '1px solid #333', paddingBottom: 'var(--space-md)', marginBottom: 'var(--space-md)' },
  legendsTitle: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, margin: 0, color: 'var(--text-inverse)', letterSpacing: 'var(--tracking-wider)' },
  legendsSubtitle: { fontSize: 'var(--text-sm)', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 'var(--space-xs)', display: 'block' },
  legendsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(var(--card-min-width), 1fr))', gap: 'var(--space-md)' },
  legendCard: { background: 'var(--bg-dark-alt)', padding: 'var(--space-md)', borderLeft: '4px solid var(--text-muted)', position: 'relative' },
  legendTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-sm)' },
  legendType: { padding: 'var(--space-xs) var(--space-sm)', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--text-inverse)', letterSpacing: 'var(--tracking-wider)', textTransform: 'uppercase' },
  legendMove: { fontFamily: 'var(--font-mono)', fontSize: 'var(--text-lg)', fontWeight: 700 },
  legendTicker: { display: 'flex', alignItems: 'baseline', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' },
  tickerSymbol: { fontFamily: 'var(--font-mono)', fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-inverse)' },
  legendCeo: { fontSize: 'var(--text-sm)', color: 'var(--text-muted)', fontStyle: 'italic' },
  legendHeadline: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-inverse)', margin: '0 0 var(--space-sm)', lineHeight: 'var(--leading-tight)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' },
  legendNarrative: { fontSize: 'var(--text-sm)', color: '#aaa', lineHeight: 'var(--leading-relaxed)', margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' },
  legendFooter: { display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-md)', paddingTop: 'var(--space-sm)', borderTop: '1px solid #333', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' },
  legendPrice: { fontFamily: 'var(--font-mono)' },
  legendVolume: { color: 'var(--accent-gold)' },

  sectionDivider: { textAlign: 'center', margin: 'var(--space-md) 0', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', letterSpacing: 'var(--tracking-widest)' },

  columnsContainer: { display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: 'var(--space-lg)', marginBottom: 'var(--space-md)' },
  columnLeft: { borderRight: 'var(--border-thin)', paddingRight: 'var(--space-lg)' },
  columnCenter: { borderRight: 'var(--border-thin)', paddingRight: 'var(--space-lg)' },
  columnRight: { },

  sectionHeader: { borderBottom: 'var(--border-thick)', marginBottom: 'var(--space-md)', paddingBottom: 'var(--space-sm)' },
  sectionTitle: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)', fontWeight: 700, margin: 0, letterSpacing: 'var(--tracking-wide)' },

  columnArticle: { marginBottom: 'var(--space-md)', paddingBottom: 'var(--space-md)', borderBottom: 'var(--border-thin)' },
  columnHeadline: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 700, margin: '0 0 var(--space-sm)', lineHeight: 'var(--leading-tight)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' },
  columnText: { fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-relaxed)', color: 'var(--text-secondary)', margin: 0, textAlign: 'justify', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical' },

  adBox: { background: 'var(--bg-secondary)', border: 'var(--border-thin)', padding: 'var(--space-md)', marginTop: 'var(--space-md)' },
  adLabel: { fontSize: 'var(--text-xs)', color: 'var(--text-muted)', letterSpacing: 'var(--tracking-widest)', display: 'block', marginBottom: 'var(--space-sm)' },
  adContent: { textAlign: 'center' },
  adText: { fontStyle: 'italic', color: 'var(--text-muted)', margin: 'var(--space-sm) 0' },
  adPrice: { fontWeight: 700, fontSize: 'var(--text-lg)', margin: 'var(--space-sm) 0' },
  adButton: { display: 'inline-block', padding: 'var(--space-sm) var(--space-md)', background: 'var(--bg-dark)', color: 'var(--bg-paper)', textDecoration: 'none', fontSize: 'var(--text-sm)', transition: 'background var(--transition-fast)' },

  bottomRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(var(--card-min-width), 1fr))', gap: 'var(--space-lg)', borderTop: 'var(--border-thick)', paddingTop: 'var(--space-lg)' },
  bottomArticle: { },
  bottomLink: { textDecoration: 'none', color: 'inherit' },
  bottomHeadline: { fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 700, margin: '0 0 var(--space-sm)', lineHeight: 'var(--leading-tight)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' },
  bottomText: { fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-normal)', margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' },

  footer: { borderTop: 'var(--border-double)', padding: 'var(--space-lg)', textAlign: 'center', background: 'var(--bg-tertiary)' },
  footerLinks: { display: 'flex', justifyContent: 'center', gap: 'var(--space-lg)', marginBottom: 'var(--space-md)', fontSize: 'var(--text-sm)', flexWrap: 'wrap' },
  footerText: { fontSize: 'var(--text-sm)', color: 'var(--text-muted)', margin: 0 },

  // Portal Showcase - uses gz-grid class from tokens
  portalShowcase: {
    borderTop: 'var(--border-double)',
    paddingTop: 'var(--space-lg)',
    marginTop: 'var(--space-lg)'
  },
  portalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-md)',
    color: 'var(--text-muted)',
    fontSize: 'var(--text-sm)'
  },
  portalTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-base)',
    fontWeight: 700,
    margin: 0,
    letterSpacing: 'var(--tracking-widest)',
    color: 'var(--text-primary)'
  },
  portalGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: 'var(--space-md)'
  },
  portalCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: 'var(--space-md) var(--space-sm)',
    background: 'var(--bg-secondary)',
    border: 'var(--border-thick)',
    textDecoration: 'none',
    color: 'var(--text-primary)',
    transition: 'transform var(--transition-normal), box-shadow var(--transition-normal)'
  },
  portalIcon: {
    fontSize: 'var(--text-2xl)',
    marginBottom: 'var(--space-sm)'
  },
  portalName: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-sm)',
    fontWeight: 700,
    marginBottom: 'var(--space-xs)'
  },
  portalTagline: {
    fontSize: 'var(--text-xs)',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical'
  },

  // Footer Portals
  footerPortals: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-md)',
    paddingBottom: 'var(--space-md)',
    borderBottom: 'var(--border-thin)'
  },

  // Modal Overlay
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 'var(--space-lg)'
  },
  modalContent: {
    position: 'relative',
    background: 'var(--bg-paper)',
    maxWidth: '600px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    border: 'var(--border-thick)'
  },
  modalClose: {
    position: 'absolute',
    top: 'var(--space-sm)',
    right: 'var(--space-sm)',
    background: 'none',
    border: 'none',
    fontSize: 'var(--text-2xl)',
    cursor: 'pointer',
    color: 'var(--text-muted)',
    lineHeight: 1,
    padding: 'var(--space-xs)',
    zIndex: 10
  }
};
