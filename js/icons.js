// Small original vector pictograms.
const S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const icons = {
  volume: `<path d="M3 9v6h4l5 4V5L7 9H3Z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12" ${S}/>`,
  mute: `<path d="M3 9v6h4l5 4V5L7 9H3Z" fill="currentColor"/><path d="m16 9 5 6m0-6-5 6" ${S}/>`,
  mic: `<rect x="9" y="3" width="6" height="11" rx="3" ${S}/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" ${S}/>`,
  send: `<path d="M4 12 20 4l-5 16-3-7-8-1Z" ${S}/>`,
  close: `<path d="M6 6l12 12M18 6 6 18" ${S}/>`,
  refresh: `<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5" ${S}/>`,
  play: `<path d="M7 4v16l13-8Z" fill="currentColor"/>`,
  stop: `<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>`,
  sparkle: `<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" ${S}/>`,
  download: `<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" ${S}/>`,
  jump: `<path d="M7 17 17 7M9 7h8v8" ${S}/>`,
  github: '<path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.1-1.45-1.1-1.45-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.9-1.29 2.74-1.02 2.74-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85V21c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>',
  linkedin: '<rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor"/><path d="M6 10h3v9H6zm1.5-5a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2zM11 10h3v1.2c.7-1.1 1.7-1.5 2.8-1.5 2.3 0 3.2 1.5 3.2 3.7V19h-3v-5c0-1-.4-1.6-1.4-1.6S14 13 14 14v5h-3z" fill="#0a0e1c"/>',
  mail: `<rect x="3" y="5" width="18" height="14" rx="3" ${S}/><path d="m4 8 8 6 8-6" ${S}/>`,
};
export function setIcon(el, name) {
  if (!el || !icons[name]) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = icons[name];
  el.replaceChildren(svg);
}
export function renderIcons(root = document) { root.querySelectorAll("[data-icon]").forEach(e => setIcon(e, e.dataset.icon)); }
