import { useEffect, useRef } from 'react';

/**
 * Twitter Timeline Embed Component
 * Uses official Twitter widget - no API key needed
 */
export default function TwitterFeed({ handle = "greenbanaanas", height = 400, theme = "light" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    // Load Twitter widget script
    const script = document.createElement('script');
    script.src = 'https://platform.twitter.com/widgets.js';
    script.async = true;
    script.charset = 'utf-8';

    script.onload = () => {
      // Re-render widgets when script loads
      if (window.twttr && window.twttr.widgets) {
        window.twttr.widgets.load(containerRef.current);
      }
    };

    document.body.appendChild(script);

    return () => {
      // Cleanup
      const existingScript = document.querySelector('script[src="https://platform.twitter.com/widgets.js"]');
      if (existingScript && existingScript.parentNode) {
        // Don't remove - other components might need it
      }
    };
  }, []);

  useEffect(() => {
    // Re-render when handle changes
    if (window.twttr && window.twttr.widgets) {
      window.twttr.widgets.load(containerRef.current);
    }
  }, [handle, theme]);

  return (
    <div ref={containerRef} style={styles.container}>
      <a
        className="twitter-timeline"
        data-height={height}
        data-theme={theme}
        data-chrome="noheader nofooter noborders transparent"
        href={`https://twitter.com/${handle}`}
      >
        <span style={styles.loading}>Loading @{handle}...</span>
      </a>
    </div>
  );
}

const styles = {
  container: {
    width: '100%',
    overflow: 'hidden'
  },
  loading: {
    display: 'block',
    padding: '1rem',
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic'
  }
};
