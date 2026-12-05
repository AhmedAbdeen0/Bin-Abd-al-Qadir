// Official Ben Abdelqader Coffee Logo (Crisp Vector SVG Data URI)
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <defs>
    <radialGradient id="bg" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#3a1b13"/>
      <stop offset="100%" stop-color="#1b0b07"/>
    </radialGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f5b963"/>
      <stop offset="50%" stop-color="#db8b3a"/>
      <stop offset="100%" stop-color="#b86b21"/>
    </linearGradient>
  </defs>
  <circle cx="64" cy="64" r="61" fill="url(#bg)" stroke="url(#gold)" stroke-width="4"/>
  <circle cx="64" cy="64" r="53" fill="none" stroke="url(#gold)" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="4 3"/>
  <path d="M52 24c-3 5 3 8 0 13M64 21c-3 6 4 9 0 15M76 24c-3 5 3 8 0 13" fill="none" stroke="url(#gold)" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M36 46h46v22c0 15-10 25-23 25S36 83 36 68V46z" fill="url(#gold)"/>
  <path d="M82 51h7c7 0 12 4.5 12 10.5S96 72 89 72h-7" fill="none" stroke="url(#gold)" stroke-width="5" stroke-linecap="round"/>
  <path d="M31 96h58" stroke="url(#gold)" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="59" cy="67" rx="8" ry="12" transform="rotate(-18 59 67)" fill="#22100b"/>
  <path d="M57 56c3 6-1 14 2 22" fill="none" stroke="url(#gold)" stroke-width="2" stroke-linecap="round"/>
</svg>`;

export const LOGO = `data:image/svg+xml;utf8,${encodeURIComponent(LOGO_SVG)}`;
