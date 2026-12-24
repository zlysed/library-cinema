/** Cinema ticket with a play arrow cut out of it. */
export const logoSvg = (id: string) => `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff4a5a"/><stop offset=".55" stop-color="#e3122b"/><stop offset="1" stop-color="#a3001d"/>
    </linearGradient>
  </defs>
  <g transform="rotate(-12 32 32)" fill="url(#${id})">
    <path fill-rule="evenodd" d="M7 14H44V50H7A4 4 0 0 1 3 46V39A7 7 0 0 0 3 25V18A4 4 0 0 1 7 14ZM18 22V42L35 32Z"/>
    <path d="M48 14H57A4 4 0 0 1 61 18V25A7 7 0 0 0 61 39V46A4 4 0 0 1 57 50H48Z"/>
  </g>
</svg>`;
