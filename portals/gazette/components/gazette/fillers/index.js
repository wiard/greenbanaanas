export { default as QuoteBlock } from './QuoteBlock';
export { default as StatsBar } from './StatsBar';
export { default as PortalPromo } from './PortalPromo';
export { default as HowItWorks } from './HowItWorks';
export { default as BlobVsArb } from './BlobVsArb';
export { default as DramaticQuote } from './DramaticQuote';

// Filler selector based on type
export function getFiller(type) {
  switch (type) {
    case 'QuoteBlock':
      return require('./QuoteBlock').default;
    case 'StatsBar':
      return require('./StatsBar').default;
    case 'PortalPromo':
      return require('./PortalPromo').default;
    case 'HowItWorks':
      return require('./HowItWorks').default;
    case 'BlobVsArb':
      return require('./BlobVsArb').default;
    case 'DramaticQuote':
      return require('./DramaticQuote').default;
    default:
      return require('./QuoteBlock').default;
  }
}
