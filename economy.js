const projects = {
  home: {
    name: "Konut",
    cost: 650,
    rent: 400,
    income: 0,
    art: '<path fill="#ffe09c" d="M12 54V29l20-18 20 18v25Z"/><path fill="#ff7358" d="M5 28 32 5l27 23-5 7-22-18-22 18Z"/><path fill="#75dcfb" d="M26 54V37h12v17"/>',
  },
  firm: {
    name: "Şirket",
    cost: 900,
    rent: 200,
    income: 65,
    art: '<path fill="#65d6e5" d="M13 56V14l32-8v50Z"/><path fill="#6995e9" d="M45 56V22h11v34Z"/><path d="M21 22h4m8 0h4M21 32h4m8 0h4M21 42h4m8 0h4M6 56h54"/>',
  },
  factory: {
    name: "Fabrika",
    cost: 1250,
    rent: 150,
    income: 130,
    art: '<path fill="#fa8c5e" d="M42 42V6h10l3 36Z"/><path fill="#ffcb55" d="M5 56V30l18-11v12l16-12v12h20v25Z"/><path d="M13 40h5m8 0h5m8 16V41h11v15"/>',
  },
  mall: {
    name: "AVM",
    cost: 1600,
    rent: 520,
    income: 50,
    art: '<path fill="#7eddd5" d="M9 26h46v30H9Z"/><path fill="#ff7086" d="M12 9h40l8 17q-6 10-14 1-7 9-14 0-7 9-14 0-7 9-14-1Z"/><path fill="#fff1bc" d="M24 56V37h16v19Z"/><path d="M18 26l4-16m10 16V10m14 16-4-16"/>',
  },
  hotel: {
    name: "Otel",
    cost: 2100,
    rent: 850,
    income: 0,
    art: '<path fill="#f9abbe" d="M12 56V15h40v41Z"/><path fill="#fee089" d="M7 15h50V6H7Z"/><path d="M21 23h3m7 0h3m7 0h3M21 32h3m7 0h3m7 0h3"/><path fill="#ffe093" d="M25 56V43h14v13Z"/>',
  },
};
const structures = (i) => s.buildings[i];
// Existing saves use the original per-building values until the next purchase.
const legacyCosts = {
  home: 500,
  firm: 650,
  factory: 900,
  mall: 1050,
  hotel: 1200,
};
function buildingValues(i) {
  return structures(i).map((k, n) => s.investments?.[i]?.[n] ?? legacyCosts[k]);
}
const propertyValue = (i) =>
  tiles[i].price + buildingValues(i).reduce((sum, v) => sum + v, 0);
const summary = (i) =>
  tiles[i].resort
    ? "Tatil bölgesi"
    : structures(i)
        .map((k) => projects[k].name)
        .join(" · ") || "Boş arsa";
const allied = (a, b) =>
  b >= 0 &&
  s.pacts.some((pair) => pair.includes(a) && pair.includes(b) && a !== b);
const partner = (id) =>
  s.pacts.find((pair) => pair.includes(id))?.find((i) => i !== id);
const pactIcon = () =>
  svg(
    '<path stroke="currentColor" stroke-width="6" d="M35 22l4-4a12 12 0 0 1 17 17L45 46a12 12 0 0 1-17-17m1 13-4 4A12 12 0 0 1 8 29l11-11a12 12 0 0 1 17 17"/>',
  );
const happenings = {
  rates: [
    "Faizler yükseldi",
    "Bu tur faiz %9’dan %18’e çıktı. Kredi taksiti 570 ₺.",
    "tax",
  ],
  relief: [
    "Faiz indirimi",
    "Bu tur faiz %5’e düştü. Kredi taksiti 375 ₺.",
    "firm",
  ],
  vacation: [
    "Bayram tatili",
    "Tatil bölgelerinde bu tur kira 150 ₺ yerine 300 ₺.",
    "resort",
  ],
  tax: ["Vergi kesintisi", "Her oyuncunun nakdinden %8 vergi kesildi.", "tax"],
  quake: [
    "Deprem",
    "Her yapı için 100 ₺ onarım masrafı çıktı. Ödeme eldeki nakitle sınırlı.",
    "hammer",
  ],
  crisis: [
    "Ekonomik kriz",
    "Bu tur tüm kiralar yarıya düştü. Fabrikalar üretime ara verdi.",
    "tax",
  ],
  holiday: [
    "Turizm sezonu",
    "Bu tur otellerin kiraya katkısı iki katına çıktı.",
    "hotel",
  ],
  bonus: ["Belediye desteği", "Herkesin hesabına 350 ₺ yatırıldı.", "gift"],
  fair: [
    "Alışveriş festivali",
    "AVM başına 250 ₺ ek kazanç dağıtıldı. Bu tur AVM kiraya iki kat katkı sağlıyor.",
    "mall",
  ],
  export: [
    "İhracat rekoru",
    "Fabrikalar bu tur iki kat üretim geliri kazandı.",
    "factory",
  ],
  grant: [
    "Girişim hibesi",
    "Bu tur her yeni şirket için 150 ₺ hibe var.",
    "firm",
  ],
  rush: ["Hafta sonu yoğunluğu", "Bu tur tüm kiralar %25 arttı.", "park"],
};
function stamp(key) {
  return key === "resort" ? resortIcon : icons[key] || svg(projects[key].art);
}
function income(k) {
  if (k === "factory" && s.event === "crisis") return 0;
  return (
    projects[k].income * (k === "factory" && s.event === "export" ? 2 : 1) +
    (k === "mall" && s.event === "fair" ? 250 : 0)
  );
}
function contribution(k) {
  return (
    projects[k].rent *
    ((k === "hotel" && s.event === "holiday") ||
    (k === "mall" && s.event === "fair")
      ? 2
      : 1)
  );
}
function cost(k, i) {
  const location = (tiles[i].price - 500) / 4;
  const stage = 350 * structures(i).length;
  return (
    projects[k].cost +
    location +
    stage -
    (k === "firm" && s.event === "grant" ? 150 : 0)
  );
}
function beginRound() {
  const choices = Object.keys(happenings).filter(
    (k) =>
      k !== "legacy" &&
      k !== s.event &&
      (s.round > 1 || ["bonus", "rush", "grant", "tax"].includes(k)),
  );
  s.event = choices[random(choices.length)];
  s.statement = [];
  s.players.forEach((p, id) => {
    if (p.out) return;
    const assets = owned(id).flatMap(structures);
    const revenue = assets.reduce((n, k) => n + income(k), 0);
    const levy =
      s.event === "tax"
        ? Math.floor(p.cash * 0.08)
        : s.event === "quake"
          ? Math.min(p.cash, 100 * assets.length)
          : 0;
    const cash = revenue - levy + (s.event === "bonus" ? 350 : 0);
    p.cash += cash;
    s.statement.push({ id, revenue, levy, installment: 0, cash });
    if (cash) log("tur başı hesap hareketi", id, cash, -1, "balance");
  });
  log(
    happenings[s.event][0] + " · " + happenings[s.event][1],
    -1,
    null,
    -1,
    "round",
  );
}
function bulletin() {
  const [title, text, picture] = happenings[s.event];
  show(
    title,
    `<p>${text}</p><table><thead><tr><th>Oyuncu</th><th>Gelir</th><th>Kesinti</th><th>Taksit</th><th>Net</th></tr></thead><tbody>${s.statement.map(({ id, revenue, levy, installment = 0, cash }) => `<tr><td>${dot(id)} ${s.players[id].name}</td><td>${money(revenue + (s.event === "bonus" ? 350 : 0))}</td><td>${money(levy)}</td><td>${money(installment)}</td><td>${money(cash)}</td></tr>`).join("")}</tbody></table>`,
    undefined,
  );
  modal.insertAdjacentHTML("afterbegin", stamp(picture));
  modal.classList.add("report");
}
function motion(element, frames, ms = 500) {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    element.animate(frames, { duration: ms, easing: "ease-out" });
}
let lastEvent;
function showEvent() {
  const [title, text, picture] = happenings[s.event];
  const b = $("#event");
  b.innerHTML =
    stamp(picture) +
    "<span><b>" +
    title +
    "</b><small>" +
    text +
    "</small></span><strong>›</strong>";
  b.onclick = lock(bulletin);
  if (lastEvent !== s.round + s.event) {
    motion(b, [
      { opacity: 0, transform: "translateY(18px)" },
      { opacity: 1, transform: "none" },
    ]);
    if (s.event === "quake")
      motion(
        $("#board"),
        [0, -4, 5, -4, 4, -2, 1, 0].map((x) => ({
          transform: "translateX(" + x + "px)",
        })),
        390,
      );
    if (["bonus", "fair", "export"].includes(s.event))
      motion(
        b.querySelector("svg"),
        [
          { transform: "scale(.25) rotate(-35deg)" },
          { transform: "scale(1.23) rotate(12deg)" },
          { transform: "none" },
        ],
        700,
      );
    lastEvent = s.round + s.event;
  }
}
function build(city) {
  const list = owned(s.id).filter(
    (i) => !tiles[i].resort && !s.liens?.[i] && structures(i).length < 3,
  );
  if (!list.length)
    return info(
      "Yapı kur",
      "İnşaat için ipoteksiz bir mülk ve boş yapı yeri gerekiyor. Her mülke en fazla üç yapı kurabilirsin.",
    );
  show(
    "İnşa et",
    `<label>Mülk<select id="plot">${list.map((i) => `<option value="${i}" ${i === city ? "selected" : ""}>${tiles[i].name} · ${structures(i).length}/3</option>`).join("")}</select></label>
 <div id="tip"></div><p id="existing"></p><div id="catalog"></div><p id="preview"></p>`,
    [
      ["Vazgeç", close],
      ["İnşa et", purchase, true],
    ],
  );
  modal.classList.add("builder");
  let selected;
  const plot = () => +$("#plot").value;
  function refresh() {
    const i = plot();
    if (!selected || cost(selected, i) > me().cash)
      selected = Object.keys(projects).find((k) => cost(k, i) <= me().cash);
    $("#tip").innerHTML = specialty(i);
    $("#existing").textContent =
      structures(i).length + 1 + ". yapı · Nakit " + money(me().cash);
    $("#catalog").innerHTML = Object.entries(projects)
      .map(
        ([k, v]) =>
          `<button data-kind="${k}" aria-pressed="${k === selected}" ${me().cash < cost(k, i) ? "disabled" : ""}>${stamp(k)}<span>${v.name}<small>Kira +${money(rent(i, k) - rent(i))}${v.income ? " · Tur başına " + money(v.income) : ""}</small></span><b>${money(cost(k, i))}</b></button>`,
      )
      .join("");
    document.querySelectorAll("[data-kind]").forEach(
      (b) =>
        (b.onclick = () => {
          selected = b.dataset.kind;
          refresh();
          $('[data-kind="' + selected + '"]').focus();
        }),
    );
    modal.querySelector(".gold").disabled = !selected;
    $("#preview").textContent = selected
      ? "Bu tur kira " +
        money(rent(i)) +
        " → " +
        money(rent(i, selected)) +
        " • Kalan " +
        money(me().cash - cost(selected, i))
      : "Konut için " + money(cost("home", i) - me().cash) + " daha gerekiyor.";
  }
  function purchase() {
    const i = plot();
    if (
      !selected ||
      s.owner[i] !== s.id ||
      s.liens?.[i] ||
      structures(i).length >= 3
    )
      return;
    const amount = cost(selected, i);
    if (amount > me().cash) return refresh();
    s.investments ??= {};
    s.investments[i] = [...buildingValues(i), amount];
    structures(i).push(selected);
    me().cash -= amount;
    endAction(
      "yatırım yaptı · " + tiles[i].name + " / " + projects[selected].name,
      s.id,
      -amount,
    );
    motion(document.querySelectorAll(".tile")[i], [
      { transform: "translateY(6px) scale(.9)" },
      { transform: "translateY(-6px)" },
      { transform: "none" },
    ]);
  }
  $("#plot").onchange = refresh;
  refresh();
}
function pact() {
  const ally = partner(s.id);
  const terms =
    "<p>Müttefikler birbirlerine yarı kira öder ve birbirlerinin yapılarını yıkamaz. Her oyuncu tek ittifaka katılabilir. Puanlar kişisel kalır.</p>";
  if (ally !== undefined)
    return show(s.players[ally].name + " ile ittifak", terms, [
      ["Kapat", close],
      [
        "İttifakı bitir",
        () => {
          s.pacts = s.pacts.filter((pair) => !pair.includes(s.id));
          endAction(me().name + " ittifaktan ayrıldı.");
        },
      ],
    ]);
  const ids = s.players.flatMap((p, i) =>
    i !== s.id && !p.out && partner(i) === undefined ? [i] : [],
  );
  if (!ids.length) return info("İttifak", "Şu anda katılabilecek oyuncu yok.");
  show(
    "İttifak kur",
    terms +
      '<select id="candidate">' +
      ids
        .map((i) => `<option value="${i}">${s.players[i].name}</option>`)
        .join("") +
      "</select>",
    [
      ["Vazgeç", close],
      [
        "Davet et",
        () => {
          const id = +$("#candidate").value;
          show(
            s.players[id].name + ", karar senin",
            "<p>" + me().name + " seni ittifaka davet etti.</p>" + terms,
            [
              ["Reddet", close],
              [
                "Kabul et",
                () => {
                  s.pacts.push([s.id, id]);
                  endAction(
                    me().name + " ve " + s.players[id].name + " ittifak kurdu.",
                    s.id,
                    null,
                    id,
                  );
                  motion($("#pact"), [
                    { transform: "rotate(-6deg)" },
                    { transform: "rotate(6deg)" },
                    { transform: "none" },
                  ]);
                },
                true,
              ],
            ],
            "",
            true,
          );
          modal.dataset.actor = id;
        },
        true,
      ],
    ],
  );
}
// Fictional local incentives for the Tekirdağ board.
const districts = {
  Hayrabolu: ["Ayçiçeği işleme tesisi", "factory"],
  Malkara: ["Mandıra ve süt ürünleri", "factory"],
  Muratlı: ["Tren istasyonu çevresi", "firm"],
  Saray: ["Orman yolu", "home"],
  Kastro: ["Karadeniz kıyısı", "hotel"],
  Ergene: ["Üretim hattı", "factory"],
  Kapaklı: ["Yeni yerleşim alanı", "home"],
  Veliköy: ["Sanayi bölgesi", "factory"],
  Çerkezköy: ["Organize sanayi", "factory"],
  Şarköy: ["Sahil pansiyonları", "hotel"],
  Mürefte: ["Bağ rotası", "firm"],
  Uçmakdere: ["Yamaç paraşütü", "hotel"],
  Kumbağ: ["Yazlık plajlar", "hotel"],
  Barbaros: ["Liman işletmeleri", "firm"],
  Süleymanpaşa: ["Çarşı ve sahil", "mall"],
  Marmaraereğlisi: ["Marina çevresi", "hotel"],
  Yeniçiftlik: ["Yazlık siteler", "home"],
  Çorlu: ["Alışveriş caddesi", "mall"],
  Tekirdağ: ["Kiraz festivali alanı", "mall"],
};
function specialty(i) {
  if (tiles[i].resort)
    return "<p>Tatil bölgesi · Dördünü de topla ve kazan.</p>";
  if (!local) return "";
  const [label, k] = districts[tiles[i].name];
  return (
    '<div class="district">' +
    stamp(k) +
    "<div>" +
    label +
    "<small>" +
    projects[k].name +
    " başına +100 ₺ kira</small></div></div>"
  );
}
function localRent(i, k) {
  return (
    contribution(k) + (local && districts[tiles[i].name][1] === k ? 100 : 0)
  );
}

let lastNotice, noticeTimer;
function showRoundNotice() {
  const box = $("#roundNotice");
  const key = s.round + "-" + s.id;
  if (lastNotice === key) return;
  lastNotice = key;
  clearTimeout(noticeTimer);
  box.hidden = true;
  if (s.phase === "over") return;
  const p = me(),
    paid = p.payment?.round === s.round;
  const special =
    ["rates", "relief", "vacation"].includes(s.event) &&
    (!room.playing ||
      s.id === room.seat ||
      s.id === s.players.findIndex((x) => !x.out));
  if (!paid && !special) return;
  box.innerHTML =
    (special
      ? "<b>" + happenings[s.event][0] + "</b>" + happenings[s.event][1]
      : "") +
    (paid
      ? "<b>" +
        p.name +
        " · −" +
        money(p.payment.paid) +
        " kredi taksiti</b>" +
        (p.periods ? p.periods + " taksit kaldı." : "Kredi kapandı.")
      : "");
  box.hidden = false;
  noticeTimer = setTimeout(() => (box.hidden = true), 4400);
}
