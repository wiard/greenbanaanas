import { useState, useEffect, useCallback } from 'react';
import { FILLER_CONFIG, getRandomQuote, getRandomStats, getRandomPromo } from '../data/gazette-fallbacks';

/**
 * Hook to manage auto-filling empty spaces in the Gazette
 * Ensures there are never gaps > 50px between content
 */
export function useGazetteFiller(availableContent = {}) {
  const [fillers, setFillers] = useState([]);

  // Determine which fillers to use based on available content
  const calculateFillers = useCallback(() => {
    const contentGaps = [];

    // Check each content slot
    const slots = [
      { id: 'afterFeatured', hasContent: !!availableContent.featured },
      { id: 'afterManifesto', hasContent: !!availableContent.manifesto },
      { id: 'afterStar', hasContent: !!availableContent.starArticle },
      { id: 'afterSecondary', hasContent: availableContent.secondaryCount >= 3 },
      { id: 'afterSections', hasContent: availableContent.sectionsCount >= 3 }
    ];

    // For slots without content, add fillers
    slots.forEach(slot => {
      if (!slot.hasContent) {
        contentGaps.push(slot.id);
      }
    });

    // Always add some variety fillers between sections
    const selectedFillers = [];

    // Always have at least a quote or stats bar
    if (contentGaps.length > 0 || Math.random() > 0.3) {
      selectedFillers.push({
        type: 'QuoteBlock',
        position: contentGaps[0] || 'afterStar',
        content: getRandomQuote()
      });
    }

    // Add stats bar if we have gaps
    if (contentGaps.length > 1 || Math.random() > 0.5) {
      selectedFillers.push({
        type: 'StatsBar',
        position: contentGaps[1] || 'afterManifesto',
        content: getRandomStats(4)
      });
    }

    // Add portal promo if significant gaps
    if (contentGaps.length > 2) {
      selectedFillers.push({
        type: 'PortalPromo',
        position: contentGaps[2],
        content: getRandomPromo()
      });
    }

    return selectedFillers;
  }, [availableContent]);

  useEffect(() => {
    setFillers(calculateFillers());
  }, [calculateFillers]);

  return { fillers };
}

/**
 * Determines what filler to show based on available space
 */
export function selectFillerForSpace(availableHeight) {
  const suitable = Object.entries(FILLER_CONFIG)
    .filter(([_, config]) =>
      availableHeight >= config.minHeight && availableHeight <= config.maxHeight * 1.5
    )
    .sort((a, b) => a[1].priority - b[1].priority);

  if (suitable.length > 0) {
    return suitable[0][0];
  }

  // Default to smallest filler if space is tight
  if (availableHeight < 100) {
    return 'StatsBar';
  }

  return 'QuoteBlock';
}

/**
 * Hook to check if a slot needs filling
 */
export function useSlotFiller(slotRef, hasContent) {
  const [needsFiller, setNeedsFiller] = useState(false);
  const [fillerType, setFillerType] = useState(null);

  useEffect(() => {
    if (hasContent) {
      setNeedsFiller(false);
      setFillerType(null);
      return;
    }

    // Check if slot is empty and needs filling
    if (slotRef?.current) {
      const height = slotRef.current.getBoundingClientRect().height;
      if (height < 50) {
        setNeedsFiller(true);
        setFillerType(selectFillerForSpace(150)); // Default target height
      }
    } else {
      // No ref means slot is truly empty
      setNeedsFiller(true);
      setFillerType('QuoteBlock');
    }
  }, [hasContent, slotRef]);

  return { needsFiller, fillerType };
}

export default useGazetteFiller;
