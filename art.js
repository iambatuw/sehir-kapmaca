const ink = "#182644";
function svg(body, size = 64) {
  return `<svg aria-hidden="true" viewBox="0 0 ${size} ${size}" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</svg>`;
}
const icons = {
  logo: svg(
    '<path fill="#46bcff" d="M5 57V22l21-9v44"/><path fill="#ffce37" d="M24 57V6h20v51"/><path d="M12 28h5m-5 9h5m15-22h4m-4 8h4"/><path fill="#fff" d="M26 55V39l15-12 15 12v16"/><path fill="#ff5858" d="M20 38l21-18 21 18-5 5-16-13-16 13Z"/><path fill="#795fe6" d="M37 56V45h8v11"/><path d="M2 57h59" stroke-width="5"/>',
  ),
  chance: svg(
    '<g transform="rotate(12 32 32)"><rect x="16" y="6" width="35" height="51" rx="6" fill="#9056ea"/></g><g transform="rotate(-12 32 32)"><rect x="10" y="6" width="35" height="51" rx="6" fill="#bd88ff"/><path d="M20 24c0-11 17-11 16 0 0 6-8 5-8 12m0 8v1" stroke-width="6" stroke="white"/></g>',
  ),
  start: svg(
    '<path fill="#40db8d" d="M5 40V24h28V9l26 23-26 23V40Z"/><path stroke="#fff" d="M12 29h25v-6"/>',
  ),
  tax: svg(
    '<path fill="#fff" d="M13 5l6 5 6-5 7 5 7-5 6 5 6-5v54l-6-5-6 5-7-5-7 5-6-5-6 5Z"/><path stroke="#ed4354" stroke-width="5" d="M24 42l16-20"/><g fill="#ed4354" stroke="none"><circle cx="24" cy="24" r="4"/><circle cx="40" cy="40" r="4"/></g>',
  ),
  gift: svg(
    '<path fill="#ff545c" d="M31 22C-9 20 23-13 31 22 40-13 72 20 31 22"/><rect fill="#ff6364" x="10" y="26" width="44" height="30" rx="4"/><rect x="5" y="19" width="54" height="13" rx="3" fill="#ff936a"/><path fill="#ffdb36" d="M26 19h12v37H26Z"/>',
  ),
  jail: svg(
    '<rect x="6" y="7" width="52" height="50" rx="5" fill="#77869a"/><path d="M17 8v48M32 8v48M47 8v48" stroke-width="5"/><rect x="22" y="25" width="20" height="18" rx="3" fill="#ffca32"/><path d="M32 32v4"/>',
  ),
  park: svg(
    '<path fill="#48cf84" d="M3 54q28-15 58 0Z"/><path fill="#bf774d" d="M27 51V27h10v24Z"/><path fill="#69dd66" d="M20 41C0 41 4 20 14 20 13-2 49-2 49 20 63 19 64 46 42 41Z"/><path stroke="#f7ffac" d="M21 18q0-5 7-7"/>',
  ),
  hammer: svg(
    '<path fill="#ffb64d" d="M6 51l32-32 8 8-32 32Q4 60 6 51Z"/><path fill="#8db3d5" d="M15 13L26 3l35 34-11 11Z"/><path d="M21 19l11-10m12 33 11-11"/>',
  ),
};
const lines = {
  rules:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.1",
  sound: "M3 9v6h4l5 4V5L7 9ZM16 9q3 3 0 6m3-9q6 6 0 12",
  mute: "M3 9v6h4l5 4V5L7 9ZM16 10l5 5m0-5-5 5",
  settings:
    "M2 7h4m6 0h10M2 17h10m6 0h4M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m6 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  trade: "M3 7h17l-4-4m5 14H4l4 4",
  build: "M3 11l9-8 9 8m-16-1v11h5v-7h4v7h5V10",
  break: "M3 19 14 8l3 3L6 22ZM9 5l4-4 10 10-4 4Z",
  news: "M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 8h6m-6 4h5",
  roster:
    "M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 21q0-6 8-6t8 6M17 5q6 3 0 6m2 4q3 1 3 5",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
};
function line(k) {
  return svg(
    `<path stroke="currentColor" stroke-width="2.2" d="${lines[k]}"/>`,
    24,
  );
}
const colors = [
  "#ff5158",
  "#429bff",
  "#37ce89",
  "#af76ff",
  "#ffbd32",
  "#fa83bc",
];
const aliases = [
  "Kızıl Tilki",
  "Mavi Kedi",
  "Yeşil Kurbağa",
  "Mor Baykuş",
  "Bal Arısı",
  "Pembe Tavşan",
];
function pawn(i) {
  const eyes =
    '<g fill="#101e34" stroke="none"><ellipse cx="22" cy="32" rx="3" ry="4"/><ellipse cx="42" cy="32" rx="3" ry="4"/></g>';
  const body = [
    `<path fill="#ff6051" d="M8 27 6 5q12 2 19 11a27 27 0 0 1 14 0Q46 7 58 5l-2 22 5 13-23 17q-6 4-12 0L3 40Z"/><path fill="#ffead3" stroke="none" d="M6 39q16-7 26 6 10-13 26-6L36 55q-4 4-8 0Z"/><path fill="#182644" d="M28 45h8l-4 4Z"/>${eyes}`,
    `<path fill="#55b4ff" d="M6 28 7 6l16 10q9-3 18 0L57 6l1 22q10 29-26 30Q-4 57 6 28Z"/><path d="M32 16v6m-9-5 2 5m16-5-2 5M2 37l12 2M2 45l12-2m48-6-12 2m12 6-12-2"/><ellipse cx="32" cy="43" rx="13" ry="9" stroke="none" fill="#ecfaff"/><path d="M25 43q4 4 7-1 3 5 7 1m-9-4h4l-2 3Z"/>${eyes}`,
    '<path fill="#52d698" d="M6 29Q0 7 18 7q9 0 13 9h2q4-9 13-9 18 0 12 22 12 28-26 29Q-6 57 6 29Z"/><g fill="white" stroke-width="2"><circle cx="18" cy="22" r="10"/><circle cx="46" cy="22" r="10"/></g><g fill="#142746"><circle cx="19" cy="23" r="3"/><circle cx="45" cy="23" r="3"/></g><path fill="#ff8799" d="M18 38q14 4 28 0-14 23-28 0Z"/>',
    '<path fill="#b48afa" d="M9 23 5 5l19 8q8-3 16 0L59 5l-4 18q12 35-23 36Q-3 58 9 23Z"/><g fill="#fff2ce" stroke-width="2"><circle cx="20" cy="31" r="13"/><circle cx="44" cy="31" r="13"/></g><path fill="#ffc435" d="M26 40l6-5 6 5-6 9Z"/>' +
      eyes,
    '<g fill="#eafffa"><ellipse cx="14" cy="20" rx="11" ry="15"/><ellipse cx="50" cy="20" rx="11" ry="15"/></g><path fill="#ffc431" d="M6 36a26 23 0 1 1 52 0 26 23 0 1 1-52 0Z"/><path d="M23 14 18 6m23 8 5-8M11 47q21 8 42 0" stroke-width="5"/><path d="M28 38q4 5 8 0"/>' +
      eyes,
    '<path fill="#ff97c6" d="M15 25Q3 0 18 3q8 1 10 18h8Q39 2 47 3q12 1 2 22 12 8 8 21Q52 60 32 60T7 46q-4-13 8-21Z"/><path d="m18 11 3 8m25-8-3 8" stroke="#fff" stroke-width="4"/><ellipse cx="32" cy="46" rx="13" ry="10" fill="white" stroke="none"/><path d="m29 42 3 3 3-3m-9 5q3 4 6-2 3 6 6 2"/>' +
      eyes,
  ][i];
  return svg(body);
}
function die(n) {
  return svg(
    `<rect x="3" y="5" width="58" height="58" rx="12" fill="#99add2"/><rect x="3" y="1.5" width="58" height="56" rx="12" fill="white"/>` +
      [...["", "4", "08", "048", "0268", "02468", "023568"][n]]
        .map(
          (p) =>
            `<circle cx="${16 + (p % 3) * 16}" cy="${14 + Math.floor(p / 3) * 16}" r="4" fill="${ink}"/>`,
        )
        .join(""),
  );
}
