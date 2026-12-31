import React, { useState } from 'react';
import { BookOpen, Clock, Layers, Maximize2, Minimize2, FileDown, ExternalLink } from 'lucide-react';

/** Set this to the live Amazon book URL once published */
const AMAZON_BOOK_URL: string | null = null;

interface LookbookMonographProps {
  /** When true, fills the full viewport below the header (used by the dedicated BOOK nav tab) */
  fullViewport?: boolean;
}

export const LookbookMonograph: React.FC<LookbookMonographProps> = ({ fullViewport = false }) => {
  const [expanded, setExpanded] = useState(false);

  if (fullViewport) {
    return (
      <main
        style={{
          paddingTop: '68px',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          background: '#ffffff',
        }}
        aria-label="sōl — IN THE ABSENCE OF 37-Page Lookbook Reader"
      >
        {/* Slim Architectural Sub-Bar with Amazon Coming Soon & PDF Download */}
        <div
          style={{
            padding: '10px clamp(20px, 4vw, 48px)',
            borderBottom: '1px solid var(--hairline)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            background: 'var(--bg-gallery)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <span className="sol-eyebrow" style={{ color: 'var(--ink-primary)' }}>
              sōl — IN THE ABSENCE OF · LOOKBOOK 01
            </span>
            <span style={{ color: 'var(--hairline-strong)' }}>|</span>
            <span className="sol-eyebrow">50-PAGE · 102-WORK EDITION · CUBAN-CHAIN ENDPAPERS</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <a
              href="./monograph/dist/sol-in-the-absence-of-lookbook.pdf"
              target="_blank"
              rel="noreferrer"
              className="sol-btn-outline"
              style={{ width: 'auto', padding: '7px 12px', fontSize: '10px' }}
            >
              <FileDown size={12} />
              PRINT PDF (16:9)
            </a>
            {AMAZON_BOOK_URL ? (
              <a
                href={AMAZON_BOOK_URL}
                target="_blank"
                rel="noreferrer"
                className="sol-btn-primary"
                style={{ width: 'auto', padding: '8px 14px', fontSize: '10px' }}
              >
                BUY HARDCOVER ON AMAZON
                <ExternalLink size={12} />
              </a>
            ) : (
              <button
                id="monograph-coming-soon-btn"
                disabled
                className="sol-btn-outline"
                style={{
                  width: 'auto',
                  padding: '7px 14px',
                  fontSize: '10px',
                  opacity: 0.72,
                  cursor: 'not-allowed',
                  borderStyle: 'dashed',
                }}
              >
                <Clock size={12} />
                HARDCOVER ON AMAZON — COMING SOON
              </button>
            )}
          </div>
        </div>

        {/* Live 37-Page Digital Lookbook Reader */}
        <iframe
          id="sol-lookbook-iframe"
          src="./monograph/index.html"
          title="sōl — IN THE ABSENCE OF | 37-Page Digital Lookbook"
          style={{
            flex: 1,
            width: '100%',
            border: 'none',
            background: '#ffffff',
          }}
        />
      </main>
    );
  }

  return (
    <section
      className="sol-monograph-section"
      id="lookbook-monograph"
      aria-label="sōl — IN THE ABSENCE OF Lookbook Monograph"
    >
      <div className="sol-section-header">
        <div>
          <span className="sol-eyebrow">LOOKBOOK 01 · 50-PAGE · 102-WORK EDITION</span>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(32px, 4vw, 48px)',
              fontWeight: 300,
              marginTop: '8px',
            }}
          >
            sōl — IN THE ABSENCE OF
          </h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          <a
            href="./monograph/dist/sol-in-the-absence-of-lookbook.pdf"
            target="_blank"
            rel="noreferrer"
            className="sol-btn-outline"
            style={{ width: 'auto', padding: '9px 14px', fontSize: '10px' }}
          >
            <FileDown size={12} />
            VIEW PRINT PDF
          </a>
          <button
            id="monograph-expand-btn"
            onClick={() => setExpanded((e) => !e)}
            className="sol-btn-primary"
            style={{ width: 'auto', padding: '10px 16px', fontSize: '10px' }}
          >
            {expanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            {expanded ? 'EXIT FULLSCREEN' : 'FULLSCREEN READER'}
          </button>
        </div>
      </div>

      {/* Live Embedded 37-Page Digital Reader */}
      <div
        style={{
          marginTop: '28px',
          border: '1px solid var(--ink-primary)',
          background: '#ffffff',
          boxShadow: '0 28px 64px rgba(0, 0, 0, 0.08)',
          position: expanded ? 'fixed' : 'relative',
          inset: expanded ? '68px 0 0 0' : undefined,
          zIndex: expanded ? 55 : 1,
          height: expanded ? 'calc(100vh - 68px)' : 'min(78vh, 720px)',
        }}
      >
        {expanded && (
          <button
            onClick={() => setExpanded(false)}
            className="sol-btn-primary"
            style={{
              position: 'absolute',
              top: 12,
              right: 16,
              zIndex: 10,
              width: 'auto',
              padding: '8px 14px',
              fontSize: '10px',
            }}
          >
            <Minimize2 size={12} />
            CLOSE FULLSCREEN
          </button>
        )}
        <iframe
          id="sol-lookbook-embedded-iframe"
          src="./monograph/index.html"
          title="sōl — IN THE ABSENCE OF | Interactive 37-Page Lookbook"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block',
            background: '#ffffff',
          }}
        />
      </div>

      {/* Print Specs & Amazon Coming Soon Strip */}
      <div
        style={{
          marginTop: '24px',
          background: 'var(--bg-pure)',
          border: '1px solid var(--hairline)',
          padding: '22px 26px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', fontSize: '12px', color: 'var(--ink-secondary)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen size={14} />
            50-page, 102-work palindromic edition with Cuban-chain endpapers
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={14} />
            11 × 6.1875 in landscape coffee-table hardcover (16:9)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={14} />
            Single · Spread · Scroll · Index · Print PDF
          </span>
        </div>

        <div>
          {AMAZON_BOOK_URL ? (
            <a
              href={AMAZON_BOOK_URL}
              target="_blank"
              rel="noreferrer"
              className="sol-btn-primary"
              style={{ width: 'auto', padding: '12px 22px' }}
            >
              PURCHASE HARDCOVER ON AMAZON
              <ExternalLink size={14} />
            </a>
          ) : (
            <button
              id="monograph-coming-soon-btn"
              disabled
              className="sol-btn-outline"
              style={{
                width: 'auto',
                padding: '12px 22px',
                opacity: 0.72,
                cursor: 'not-allowed',
                borderStyle: 'dashed',
              }}
            >
              <Clock size={13} />
              AVAILABLE ON AMAZON — COMING SOON
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
