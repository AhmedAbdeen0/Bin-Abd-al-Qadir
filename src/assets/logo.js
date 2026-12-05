// Official Ben Abdelqader Coffee Crest (Vector SVG Data URI)
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <defs>
    <radialGradient id="bg" cx="50%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#381b12"/>
      <stop offset="100%" stop-color="#170906"/>
    </radialGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f3c57b"/>
      <stop offset="50%" stop-color="#d48836"/>
      <stop offset="100%" stop-color="#a85e19"/>
    </linearGradient>
  </defs>
  <circle cx="64" cy="64" r="61" fill="url(#bg)" stroke="url(#gold)" stroke-width="3.5"/>
  <circle cx="64" cy="64" r="54" fill="none" stroke="url(#gold)" stroke-opacity="0.4" stroke-width="1.2"/>
  <path d="M24 64a40 40 0 0 1 80 0" fill="none" stroke="url(#gold)" stroke-opacity="0.22" stroke-width="1"/>
  <g transform="translate(64 64)">
    <path d="M-4 -30 C16 -30, 26 -14, 24 4 C22 22, 8 32, -8 30 C-22 28, -28 12, -26 -6 C-24 -22, -16 -30, -4 -30 Z" fill="url(#gold)"/>
    <path d="M-2 -27 C5 -12, -8 6, 1 27" fill="none" stroke="#170906" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M-19 -28 L0 -36 L19 -28" fill="none" stroke="url(#gold)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="0" cy="-40" r="2.6" fill="url(#gold)"/>
  </g>
</svg>`;

export const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(LOGO_SVG)}`;
