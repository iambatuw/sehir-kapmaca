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
const colors = ["#ff5158", "#429bff", "#37ce89", "#af76ff"];
function pawn(i) {
  return svg(
    `<path fill="${colors[i]}" d="M10 49q0-4 6-7l9-16a14 14 0 1 1 14 0l9 16q6 3 6 7v4c-2 10-42 10-44 0Z"/><path fill="#151442" opacity=".22" stroke="none" d="M39 6q9 16-9 21l8 16-26 7q18 14 41 2l-1-6-5-4-9-16q14-10 1-20"/><path d="M11 48q19 10 42 0"/><path stroke="#fff" stroke-width="4" d="M25 14q1-5 6-5M21 43l6-11"/>`,
  );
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
