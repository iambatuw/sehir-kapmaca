// A cut-paper shoreline. The drawing uses the board's own type and colours.
function nightView() {
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const shore = repeat(30, (i) => {
    const h = 25 + ((i * 23) % 61);
    return `<g transform="translate(${i * 34 - 8} ${380 - h})"><path fill="${["#214668", "#263468", "#224362", "#594775"][i % 4]}" d="M0 0h37v${h}H0Z"/><path fill="#192a50" d="M-3 0 18 -13 40 0Z"/>${repeat(Math.floor(h / 16), (j) => `<path stroke="${(j + i) % 3 ? "#ffa46b" : "#f9dd8c"}" stroke-width="7" stroke-dasharray="5 6" d="M5 ${10 + 15 * j}h28"/>`)}</g>`;
  });
  const beacon = `<g stroke="#102446" stroke-width="5">
 <path fill="#f9d4ae" d="M801 407 825 228H881L908 407Z"/>
 <path fill="#df6152" d="M813 317 820 267H887L895 317ZM802 395 808 355H900L907 395Z"/>
 <path fill="#263050" d="M814 216H891V232H814ZM819 181L853 154 888 181Z"/>
 <path fill="#ffdb72" d="M828 181H879V215H828Z"/><path d="M853 181V215M853 154V139"/>
 <path fill="#172443" d="M838 405V370Q853 344 868 370V405"/>
 <path d="M853 249v9m0 30v9m0 34v9" stroke-width="9"/>
 </g><path class="beam" fill="url(#beam)" d="M840 196 290 142V258L840 201Z"/>`;
  const tower = `<path fill="#c67e68" d="M783 390V212H883V390Z"/><path fill="#22335d" d="M760 224 833 68 907 224Z"/><path stroke="#ffc85e" stroke-width="5" d="M833 68V39"/><path fill="#263355" d="M769 220H897V267H769Z"/><path stroke="#ffcd77" stroke-dasharray="10 9" stroke-width="24" d="M781 243H893M797 296H877M797 339H877"/>`;
  return `<svg viewBox="0 0 1000 660" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <linearGradient id="horizon" x2="0" y2="1"><stop stop-color="#091c46"/><stop offset=".45" stop-color="#283d7e"/><stop offset=".79" stop-color="#a25383"/><stop offset="1" stop-color="#ff9965"/></linearGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="#2585a4"/><stop offset=".54" stop-color="#10527a"/><stop offset="1" stop-color="#0d2146"/></linearGradient>
 <linearGradient id="beam"><stop stop-color="#ffde87" stop-opacity="0"/><stop offset="1" stop-color="#fff5ac" stop-opacity=".68"/></linearGradient>
 </defs>
 <path fill="url(#horizon)" d="M0 0H1000V391H0Z"/>
 ${repeat(87, (i) => `<circle cx="${(i * 97) % 1000}" cy="${(i * 31 + i * i) % 254}" r="${(i % 3) + 0.6}" fill="#ffeed3" opacity="${i % 2 ? 0.45 : 0.75}"/>`)}
 <path fill="#ffecae" d="M150 52a62 62 0 1 0 57 88A65 65 0 0 1 150 52"/>
 <path fill="#ffe9a7" d="M192 81l4 13 13 4-13 4-4 13-4-13-13-4 13-4Z"/>
 <g text-anchor="middle" font-family="N,sans-serif" font-weight="1000" transform="rotate(-5 500 160)">
 <text x="493" y="178" font-size="110" fill="#101e43" stroke="#101e43" stroke-width="10">${local ? "Tekirdağ" : "İstanbul"}</text>
 <text x="493" y="170" font-size="110" fill="#ffe7af">${local ? "Tekirdağ" : "İstanbul"}</text></g>
 <path fill="#494377" d="M0 199Q150 237 226 287L349 261 555 327Q780 229 1000 243V386H0Z"/>
 <path fill="#1e3760" d="M0 243 253 314 389 296 600 370 1000 245V380H0Z"/>
 ${shore}
 <path fill="url(#water)" d="M0 380H1000V660H0Z"/>
 ${repeat(140, (i) => `<path stroke="${["#73cbc8", "#297ca3", "#86babe", "#ffad6d"][i % 4]}" opacity=".58" stroke-linecap="round" stroke-width="${2 + (i % 4)}" d="M${(i * 271) % 1000} ${386 + ((i * i) % 253)}h${9 + (i % 35)}"/>`)}
 ${local ? beacon : tower}
 <path fill="#102746" d="M1000 378 914 391 811 389 721 418 1000 432Z"/>
 ${repeat(12, (i) => `<path stroke="#ffc271" opacity="${0.9 - i * 0.055}" stroke-width="6" d="M${837 - i * 2 + (i % 4) * 7} ${431 + i * 9}h${24 + i * 3}"/>`)}
 <g class="sail" stroke="#101e42" stroke-width="4"><path fill="#ffe9bc" d="M490 313V457H389Z"/><path fill="#ff9274" d="M501 341V457H576Z"/><path fill="#e46453" d="M378 466H588L559 493H406Z"/><path d="M495 299V468"/></g>
 <path fill="#102442" d="M0 315Q119 392 221 475L423 558 488 660H0Z"/>
 ${repeat(8, (i) => `<path fill="#0c293e" d="M${i * 33} ${405 + i * 15}q-28-67 0-${200 - i * 13} 28 ${130 - i * 9} 0 ${200 - i * 13}"/>`)}
 ${local ? repeat(4, (i) => `<g transform="translate(${[39, 136, 233, 90][i]} ${[497, 432, 535, 575][i]}) scale(${[0.85, 0.73, 0.56, 0.77][i]})">${repeat(12, (j) => `<ellipse cy="-45" ry="30" rx="14" transform="rotate(${j * 30})" fill="${j % 2 ? "#ee853c" : "#fcbb46"}"/>`)}<circle r="34" fill="#542e46"/><circle r="22" stroke="#a65a3e" stroke-width="9" stroke-dasharray="5 6" fill="none"/></g>`) : ""}
 </svg>`;
}
function setupTheme() {
  const b = $("#theme");
  let dark = pref("appearance")
    ? pref("appearance") === "dark"
    : matchMedia("(prefers-color-scheme:dark)").matches;
  function paint() {
    document.body.classList.toggle("dark", dark);
    if (dark && !$("#night").firstChild) $("#night").innerHTML = nightView();
    b.innerHTML = dark
      ? svg(
          '<circle fill="#ffca53" cx="32" cy="32" r="14"/><path stroke="#ffce59" stroke-width="5" d="M32 3v7m0 44v7M3 32h7m44 0h7M11 11l5 5m32 32 5 5m0-42-5 5M16 48l-5 5"/>',
        )
      : svg(
          '<path fill="#596aca" d="M39 5a27 27 0 1 0 20 36A28 28 0 0 1 39 5Z"/><path fill="#ffce59" d="M49 7l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>',
        );
    b.title = dark ? "Aydınlık tema" : "Karanlık tema";
    b.setAttribute("aria-label", b.title);
  }
  b.onclick = () => {
    dark = !dark;
    savePref("appearance", dark ? "dark" : "light");
    paint();
    motion($("#scene"), [{ opacity: 0.6 }, { opacity: 1 }]);
  };
  paint();
}
