import { useMemo } from 'react';
import Slot from '../slots/Slot';
import { QuoteBlock, StatsBar, PortalPromo } from '../fillers';
import { getRandomQuote, getRandomStats, getRandomPromo } from '../../../data/gazette-fallbacks';

/**
 * Gazette Page Template
 * Ensures NO empty spaces > 50px by auto-filling with content
 *
 * SLOTS:
 * 1. header - Fixed: Masthead
 * 2. featured - Required: Lead article with sidebar
 * 3. manifesto - Fixed: Manifesto banner
 * 4. star - Required: Star article (with fallback)
 * 5. secondary - Grid: 3 secondary articles
 * 6. filler-1 - Auto: Quote/Stats between sections
 * 7. market - Dynamic: Market intelligence
 * 8. filler-2 - Auto: Portal promo
 * 9. sections - Dynamic: Section columns
 * 10. portals - Fixed: Portal showcase
 * 11. footer - Fixed: Footer
 */

// Template configuration
export const PAGE_TEMPLATE = {
  slots: [
    { id: 'header', type: 'fixed', minHeight: 120 },
    { id: 'featured', type: 'required', minHeight: 300, fallbackType: 'QuoteBlock' },
    { id: 'filler-post-featured', type: 'auto-fill', minHeight: 60 },
    { id: 'manifesto', type: 'fixed', minHeight: 80 },
    { id: 'star', type: 'required', minHeight: 200, fallbackType: 'PortalPromo' },
    { id: 'filler-post-star', type: 'auto-fill', minHeight: 60 },
    { id: 'secondary', type: 'grid', minHeight: 250, count: 3 },
    { id: 'filler-mid', type: 'auto-fill', minHeight: 80 },
    { id: 'market', type: 'dynamic', minHeight: 200 },
    { id: 'sections', type: 'dynamic', minHeight: 400 },
    { id: 'filler-pre-portals', type: 'auto-fill', minHeight: 60 },
    { id: 'portals', type: 'fixed', minHeight: 150 },
    { id: 'footer', type: 'fixed', minHeight: 100 }
  ]
};

/**
 * Auto-fill logic - determines what filler to show
 */
function getFillerContent(slotId, existingContent) {
  // Rotate through different fillers based on position
  const fillerMap = {
    'filler-post-featured': () => <StatsBar title="MARKET PULSE" />,
    'filler-post-star': () => <QuoteBlock quote={getRandomQuote()} />,
    'filler-mid': () => <PortalPromo promo={getRandomPromo()} />,
    'filler-pre-portals': () => <StatsBar title="TODAY'S MOVERS" stats={getRandomStats(5)} />
  };

  return fillerMap[slotId] ? fillerMap[slotId]() : <QuoteBlock />;
}

/**
 * Check if content exists and is valid
 */
function hasContent(content) {
  if (!content) return false;
  if (Array.isArray(content)) return content.length > 0;
  if (typeof content === 'object') return Object.keys(content).length > 0;
  return true;
}

/**
 * Main PageTemplate component
 */
export default function PageTemplate({
  header,
  featured,
  manifesto,
  star,
  secondary,
  market,
  sections,
  portals,
  footer,
  showFillers = true
}) {
  // Calculate which slots need fillers
  const slotContent = useMemo(() => ({
    header: hasContent(header),
    featured: hasContent(featured),
    manifesto: hasContent(manifesto),
    star: hasContent(star),
    secondary: hasContent(secondary),
    market: hasContent(market),
    sections: hasContent(sections),
    portals: hasContent(portals),
    footer: hasContent(footer)
  }), [header, featured, manifesto, star, secondary, market, sections, portals, footer]);

  return (
    <div className="gz-page-template" style={styles.container}>
      {/* HEADER - Always shown */}
      <Slot id="header" type="fixed" minHeight={120}>
        {header}
      </Slot>

      {/* FEATURED - Required with fallback */}
      <Slot id="featured" type="required" minHeight={300}>
        {featured}
      </Slot>

      {/* AUTO-FILLER: Post Featured */}
      {showFillers && (
        <Slot id="filler-post-featured" type="auto-fill" minHeight={60}>
          {!slotContent.star ? getFillerContent('filler-post-featured') : null}
        </Slot>
      )}

      {/* MANIFESTO - Fixed */}
      <Slot id="manifesto" type="fixed" minHeight={80}>
        {manifesto}
      </Slot>

      {/* STAR ARTICLE - Required with fallback */}
      <Slot
        id="star"
        type="required"
        minHeight={200}
        fallback={!star ? <PortalPromo /> : null}
      >
        {star}
      </Slot>

      {/* AUTO-FILLER: Post Star */}
      {showFillers && (
        <Slot id="filler-post-star" type="auto-fill" minHeight={60}>
          {getFillerContent('filler-post-star')}
        </Slot>
      )}

      {/* SECONDARY GRID */}
      <Slot id="secondary" type="grid" minHeight={250}>
        {secondary}
      </Slot>

      {/* AUTO-FILLER: Mid page */}
      {showFillers && !slotContent.market && (
        <Slot id="filler-mid" type="auto-fill" minHeight={80}>
          {getFillerContent('filler-mid')}
        </Slot>
      )}

      {/* MARKET INTELLIGENCE */}
      <Slot id="market" type="dynamic" minHeight={200}>
        {market}
      </Slot>

      {/* SECTIONS */}
      <Slot id="sections" type="dynamic" minHeight={400}>
        {sections}
      </Slot>

      {/* AUTO-FILLER: Pre Portals */}
      {showFillers && (
        <Slot id="filler-pre-portals" type="auto-fill" minHeight={60}>
          {getFillerContent('filler-pre-portals')}
        </Slot>
      )}

      {/* PORTAL SHOWCASE */}
      <Slot id="portals" type="fixed" minHeight={150}>
        {portals}
      </Slot>

      {/* FOOTER */}
      <Slot id="footer" type="fixed" minHeight={100}>
        {footer}
      </Slot>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    gap: 0 // No gaps - components fill everything
  }
};

// Export helpers
export { Slot, getFillerContent, hasContent };
