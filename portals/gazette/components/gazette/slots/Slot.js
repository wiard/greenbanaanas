import { useRef, useEffect, useState } from 'react';
import { QuoteBlock, StatsBar, PortalPromo } from '../fillers';
import { selectFillerForSpace } from '../../../hooks/useGazetteFiller';

/**
 * Smart Slot component that auto-fills empty spaces
 * REGEL: Er mag nooit een leeg vlak zijn > 50px
 */
export default function Slot({
  id,
  type = 'auto',
  children,
  fallback = null,
  minHeight = 50,
  className = ''
}) {
  const slotRef = useRef(null);
  const [showFiller, setShowFiller] = useState(false);
  const [fillerType, setFillerType] = useState(null);

  useEffect(() => {
    // Check if slot is empty or too small
    const checkSlot = () => {
      if (!children && !fallback) {
        setShowFiller(true);
        setFillerType(selectFillerForSpace(minHeight));
        return;
      }

      if (slotRef.current) {
        const rect = slotRef.current.getBoundingClientRect();
        const isEmpty = rect.height < 50;

        if (isEmpty && !children) {
          setShowFiller(true);
          setFillerType(selectFillerForSpace(minHeight));
        } else {
          setShowFiller(false);
        }
      }
    };

    // Initial check
    checkSlot();

    // Observe for changes
    const observer = new ResizeObserver(checkSlot);
    if (slotRef.current) {
      observer.observe(slotRef.current);
    }

    return () => observer.disconnect();
  }, [children, fallback, minHeight]);

  // Render appropriate filler
  const renderFiller = () => {
    if (fallback) return fallback;

    switch (fillerType) {
      case 'QuoteBlock':
        return <QuoteBlock />;
      case 'StatsBar':
        return <StatsBar />;
      case 'PortalPromo':
        return <PortalPromo />;
      default:
        return <QuoteBlock />;
    }
  };

  // If slot has content, render it
  if (children) {
    return (
      <div
        ref={slotRef}
        className={`gz-slot gz-slot--${type} ${className}`}
        data-slot-id={id}
        data-slot-type={type}
        style={{
          minHeight: `${minHeight}px`,
          ...styles.slot
        }}
      >
        {children}
      </div>
    );
  }

  // If empty, show filler
  return (
    <div
      ref={slotRef}
      className={`gz-slot gz-slot--${type} gz-slot--filled ${className}`}
      data-slot-id={id}
      data-slot-type={type}
      data-filler={fillerType}
      style={{
        minHeight: `${minHeight}px`,
        ...styles.slot
      }}
    >
      {showFiller ? renderFiller() : null}
    </div>
  );
}

const styles = {
  slot: {
    position: 'relative',
    width: '100%'
  }
};
