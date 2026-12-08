/** Geometria da marca (as duas asas + o "V" central), desenhada em SVG para uso decorativo. */
const ChevronMark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 400 420" className={className} fill="none" aria-hidden="true">
    <path d="M0 0H190L150 160C120 90 60 40 0 0Z" fill="currentColor" opacity="0.9" />
    <path d="M400 0H210L250 160C280 90 340 40 400 0Z" fill="currentColor" opacity="0.9" />
    <path d="M0 200H400V250H0Z" stroke="currentColor" strokeWidth="2" />
    <path d="M0 290H400V340H0Z" stroke="currentColor" strokeWidth="2" />
    <path d="M30 200L200 420L370 200Z" fill="currentColor" opacity="0.5" />
    <rect x="190" y="0" width="20" height="400" fill="hsl(var(--primary))" />
  </svg>
);
export default ChevronMark;
