export const Icon = {
  Menu: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),

  Spark: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M12 2l1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7L12 2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M19 15l.8 2.7L22 18.5l-2.2.8L19 22l-.8-2.7-2.2-.8 2.2-.8L19 15z" fill="currentColor" />
    </svg>
  ),

  Select: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M5 3l9 18 1.8-7.2L22 10.5 5 3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  ),

  Text: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M4 5h16M12 5v14M8 19h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),

  Image: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M7 16l3.5-4 3 3.2L16 13l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" />
    </svg>
  ),

  Shape: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <rect x="4" y="4" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="16.5" cy="16.5" r="4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),

  Upload: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M12 16V4M7 9l5-5 5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 18v1.5A1.5 1.5 0 006.5 21h11a1.5 1.5 0 001.5-1.5V18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),

  Undo: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M9 7H5v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 11c2.2-4.5 9.8-5.2 13.2-1.6 3.4 3.7 1.1 9.6-4.2 9.6H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),

  Redo: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M15 7h4v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 11c-2.2-4.5-9.8-5.2-13.2-1.6C2.4 13.1 4.7 19 10 19h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),

  ZoomIn: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M15.5 15.5L21 21M10.5 8v5M8 10.5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),

  Save: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M5 4h12l2 2v14H5V4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8 4v6h8V4M8 20v-6h8v6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  ),

  Download: (props) => (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <path d="M12 4v11M7 10l5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 20h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
};