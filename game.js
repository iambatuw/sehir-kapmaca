const $ = (s) => document.querySelector(s),
  modal = $("dialog");
const money = (n) => n.toLocaleString("tr-TR") + " ₺";
const startPayout = 1000;
const reducedStartPayout = 500;
const startingCash = 3000;
const bailCost = 3000;
const giftRentPercent = 5;
const giftBuildingDiscount = 200;
const giftCashRewards = { pocketCash: 250, cashBonus: 450 };
const labels = {
  start: "Başlangıç",
  chance: "Şans",
  gift: "Ödül Kutusu",
  travel: "Serbest rota",
  tax: "Vergi",
  jail: "Hapis",
};
function pref(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function savePref(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
let region =
  pref("region") === "istanbul" || (!pref("region") && pref("sehir-kapmaca-v1"))
    ? "istanbul"
    : "tekirdag";
let local = region === "tekirdag";
document.body.classList.toggle("coast", local);
const mapNames = (local) =>
  local
    ? "start Hayrabolu Malkara chance Muratlı Saray Kastro Ergene jail Kapaklı Veliköy chance Çerkezköy tax gift Şarköy Mürefte Uçmakdere chance Kumbağ Barbaros Süleymanpaşa travel Marmaraereğlisi Yeniçiftlik chance Çorlu Tekirdağ Çamlıkoy Dallas Eriklice Hoşköy".split(
        " ",
      )
    : "start Edirne Bursa chance İzmit Samsun Trabzon Ordu jail Van Kars chance Erzurum tax gift Mersin Adana Antalya chance Konya Kayseri Ankara travel İzmir Muğla chance İstanbul Çanakkale Bodrum Çeşme Kaş Fethiye".split(
        " ",
      );
const names = mapNames(local);
const bands = [
  "#ff7374",
  "#ffac46",
  "#ffd641",
  "#50d888",
  "#49cef5",
  "#538dff",
  "#af81ff",
];
// Keep existing tile IDs stable for saves. Insert one beach on each edge.
const resorts = [28, 29, 30, 31];
const route = [
  0, 1, 2, 3, 28, 4, 5, 6, 7, 8, 9, 10, 29, 11, 12, 13, 14, 15, 16, 17, 30, 18,
  19, 20, 21, 22, 23, 24, 31, 25, 26, 27,
];
const resortColor = "#ff87b7";
const resortIcon = svg(
  '<circle cx="49" cy="14" r="9" fill="#ffce40"/><path fill="#ffd883" d="M4 54Q31 31 60 54L60 59H4Z"/><path fill="#b77843" d="M20 48Q35 32 26 15Q41 31 29 47Z"/><path fill="#3eda93" d="M27 18Q9 15 5 32Q1 13 18 12Q12 5 6 7Q20 0 27 12Q36 1 45 8L33 14Q52 11 51 30Q39 18 32 20L18 33Q17 24 27 18Z"/>',
);
icons.travel = svg(
  '<path fill="#54ccff" d="M5 28L59 5 38 59 28 38Z"/><path fill="none" d="M28 38L59 5"/><path fill="#ffe568" d="M28 38L20 55 34 46Z"/>',
);
const stripe = (i) => (tiles[i].resort ? resortColor : bands[tiles[i].group]);
function beachCount(id, owners = s.owner) {
  return resorts.filter((i) => owners[i] === id).length;
}
const openingCityPrices = [600, 700, 800, 850, 950];
let index = 0;
const tiles = names.map((name, i) => {
  if (resorts.includes(i)) return { name, resort: true, price: 3000 };
  if (labels[name]) return { type: name, name: labels[name] };
  const group = index < 15 ? Math.floor(index / 3) : index < 17 ? 5 : 6;
  const price = openingCityPrices[index] ?? 500 + 100 * index;
  index++;
  return { name, group, price };
});

const colorNames = [
  "Kırmızı",
  "Turuncu",
  "Sarı",
  "Yeşil",
  "Turkuaz",
  "Mavi",
  "Mor",
];
const colorGroups = bands.map((_, group) =>
  tiles.flatMap((tile, i) => (tile.group === group ? [i] : [])),
);
const ownsGroup = (id, group, owners = s.owner) =>
  id >= 0 && colorGroups[group].every((i) => owners[i] === id);
function completeGroups(id, owners = s.owner) {
  return colorGroups.flatMap((_, group) =>
    ownsGroup(id, group, owners) ? [group] : [],
  );
}
function groupLeaders(owners = s.owner) {
  return s.players.flatMap((p, i) =>
    !p.out &&
    (completeGroups(i, owners).length >= 3 || beachCount(i, owners) === 4)
      ? [i]
      : [],
  );
}
function groupMeter(id) {
  const collected = completeGroups(id);
  return (
    '<span class="groupMeter" title="Tamamlanan renk grupları">' +
    [0, 1, 2]
      .map(
        (j) =>
          '<i style="background:' +
          (bands[collected[j]] || "transparent") +
          '"></i>',
      )
      .join("") +
    collected.length +
    "/3 · " +
    resortIcon +
    beachCount(id) +
    "/4</span>"
  );
}
function collection(id) {
  const rows = [...colorGroups, resorts].map((plots, group) => {
    const held = plots.filter((i) => s.owner[i] === id);
    const missing = plots.filter((i) => s.owner[i] !== id);
    const note = missing.length
      ? missing
          .map(
            (i) =>
              tiles[i].name +
              (s.owner[i] < 0
                ? " (satılık)"
                : " (" + s.players[s.owner[i]].name + ")"),
          )
          .join(", ")
      : plots === resorts
        ? "Dört tatil bölgesi tamamlandı"
        : "Tamamlandı · 2 kat kira";
    return (
      '<div class="collectionLine" style="--stripe:' +
      (bands[group] || resortColor) +
      '"><b>' +
      (colorNames[group] || "Tatil bölgeleri") +
      " " +
      held.length +
      "/" +
      plots.length +
      "</b><small>" +
      note +
      "</small></div>"
    );
  });
  return (
    "<h3>Renk grupları · " +
    completeGroups(id).length +
    "/3</h3><p>3 renk grubunu veya 4 tatil bölgesini tamamla. Eksik mülkler aşağıda.</p>" +
    rows.join("")
  );
}
function roundLabel(limit) {
  return limit ? limit + " tur" : "Sınırsız";
}
let key = local ? "kapmaca-tekirdag-v1" : "sehir-kapmaca-v1";
function fresh(limit = 0, custom = []) {
  return {
    limit,
    round: 1,
    id: 0,
    phase: "roll",
    dice: [3, 5],
    owner: names.map(() => -1),
    buildings: names.map(() => []),
    pacts: [],
    players: colors
      .slice(0, custom.length >= 2 ? custom.length : 4)
      .map((_, i) => ({
        name: custom[i] || aliases[i],
        cash: startingCash,
        pos: 0,
        rights: 0,
        jailAttempts: 0,
        goalRewardPaid: false,
        out: false,
      })),
    log: [
      [
        "Oyun başladı. İlk zarı " + (custom[0] || aliases[0]) + " atacak.",
        -1,
        1,
      ],
    ],
  };
}
let s,
  sound = true,
  busy = false,
  ctx;
function loadSave() {
  s = fresh(0, JSON.parse(pref("playerNames") || "[]"));
  try {
    s = JSON.parse(localStorage.getItem(key)) || s;
    sound = localStorage.getItem("ses") !== "0";
  } catch {}
  if (!s.buildings) {
    s.buildings = s.level.map((n) => Array(n).fill("home"));
    delete s.level;
    s.pacts = [];
    s.event = "legacy";
    s.statement = [];
  }
  while (s.owner.length < tiles.length) {
    s.owner.push(-1);
    s.buildings.push([]);
  }
  s.players.forEach((p, i) => {
    if (p.loan && !p.periods) {
      p.periods = 5;
      p.legacyLoan = true;
    }
    if (
      p.name === "Oyuncu " + (i + 1) &&
      !s.players.some((q) => q.name === aliases[i])
    )
      p.name = aliases[i];
  });
}
loadSave();
happenings.legacy = [
  "Oyun devam ediyor",
  "Yeni turda ortak olaylar başlayacak.",
  "park",
];
const me = () => s.players[s.id],
  owned = (id) => s.owner.flatMap((x, i) => (x === id ? [i] : []));
const worth = (id) =>
  s.players[id].cash -
  debt(id) +
  owned(id).reduce((v, i) => v + propertyValue(i), 0);
function rent(i, extra) {
  if (s.liens?.[i]) return 0;
  const bonus = 1 + (s.rentBonuses?.[i] || 0) / 100;
  if (tiles[i].resort)
    return Math.round((s.event === "vacation" ? 300 : 150) * bonus);
  const group = tiles[i].group;
  const set = ownsGroup(s.owner[i], group);
  const base =
    tiles[i].price * 0.3 +
    structures(i).reduce((n, k) => n + localRent(i, k), 0) +
    (extra ? localRent(i, extra) : 0);
  return Math.round(
    base *
      bonus *
      (set && s.owner[i] >= 0 ? 2 : 1) *
      (s.event === "crisis" ? 0.5 : s.event === "rush" ? 1.25 : 1),
  );
}
function beep(freq = 550) {
  if (!sound) return;
  try {
    ctx ??= new AudioContext();
    const a = ctx.createOscillator(),
      b = ctx.createGain();
    a.frequency.value = freq;
    b.gain.value = 0.06;
    b.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    a.connect(b).connect(ctx.destination);
    a.start();
    a.stop(ctx.currentTime + 0.17);
  } catch {}
}
const dot = (id) =>
  `<span class="dot" style="--c:${colors[id] || "#879aba"}"></span>`;
const lock = (fn) => () => {
  if (!busy) fn();
};
for (const id of ["rules", "trade", "build", "break"])
  $("#" + id).insertAdjacentHTML("afterbegin", line(id));
$("#logo").innerHTML = icons.logo;
$("#settings").innerHTML = line("settings");
$("#roster h2").insertAdjacentHTML("afterbegin", line("roster"));
tiles.forEach((t, i) => {
  const b = document.createElement("button");
  b.className =
    "tile " + (t.type ? "special " + t.type : t.resort ? "resort" : "");
  const slot = route.indexOf(i);
  b.style.gridArea =
    slot <= 9
      ? "8/" + (slot + 1)
      : slot <= 16
        ? 17 - slot + "/10"
        : slot <= 25
          ? "1/" + (26 - slot)
          : slot - 24 + "/1";
  b.onclick = lock(() => detail(i));
  $("#board").append(b);
});
function portrait(i) {
  return `<span class="portrait" style="--c:${colors[i]}">${pawn(i)}<i>${i + 1}</i></span>`;
}
function identity(i) {
  return `<span class="identity">${portrait(i)}<b>${s.players[i].name}</b></span>`;
}
function atTile(i) {
  const list = s.players.flatMap((p, id) =>
    !p.out && p.pos === i ? [identity(id)] : [],
  );
  return list.length
    ? '<div class="visitors"><small>Bu karedekiler</small>' +
        list.join("") +
        "</div>"
    : "";
}
function propertySheet(i, compact = false) {
  const t = tiles[i],
    owner = s.owner[i],
    viewer = room.playing ? room.seat : s.id;
  const group = t.resort ? resorts : colorGroups[t.group];
  const discount = allied(viewer, owner);
  const facts = `<div class="titleBand" style="background:${stripe(i)}"></div>
 <div class="ownership">${owner < 0 ? "<b>Satılık</b>" : "<div><small>Mülk sahibi</small>" + identity(owner) + "</div>"}<span>${owner < 0 ? "Banka fiyatı" : "Mülk değeri"} <b>${money(owner < 0 ? t.price : propertyValue(i))}</b></span></div>
 <div class="metrics"><div>Tur kirası<b>${money(rent(i))}</b></div><div>${t.resort ? "Tür" : `Yapılar · ${structures(i).length}/${buildingLimit}`}<b>${t.resort ? "Tatil bölgesi" : summary(i)}</b></div></div>
 ${s.liens?.[i] ? "<p>İpotekli · Kaldırma bedeli " + money(s.liens[i]) + "</p>" : ""}
 ${s.rentBonuses?.[i] ? "<p>Ödül Kutusu kira bonusu +%" + s.rentBonuses[i] + "</p>" : ""}
 ${s.resources?.[i] ? `<p>${resourceNames[s.resources[i]]} yatağı · Arsa değeri +${money(resourceValue(i))}</p>` : ""}
 ${discount ? "<p>İttifakla ödeyeceğin kira " + money(rentDue(i, viewer)) + "</p>" : ""}
`;
  return (
    (compact ? "" : facts) +
    `${t.resort ? "<p>Her kenarda bir tatil bölgesi var. Dördünü de topla ve kazan. İnşaat ve ipotek yok.</p>" : specialty(i)}
 <h3>${t.resort ? "Tatil bölgeleri" : owner >= 0 && group.every((j) => s.owner[j] === owner) ? "Grup tamamlandı · 2 kat kira" : "2 kat kira için gereken mülkler"}</h3>
 ${group.map((j) => `<div class="groupLine"><b>${tiles[j].name}</b>${s.owner[j] < 0 ? "<span>Satılık</span>" : identity(s.owner[j])}</div>`).join("")}
 ${atTile(i)}`
  );
}
function trackPlayer(i, on) {
  const player = s.players[i];
  if (player.out) return;
  const tile = document.querySelectorAll(".tile")[player.pos];
  tile.style.setProperty("--who", colors[i]);
  tile.classList.toggle("locate", on);
}
function board(changed) {
  document.querySelectorAll(".tile").forEach((b, i) => {
    b.classList.toggle("auction-lot", s.auction?.i === i);
    if (changed && !changed.includes(i)) return;
    const t = tiles[i],
      id = s.owner[i],
      p = s.players.flatMap((x, k) => (!x.out && x.pos === i ? [k] : []));
    b.classList.remove("locate");
    b.classList.toggle("long", t.name.length > 10);
    b.style.setProperty("--owner", colors[id] || "transparent");
    b.classList.toggle("owned", id >= 0);
    b.innerHTML =
      (t.type
        ? icons[t.type] + t.name
        : `<span class="band" style="--band:${stripe(i)}">${id < 0 ? "" : `<i class="badge" style="--c:${colors[id]}">${id + 1}</i>` + structures(i).map(stamp).join("")}</span>${t.resort ? resortIcon : ""}${t.name}<small>${s.liens?.[i] ? "İpotek" : money(id < 0 ? t.price : rent(i))}</small>`) +
      (p.length
        ? `<span class="pins">${p.map((k) => pawn(k).replace("<svg ", `<svg class="piece${k === s.id ? " current" : ""}" `)).join("")}</span>`
        : "");
    b.title = [
      t.name,
      id >= 0 ? s.players[id].name + " · " + summary(i) : "",
      ...p.map((k) => s.players[k].name),
    ]
      .filter(Boolean)
      .join(" · ");
    b.setAttribute("aria-label", b.title);
  });
}
function dice() {
  $("#dice").innerHTML = s.dice.map(die).join("");
}

let pace = Number(pref("pace")) || 0;
function factor() {
  return [s.round >= 10 ? 3 : s.round >= 5 ? 2 : 1, 1, 2, 4][pace] || 1;
}
function displayPace() {
  $("#speed").innerHTML = line("clock") + (pace ? "" : "Oto ") + factor() + "×";
  document.body.style.setProperty("--duration", 240 / factor() + "ms");
}
$("#speed").onclick = () => {
  pace = (pace + 1) % 4;
  savePref("pace", pace);
  displayPace();
};
let balances = [];
function render() {
  if (!s.goals) assignGoals();
  $("#bank").disabled = ["over", "payment"].includes(s.phase) || me().out;
  $("#mission").disabled = s.phase === "over";
  if (!s.event) beginRound();
  if (s.phase !== "over") settleDiversityRewards();
  settleGoals();
  showEvent();
  showRoundNotice();
  displayPace();
  try {
    if (!room.playing) localStorage.setItem(key, JSON.stringify(s));
  } catch {}
  board();
  dice();
  $("#sound").innerHTML = line(sound ? "sound" : "mute");
  $("#sound").title = sound ? "Sesi kapat" : "Sesi aç";

  document.body.dataset.seats = s.players.length;
  $("#round").textContent = "Tur " + s.round + " / " + (s.limit || "∞");
  $("#players").innerHTML = s.players
    .map(
      (p, i) =>
        `<button style="--c:${colors[i]}" class="person ${(s.auction?.turn ?? s.id) === i ? "active" : ""}">${portrait(i)}<span class="playerText"><b>${p.name}</b><small>${p.out ? "Elendi" : tiles[p.pos].name + " · " + owned(i).length + " mülk"}</small></span><strong>${p.out ? "İflas" : money(p.cash) + groupMeter(i)}</strong></button>`,
    )
    .join("");
  document.querySelectorAll(".person").forEach((b, i) => {
    b.onclick = lock(() => profile(i));
    b.onmouseenter = b.onfocus = () => trackPlayer(i, true);
    b.onmouseleave = b.onblur = () => trackPlayer(i, false);
  });

  document.querySelectorAll(".person").forEach((b, i) => {
    const change = s.players[i].cash - balances[i];
    if (change) {
      const pop = document.createElement("span");
      pop.className = "delta " + (change < 0 ? "loss" : "");
      pop.textContent = (change > 0 ? "+" : "") + money(change);
      b.append(pop);
      setTimeout(() => pop.remove(), 1250);
    }
  });
  balances = s.players.map((p) => p.cash);
  $("#turn").innerHTML =
    s.phase === "over"
      ? "Oyun bitti"
      : dot(s.id) + me().name + (me().out ? " elendi" : " oynuyor");
  if (s.auction)
    $("#turn").innerHTML = s.auction.live
      ? "Canlı ihale · " + tiles[s.auction.i].name
      : dot(s.auction.turn) +
        "Teklif sırası · " +
        s.players[s.auction.turn].name;
  const receipt = $("#rentReceipt");
  receipt.textContent = s.rentReceipt || "";
  receipt.hidden = !s.rentReceipt || s.phase !== "end";
  $("#roll").textContent =
    s.phase === "roll" && me().jailAttempts > 0
      ? `Çift dene (${3 - me().jailAttempts}/2)`
      : { roll: "Zar at", end: "Sırayı bitir", over: "Sonuçlar", payment: "Ödemeyi tamamla" }[s.phase] ||
        "Devam et";
  $("#bail").hidden = !canOfferBail();
  $("#bail").disabled = !canPayBail();
  announceMove();
  $("#pact").innerHTML =
    pactIcon() + (partner(s.id) === undefined ? "İttifak" : "Ortak");
  $("#pact").onclick = lock(pact);
  $("#break").hidden = !me().rights;
  $("#more").hidden = s.phase === "over";
  $("#actions").hidden = s.phase === "over";
  $("#break").innerHTML =
    line("break") + "Yıkım" + (me().rights ? " (" + me().rights + ")" : "");
  $("#build").disabled = !canBuildHere();
  $("#build").title = me().builtRound === s.round ? "Bu sıradaki inşaat hakkını kullandın." : "";
  for (const b of document.querySelectorAll("#trade,#pact,#break"))
    b.disabled = ["over", "payment"].includes(s.phase) || me().out;
}
function close() {
  modal.close();
}
function show(
  title,
  body,
  buttons = [["Kapat", close]],
  icon = "",
  forced = false,
) {
  $("#personal").hidePopover?.();
  modal.dataset.actor = s.id;
  modal.className = icon === "chance" ? "card" : "";
  modal.innerHTML =
    (icons[icon] || "") +
    '<h2 id="title">' +
    title +
    "</h2>" +
    body +
    '<div class="row"></div>';
  modal.oncancel = (e) => {
    if (forced) e.preventDefault();
  };
  for (const [label, fn, primary] of buttons) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    if (primary) b.className = "gold";
    $(".row").append(b);
  }
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector("input,select,button")?.focus();
}
function info(title, text) {
  show(title, "<p>" + text + "</p>");
}
function profile(i) {
  const p = s.players[i];
  show(
    p.name,
    `${portrait(i)}<p>${partner(i) === undefined ? "" : "Ortak · " + s.players[partner(i)].name + "<br>"}Borç ‧ ${money(debt(i))}${p.loan ? " · " + p.periods + " taksit kaldı" : ""}<br>Toplam servet ‧ ${money(worth(i))}<br>Yıkım hakkı ‧ ${p.rights}<br>Konum ‧ ${tiles[p.pos].name}</p>` +
      collection(i) +
      "<details class=plotInfo><summary>Mülkler ve kiralar</summary>" +
      (owned(i)
        .map(
          (k) =>
            `<p>${tiles[k].name} ${summary(k)} · Kira ${money(rent(k))}</p>`,
        )
        .join("") || "Henüz şehir yok.") +
      "</details>",
    [
      ["Kapat", close],
      ...(room.playing ? [] : [["İsimleri düzenle", settings, true]]),
    ],
  );
}
const special = {
  start: `Zarla Başlangıç’a geldiğinde veya üzerinden geçtiğinde çoğu zaman ${money(startPayout)}, bazen ${money(reducedStartPayout)} alırsın.`,
  chance:
    "Boş mülk varsa %25 ihtimalle otomatik ihale başlar. Diğer durumlarda bir Şans kartı çekersin.",
  gift: `Kutudan nakit, ${money(giftBuildingDiscount)} inşaat indirimi veya kira bonusu çıkabilir.`,
  travel:
    "Başka bir kare seç ve doğrudan oraya git. Başlangıç parası verilmez.",
  tax: "Bankaya 500 ₺ ödersin.",

  jail: `Hapse girince ücret ödemezsin. Sonraki iki sıranda çift atmayı deneyebilir veya ${money(bailCost)} kefalet ödeyip hemen zar atabilirsin. Çift atarsan zarların toplamı kadar ilerlersin. İki denemede de çift atamazsan bir sonraki sıranda normal oynarsın.`,
};
function detail(i) {
  const t = tiles[i];
  if (t.type)
    return show(
      t.name,
      "<p>" + special[t.type] + "</p>" + atTile(i),
      undefined,
      t.type,
    );
  const buttons = [["Kapat", close]];
  if (!room.playing && canBuildHere(i))
    buttons.push(["İnşa et", () => build(i), true]);
  show(t.name, propertySheet(i), buttons);
  modal.classList.add("sheet");
}
function seatPicker(n) {
  return [2, 3, 4, 5, 6]
    .map(
      (i) =>
        `<button type="button" data-count="${i}" aria-pressed="${i === n}" aria-label="${i} kişi">${i}</button>`,
    )
    .join("");
}
function turnOptions(n) {
  return [0, 10, 20, 30, 50]
    .map(
      (i) =>
        `<option value="${i}" ${i === n ? "selected" : ""}>${roundLabel(i)}</option>`,
    )
    .join("");
}
function settings() {
  let count = s.players.length;
  const saved = JSON.parse(pref("playerNames") || "[]");
  const names = aliases.map((a, i) => s.players[i]?.name || saved[i] || a);
  show(
    "Yerel oyun",
    `
 <fieldset class="count"><legend>Kaç kişi oynayacak?</legend><div>${seatPicker(count)}</div></fieldset>
 <div class="rename">${names.map((name, i) => `<label>${portrait(i)}<input aria-label="${i + 1}. oyuncu" maxlength="14" placeholder="${aliases[i]}"></label>`).join("")}</div>
 <label>Oyun süresi<select id="duration">${turnOptions(s.limit)}</select></label>
 <p id="setupNote" role="status"></p>
 <button id="renameOnly">Yalnızca isimleri kaydet</button>`,
    [
      ["Vazgeç", close],
      ["Yeni oyun", () => save(true), true],
    ],
  );
  modal.classList.add("setup");
  const inputs = [...modal.querySelectorAll("input")];
  inputs.forEach((b, i) => (b.value = names[i]));
  function update() {
    modal
      .querySelectorAll("[data-count]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", Number(b.dataset.count) === count),
      );
    inputs.forEach((b, i) => (b.parentNode.hidden = i >= count));
    $("#renameOnly").hidden =
      count !== s.players.length || Number($("#duration").value) !== s.limit;
    $("#setupNote").textContent =
      count +
      " oyuncu · " +
      (local ? "Tekirdağ" : "İstanbul") +
      " · " +
      roundLabel(+$("#duration").value);
  }
  modal.querySelectorAll("[data-count]").forEach(
    (b) =>
      (b.onclick = () => {
        count = Number(b.dataset.count);
        update();
      }),
  );
  $("#duration").onchange = update;
  $("#renameOnly").onclick = () => save(false);
  update();
  function save(reset) {
    const custom = inputs
      .slice(0, count)
      .map((b, i) => cleanName(b.value) || aliases[i]);
    if (
      new Set(custom.map((n) => n.toLocaleLowerCase("tr-TR"))).size !== count
    ) {
      $("#setupNote").textContent = "Her oyuncu için farklı bir ad seçin.";
      return;
    }
    const limit = Number($("#duration").value);
    function commit() {
      savePref("playerNames", JSON.stringify(custom));
      if (reset) {
        s = fresh(limit, custom);
        s.started = true;
        balances = [];
        lastEvent = null;
      } else s.players.forEach((p, i) => (p.name = custom[i]));
      close();
      render();
    }
    if (
      !reset ||
      (!s.players.some((p) => p.pos || p.out) &&
        s.round === 1 &&
        s.phase === "roll")
    )
      return commit();
    if (
      confirm(
        (local ? "Tekirdağ" : "İstanbul") +
          " kaydının yerine " +
          count +
          " kişilik yeni oyun başlatılsın mı?",
      )
    )
      commit();
  }
}
$("#settings").onclick = lock(settings);

$("#sound").onclick = () => {
  sound = !sound;
  try {
    localStorage.setItem("ses", sound ? "1" : "0");
  } catch {}
  $("#sound").innerHTML = line(sound ? "sound" : "mute");
  $("#sound").title = sound ? "Sesi kapat" : "Sesi aç";
  beep();
};
$("#rules").onclick = () =>
  show(
    "Nasıl oynanır?",
    `<p><b>Üç renk grubunu veya dört tatil bölgesini tamamla.</b> Her kenarda bir palmiyeli tatil bölgesi var. Dördünü de alan oyuncu kazanır. Serbest rota karesinden istediğin başka bir kareye geçebilirsin. Bu yolculukta maaş ödenmez. Bir rengin bütün mülklerini aldığında o grup tamamlanır ve kirası ikiye katlanır. Üç farklı grubu aynı anda elinde tutarsan anında kazanırsın. Eksik mülkleri görmek için oyuncu adına tıkla. İpotekli mülkler de sana aittir. İttifaklar mülkleri birleştirmez.</p><p>Lobide haritayı, oyuncu sayısını ve süreyi seç. Oda kur ile 2–6 kişilik oda açabilir, Odaya katıl ile arkadaşının kodunu girebilirsin. Şans karesinde %25 olasılıkla banka rastgele bir boş mülkü otomatik olarak ihaleye çıkarır. Her oyuncu teklif verebilir veya çekilebilir. Ayarlardan isimleri değiştir. Herkes oynadığında bir tur tamamlanır. İstanbul ve Tekirdağ ayrı kaydedilir. Otomatik hız 5. turda 2×, 10. turda 3× olur. Saat düğmesiyle hızı değiştirebilirsin. Hızlı oyunda nakit yeterliyse kira ve vergi otomatik ödenir.</p>
<p><b>Hapis.</b> ${special.jail}</p>
<p><b>Ödül Kutusu.</b> ${special.gift} Kira bonusu mülkle birlikte devredilir.</p>
<p><b>1. Zar at.</b> Yeşil ok yönünde ilerle. ${special.start} Boş mülkü satın alabilir veya pas geçebilirsin. Pas geçersen mülk bankada kalır. Çevrimiçi ihalede herkes aynı anda teklif verebilir. Ortak süre 30 saniyedir. Son 5 saniyede her geçerli teklif süreyi 5 saniye uzatır. Tek bilgisayarda sıran geldiğinde 15 saniye içinde en az 100 ₺ artır veya ücretsiz çekil. Süreyi geçirirsen otomatik çekilirsin. Yerel ihalede 90 saniye dolunca veya rakip kalmayınca en yüksek teklif kazanır. Çekilen oyuncu aynı ihaleye dönemez. Rakibin şehrine gelirsen kira ödersin.</p>
<p><b>2. Mülklerini geliştir.</b> Her sırasında üzerinde durduğun ve sana ait olan mülkte bir yapı kurabilirsin. Mülk başına en fazla ${buildingLimit} yapı kurabilirsin. Yapıların kira katkıları ve her tur başında ödedikleri gelir farklıdır. Arsa değeri her 100 ₺ arttığında inşaat 25 ₺ pahalanır. Arsadaki her mevcut yapı, sıradaki inşaata ${money(buildingCostStep)} ek maliyet getirir. Her yeni turda ortak bir olay gerçekleşir. Etkileri ve hesap dökümünü görmek için tahtadaki olay başlığına tıkla. Renk grubunu tamamlayınca kira ikiye katlanır. Sahipli karelerde oyuncu numarası, yapı simgeleri ve kira görünür.</p>
<p><b>3. Pazarlık yap.</b> Diğer menüsünde banka, gizli görev, ittifak ve varsa yıkım hakkını bulabilirsin. Sıran boyunca ticaret menüsünden birden çok mülk seçebilir, para ekleyebilir ve karşı teklif verebilirsin. Yapılar mülkle birlikte devredilir. Tekirdağ tahtasında her mülkün önerilen yapı türü 100 ₺ ek kira sağlar. Sadece Şans kartından kazanabileceğin yıkım hakkını rakibin bir binasını yıkmak için saklayabilirsin.</p>
<p><b>4. İttifak kur.</b> Karşılıklı onayla tek ortak seçebilirsin. İttifak kira indirimini ${money(allianceRentLimit)} ile sınırlar. İki güçlü oyuncu ittifak kuramaz ve mevcut ittifakta ikisi de güçlenirse avantajlar askıya alınır. Ortak düğmesiyle ayrılabilirsin.</p><p><b>5. Ödemeyi tamamla.</b> Nakit yetmezse seçtiğin ipoteksiz mülkü yarı değerine satabilir veya boş arsanı ipotek edebilirsin. Açık kadar veya daha fazla acil kredi alabilirsin. Acil kredinin toplam faizi %125. Taksit için başka bir oyuncudan yardım isteyebilir veya kredi başına bir kez erteleyebilirsin. Ertelenen taksit en az 50 ₺ olmak üzere dört katına çıkar.</p>
<p><b>6. Banka ve görevler.</b> Kredi taksitleri sonraki sıralarının başında ödenir. Tek normal kredinin taksiti 435 ₺. Aktif borcun varken ek kredi alırsan kalan borçla yeni kredi birleşir ve beş yeni taksite bölünür. Toplam borç servetinden düşer. Görevim düğmesinden kişisel hedefini gör. Hedefi ilk tamamladığında ${money(taskReward)} hemen nakit bakiyene eklenir.</p><p>Son kalan oyuncu da kazanır. Sınırsız oyunda tur sınırı yoktur. Süreli oyunda kimse kazanmazsa son turda en yüksek net servet kazanır. Eşitlikte zafer paylaşılır. Oyun bu tarayıcıya otomatik kaydedilir.</p>`,
  );

const mapCards = (local) => [
  ...(local
    ? [
        [
          "Çorlu’da servis turu",
          "Servis şoförü seni son durakta unuttu. Eve taksiyle dönmek için 450 ₺ öde.",
          -450,
        ],
        [
          "Çerkezköy mesaisi",
          "Fabrikada ışığı kapatmaya gittin, vardiya yazdılar. +1.400 ₺",
          1400,
        ],
        [
          "Köfte kuyruğu",
          "Sıranı satıp bir haftalık yemek parasını çıkardın. +850 ₺",
          850,
        ],
        [
          "Kumbağ’da şemsiye krizi",
          "Uçan şemsiyen üç masayı devirdi. 650 ₺ öde.",
          -650,
        ],
        [
          "Kiraz festivali",
          "Çekirdek tükürme yarışında jüriyi de geçtin. +1.200 ₺",
          1200,
        ],
      ]
    : []),
  [
    "Dayın belediyede!",
    "Kepçe anahtarı sende. Bir rakibin tek bir yapısını yıkabilirsin.",
    0,
    1,
  ],
  [
    "Düğünde altın yağdı!",
    "Gelinle damadı tanımıyorsun ama takı çantası sende kaldı. +2.000 ₺",
    2000,
  ],
  [
    "Martıya simit attın",
    "Martı sana tapu getirdi. Banka geri almak için 1.500 ₺ ödüyor.",
    1500,
  ],
  [
    "Kombi açık kalmış!",
    "Bütün mahalleyi ısıttın. Faturanın sana düşen kısmı 900 ₺.",
    -900,
  ],
  [
    "Kepçeyi kaçırdın!",
    "Kepçeyi yanlış mahalleye götürdün. Yakıt için 300 ₺ öde.",
    -300,
  ],
  [
    "Kedine sponsor geldi",
    "Bir kutunun içinde uyuyarak senden çok kazandı. +1.200 ₺",
    1200,
  ],
  ["Menüde fiyat yoktu", "Boğaz manzaralı iki çay için 750 ₺ öde.", -750],
  [
    "Yanlışlıkla fenomen oldun",
    "Otobüste uyurken çekilen videon 3 milyon izlendi. +1.800 ₺",
    1800,
  ],
  [
    "Çekici seni de çekti",
    "Arabada uyuyordun. Otoparktan çıkmak için 600 ₺ öde.",
    -600,
  ],
  [
    "Kentsel dönüşüm!",
    "Mahalle grubunda yönetici seçildin. 500 ₺ kazandın.",
    500,
  ],
  [
    "Düğün hesabı sana kaldı",
    "Seni damadın kuzeni sanıp düğün salonunun kapora hesabını sana verdiler. 1.500 ₺ öde.",
    -1500,
  ],
];
let cards = mapCards(local);
const cashStrapped = (id) => s.players[id].cash < 2500 && worth(id) < 7500;
function chanceBalance(id = s.id) {
  const cash = s.players[id].cash, wealth = worth(id);
  if (cash >= 13000 || wealth >= 18000)
    return { lossWeight: 3, gainWeight: 2, lossExtra: 0.15 };
  if (cash >= 8000 || wealth >= 12000)
    return { lossWeight: 3, gainWeight: 2, lossExtra: 0.10 };
  if (cashStrapped(id))
    return { lossWeight: 2, gainWeight: 3, lossExtra: 0 };
  return { lossWeight: 2, gainWeight: 2, lossExtra: 0 };
}
function drawChanceCard(balance = chanceBalance()) {
  const pool = cards.flatMap(([, , cash], id) =>
    Array(cash < 0 ? balance.lossWeight : cash > 0 ? balance.gainWeight : 1).fill(id),
  );
  return pool[random(pool.length)];
}
function chanceAmount(base, balance) {
  if (base < 0) {
    const loss = Math.min(-base, 1100);
    return -loss - Math.min(150, Math.round(loss * balance.lossExtra));
  }
  if (!base) return 0;
  const min = Math.ceil(base * 0.30), max = Math.floor(base * 0.50);
  return min + random(max - min + 1);
}
function returnToBank(i) {
  s.owner[i] = -1;
  s.buildings[i] = [];
  if (s.liens) delete s.liens[i];
  if (s.investments) delete s.investments[i];
  if (s.rentBonuses) delete s.rentBonuses[i];
}
function requestPayment(payment) {
  settleGoals();
  if (me().cash >= payment.amount) return finishPayment(payment);
  s.pendingPayment = payment;
  s.phase = "payment";
  render();
  showPayment();
}
function showPayment() {
  const pending = s.pendingPayment;
  if (pending.help) return showInstallmentHelp(pending);
  if (pending.budgetOffer) return showBudgetLoan(pending);
  if (pending.emergencyOffer) return showEmergencyLoan(pending);
  const p = me();
  const shortage = pending.amount - p.cash;
  const saleValue = (i) => (s.liens?.[i] ? 0 : propertyValue(i) / 2);
  const properties = owned(s.id).filter((i) => saleValue(i) > 0);
  const canBorrow = !pending.budgetLevy;
  const canDefer = pending.installment === true && !p.loanDeferred;
  const deferred = canDefer ? deferredPayment(pending.amount) : 0;
  const canAsk = pending.installment && installmentHelpers(pending).length;
  const canPledge = properties.some(canMortgage);
  const buttons = pending.budgetLevy
    ? [
        ["Elindeki kadar öde", () => finishBudgetLevy(Math.min(p.cash, pending.amount))],
        ["Özel kredi tutarını seç", () => {
          pending.budgetOffer = true;
          showPayment();
        }, true],
      ]
    : [["İflas et", () => finishPayment(pending)]];
  if (canBorrow)
    buttons.push([
      "Acil kredi tutarını seç",
      () => {
        if (s.pendingPayment !== pending) return;
        pending.emergencyOffer = true;
        showPayment();
      },
      !properties.length,
    ]);
  if (canAsk)
    buttons.push(["Taksit yardımı iste", () => {
      if (s.pendingPayment !== pending) return;
      pending.help = {};
      showPayment();
    }]);
  if (canDefer)
    buttons.push([
      "Taksiti ertele",
      () => {
        if (s.pendingPayment !== pending || p.loanDeferred) return;
        p.loanDeferred = true;
        p.loanLateFee = deferred - payment(p);
        p.fixedDeferredPayment = true;
        delete s.pendingPayment;
        log("kredi taksitini erteledi.");
        close();
        collectBudgetInstallments();
      },
      !properties.length,
    ]);
  if (canPledge)
    buttons.push([
      "Seçili arsayı ipotek et",
      () => {
        const choice = $("#paymentProperty").value;
        const i = Number(choice);
        if (!choice || s.pendingPayment !== pending || !canMortgage(i)) return;
        const proceeds = tiles[i].price / 2;
        mortgage(i, proceeds);
        p.cash += proceeds;
        log("ipotek koydu · " + tiles[i].name, s.id, proceeds);
        requestPayment(pending);
      },
    ]);
  if (properties.length)
    buttons.push([
      "Seçili mülkü sat",
      () => {
        const choice = $("#paymentProperty").value;
        const i = Number(choice);
        if (!choice || s.pendingPayment !== pending || !properties.includes(i)) return;
        const proceeds = saleValue(i);
        returnToBank(i);
        p.cash += proceeds;
        log("bankaya sattı · " + tiles[i].name, s.id, proceeds);
        requestPayment(pending);
      },
      true,
    ]);
  show(
    "Nakit yetersiz",
    identity(s.id) +
      `<p>${pending.title}</p>` +
      `<div class="metrics"><div>Ödeme<b>${money(pending.amount)}</b></div><div>Eksik tutar<b>${money(shortage)}</b></div></div>` +
      `<p>Ödeme yapılırsa nakit bakiyen ${money(-shortage)} olur. Devam etmek için açığı kapat.</p>` +
      (properties.length
        ? '<label>İşlem yapılacak mülk<select id="paymentProperty"><option value="">Mülk seç</option>' +
          properties.map((i) => `<option value="${i}">${tiles[i].name} · ${money(saleValue(i))}</option>`).join("") +
          '</select></label><p>Satışta arsa ve yapıların toplam değerinin yarısını alırsın.</p>'
        : "<p>Satıştan nakit sağlayacak mülkün yok.</p>") +
      (pending.budgetLevy
        ? "<p>Kesinti için açığın kadar veya daha yüksek tutarda özel kredi alabilirsin. Geri ödeme aldığın tutarın 5 katıdır.</p>"
        : canBorrow
        ? "<p>Acil kredide açığı karşılayacak tutarı sen seçersin. Toplam faiz %125.</p>"
        : "") +
      (canDefer ? `<p><b>Erteleme sonrası taksit ${money(deferred)}</b> · Şu anki taksit ${money(pending.amount)}. Kredi başına bir kez ertelenebilir.</p>` : "") +
      (canPledge ? "<p>Boş arsayı ipotek ederek arsa bedelinin yarısı kadar nakit alabilirsin.</p>" : "") +
      (pending.budgetLevy ? "" : "<p>İflas edersen elenirsin ve kalan mülklerin bankaya döner.</p>"),
    buttons,
    "",
    true,
  );
  modal.classList.add("payment-dialog");
  if (properties.length) {
    const select = $("#paymentProperty");
    const sell = modal.querySelector(".row button:last-child");
    const pledge = canPledge ? sell.previousElementSibling : null;
    select.onchange = () => {
      sell.disabled = !select.value;
      if (pledge) pledge.disabled = !select.value || !canMortgage(Number(select.value));
    };
    select.onchange();
  } else modal.querySelector(".row .gold")?.focus();
}
function showEmergencyLoan(pending) {
  const p = me();
  const min = Math.ceil(pending.amount - p.cash);
  const max = Math.floor((Number.MAX_SAFE_INTEGER - p.cash - debt(s.id)) / 3);
  const remaining = pending.installment === true
    ? p.loan - payment(p) : (p.loan || 0) + (p.loanLateFee || 0);
  show(
    "Acil kredi",
    `<p>En az ${money(min)} çekebilirsin. Açığı kapattıktan sonra artan para bakiyende kalır.</p>
    <label for="emergencyPrincipal">Kredi tutarı (₺)</label>
    <input id="emergencyPrincipal" type="number" min="${min}" max="${max}" step="1" value="${min}" required>
    <p id="emergencyLoanTotal"></p>`,
    [
      ["Geri", () => {
        delete pending.emergencyOffer;
        showPayment();
      }],
      ["Krediyi onayla", () => {
        const input = $("#emergencyPrincipal");
        if (s.pendingPayment !== pending || !pending.emergencyOffer || !input.reportValidity()) return;
        const principal = input.valueAsNumber;
        if (pending.installment) return finishPayment(pending, principal);
        takeLoan(principal, true);
        requestPayment(pending);
      }, true],
    ],
    "",
    true,
  );
  const input = $("#emergencyPrincipal");
  input.oninput = () => {
    const loan = emergencyRepayment(input.valueAsNumber);
    $("#emergencyLoanTotal").textContent = input.validity.valid
      ? `Yeni kredinin geri ödemesi ${money(loan)}. ` +
        (remaining > 0 ? `Birleşen banka borcu ${money(remaining + loan)}. ` : "") +
        `Ödeme sonrası nakdin ${money(p.cash + input.valueAsNumber - pending.amount)}.`
      : `En az ${money(min)} gir.`;
  };
  input.oninput();
}
function showBudgetLoan(pending) {
  const p = me();
  const min = Math.ceil(pending.amount - p.cash);
  const max = Math.floor((Number.MAX_SAFE_INTEGER - p.cash - debt(s.id)) / budgetLoanMultiplier);
  show(
    "Özel bütçe kredisi",
    `<p>Kredi tutarını seç. Aldığın paranın 5 katını sonraki beş sıranda ödersin.</p>
    <label for="budgetPrincipal">Kredi tutarı (₺)</label>
    <input id="budgetPrincipal" type="number" min="${min}" max="${max}" step="1" value="${min}" required>
    <p id="budgetLoanTotal"></p>`,
    [
      ["Geri", () => {
        delete pending.budgetOffer;
        showPayment();
      }],
      ["Krediyi onayla", () => {
        const input = $("#budgetPrincipal");
        if (s.pendingPayment !== pending || !pending.budgetOffer || !input.reportValidity()) return;
        const principal = input.valueAsNumber;
        (p.budgetLoans ??= []).push({
          balance: principal * budgetLoanMultiplier,
          periods: loanPeriods,
          firstRound: s.round + 1,
        });
        p.cash += principal;
        requestPayment(pending);
      }, true],
    ],
    "",
    true,
  );
  const input = $("#budgetPrincipal");
  input.oninput = () => {
    $("#budgetLoanTotal").textContent = input.validity.valid
      ? `Toplam geri ödeme ${money(input.valueAsNumber * budgetLoanMultiplier)} · 5 taksit × ${money(input.valueAsNumber)}`
      : `En az ${money(min)} gir.`;
  };
  input.oninput();
}
function finishBudgetLevy(paid) {
  delete s.pendingPayment;
  close();
  applyTurnLevy(paid);
  collectRegularInstallment();
}
function installmentHelpers(pending) {
  return s.players.flatMap((p, id) =>
    id !== s.id && !p.out && p.cash > 0 && !pending.asked?.includes(id) ? [id] : [],
  );
}
function showInstallmentHelp(pending) {
  const helpers = installmentHelpers(pending);
  const shortage = pending.amount - me().cash;
  const back = () => {
    delete pending.help;
    showPayment();
  };
  const donor = pending.help.donor;
  if (donor === undefined) {
    if (!helpers.length) return back();
    show(
      "Taksit yardımı iste",
      `<p><b>Eksik tutar ${money(shortage)}</b></p><p>Seçtiğin oyuncu kabul ederse karşılayabildiği kadar para gönderir.</p>` +
        '<label for="installmentHelper">Yardım isteyeceğin oyuncu</label><select id="installmentHelper"><option value="">Oyuncu seç</option>' +
        helpers.map((id) => `<option value="${id}">${s.players[id].name}</option>`).join("") +
        "</select>",
      [["Geri", back], ["İsteği gönder", () => {
        const choice = $("#installmentHelper").value;
        const id = Number(choice);
        if (!choice || !helpers.includes(id) || s.pendingPayment !== pending) return;
        pending.help.donor = id;
        showPayment();
      }, true]],
      "",
      true,
    );
    modal.classList.add("payment-dialog");
    const select = $("#installmentHelper");
    const sendRequest = modal.querySelector(".gold");
    select.onchange = () => { sendRequest.disabled = !select.value; };
    select.onchange();
    return;
  }
  if (!helpers.includes(donor)) return back();
  const friend = s.players[donor];
  const amount = Math.min(shortage, friend.cash);
  function respond(accept) {
    if (s.pendingPayment !== pending || pending.help?.donor !== donor) return;
    (pending.asked ??= []).push(donor);
    delete pending.help;
    if (!accept) return showPayment();
    friend.cash -= amount;
    me().cash += amount;
    log(`${friend.name}, ${me().name} adlı oyuncunun taksitine ${money(amount)} katkıda bulundu.`, donor);
    requestPayment(pending);
  }
  show(
    "Taksit yardımı",
    identity(donor) + `<p>${me().name}, kredi taksiti için ${money(shortage)} yardım istedi. Kabul edersen ${money(amount)} senin nakdinden ödenir.</p>`,
    [["Reddet", () => respond(false)], [money(amount) + " gönder", () => respond(true), true]],
    "",
    true,
  );
  modal.classList.add("payment-dialog");
  modal.dataset.actor = donor;
}
function finishPayment({ amount, to = -1, message, installment, property, budgetLevy }, credit = 0) {
  if (budgetLevy) return finishBudgetLevy(amount);
  const p = me();
  const paid = Math.max(0, Math.min(amount, p.cash + credit));
  delete s.pendingPayment;
  p.cash += credit - paid;
  if (to >= 0) {
    const owner = s.players[to];
    owner.cash += paid;
    owner.earned = (owner.earned || 0) + paid;
    p.spent = (p.spent || 0) + paid;
    if (paid === amount)
      s.rentReceipt = `${p.name}, ${property ?? tiles[p.pos].name} ziyareti için mülk sahibi ${owner.name} adlı oyuncuya ${money(paid)} kira ödedi.`;
  }
  if (paid < amount) {
    p.out = true;
    for (const i of owned(s.id)) returnToBank(i);
    s.pacts = s.pacts.filter((pair) => !pair.includes(s.id));
  }
  if (!installment)
    return end(p.out ? "iflas etti." : s.rentReceipt || message, s.id, to >= 0 && !p.out ? null : -paid, to);
  close();
  if (installment === "budget") recordBudgetInstallment(paid);
  else recordInstallment(paid);
  if (credit) {
    takeLoan(credit, true);
    p.cash -= credit;
  }
  if (!p.out) return installment === "budget" ? startTurn() : collectBudgetInstallments();
  log("iflas etti.", s.id, -paid);
  if (s.players.filter((player) => !player.out).length === 1) return results();
  next();
}
function end(msg, id = s.id, amount = null, related = -1) {
  close();
  s.phase = "end";
  if (msg) log(msg, id, amount, related);
  if (s.players.filter((p) => !p.out).length === 1 || groupLeaders().length)
    return results();
  render();
}
function drawGift() {
  const choices = Object.keys(giftCashRewards);
  if (!me().giftBuildVoucher) choices.push("buildingCoupon");
  if (owned(s.id).length) choices.push("rentBonus");
  const eligible = choices.filter((kind) => kind !== me().lastGift);
  return eligible[random(eligible.length)];
}
function openGift() {
  const p = me();
  const properties = owned(s.id);
  const reward = s.pendingGift ?? (properties.length ? "rentBonus" : "pocketCash");
  const cash = giftCashRewards[reward];
  const text = cash
    ? `Kutudan ${money(cash)} nakit çıktı.`
    : reward === "buildingCoupon"
      ? `Sonraki inşaatında ${money(giftBuildingDiscount)} indirim kazandın.`
      : `${properties.length} mülkünün kira bonusuna ${giftRentPercent} yüzde puan eklenir.`;
  show(
    "Ödül Kutusu",
    `<p>${text}</p>`,
    [["Ödülü al", () => {
      if (s.phase !== "land") return;
      delete s.pendingGift;
      p.lastGift = reward;
      if (cash) p.cash += cash;
      else if (reward === "buildingCoupon") p.giftBuildVoucher = true;
      else {
        s.rentBonuses ??= {};
        for (const property of properties)
          s.rentBonuses[property] = (s.rentBonuses[property] || 0) + giftRentPercent;
      }
      end("ödül kutusunu açtı. " + text);
    }, true]],
    "gift",
    true,
  );
}
function resolve() {
  const p = me(),
    i = p.pos,
    t = tiles[i],
    o = s.owner[i];
  const done = (title, body, fn, icon = t.type) =>
    show(title, "<p>" + body + "</p>", [["Tamam", fn, true]], icon, true);
  if (t.type === "travel") {
    const options = route
      .filter((j) => j !== i)
      .map((j) => {
        const tile = tiles[j],
          owner = s.owner[j];
        const info = tile.type
          ? ""
          : owner < 0
            ? " · " + money(tile.price)
            : owner === s.id
              ? " · Senin"
              : " · " +
                s.players[owner].name +
                " · Kira " +
                money(rentDue(j, s.id));
        return (
          '<option value="' +
          j +
          '" ' +
          (tile.resort ? 'class="beach"' : "") +
          ">" +
          tile.name +
          info +
          "</option>"
        );
      });
    show(
      "İstediğin yere git",
      identity(s.id) +
        '<p>Seçtiğin kareye doğrudan gidersin. Başlangıç parası almazsın.</p><label>Varış noktası<select id="destination">' +
        options.join("") +
        '</select></label><p id="routeNote"></p>',
      [
        ["Burada kal", () => end("yerinde kaldı.")],
        [
          "Git",
          () => {
            const j = +$("#destination").value;
            if (j === i || !tiles[j]) return;
            close();
            p.pos = j;
            log("serbest rota · " + tiles[j].name);
            land();
          },
          true,
        ],
      ],
      "travel",
      true,
    );
    const choice = $("#destination");
    choice.value = String(
      route.find((j) => j !== i && !tiles[j].type && s.owner[j] < 0) ?? 0,
    );
    choice.onchange = () => {
      const j = +choice.value,
        tile = tiles[j];
      $("#routeNote").textContent = tile.type
        ? j === 0
          ? "Burada durursun. Maaş ödenmez."
          : special[tile.type]
        : tile.resort
          ? "Tatil bölgesi · Dördünü topla ve kazan."
          : colorNames[tile.group] +
            " grubu · " +
            colorGroups[tile.group].filter((k) => s.owner[k] === s.id).length +
            "/" +
            colorGroups[tile.group].length +
            " sende";
    };
    choice.onchange();
    return;
  }
  if (!t.type && o < 0) {
    const afford = p.cash >= t.price;
    const buttons = [["Pas geç", () => end("satın almadı · " + t.name)]];
    if (afford)
      buttons.push([
        "Satın al",
        () => {
          s.owner[i] = s.id;
          p.cash -= t.price;
          end("mülk satın aldı · " + t.name, s.id, -t.price);
        },
        true,
      ]);
    show(
      t.name,
      `<div class="titleBand" style="background:${stripe(i)}"></div>${identity(s.id)}<div class="metrics"><div>Satış fiyatı<b>${money(t.price)}</b></div><div>Bu tur kira<b>${money(rent(i))}</b></div></div><p>${afford ? "Alırsan kalan nakit " + money(p.cash - t.price) : money(t.price - p.cash) + " daha gerekiyor."}</p>${t.resort ? "<p><b>" + (afford && beachCount(s.id) === 3 ? "Bu bölgeyi alırsan kazanırsın!" : "Tatil bölgesi · " + beachCount(s.id) + "/4") + "</b></p>" : afford && colorGroups[t.group].every((k) => k === i || s.owner[k] === s.id) ? "<p><b>" + (completeGroups(s.id).length === 2 ? "Bu mülkü alırsan kazanırsın!" : colorNames[t.group] + " grubu tamamlanır. Kira ikiye katlanır.") + "</b></p>" : ""}<details class="plotInfo"><summary>${t.resort ? "Tatil bölgelerini gör" : "Renk grubu ve yatırım bilgisi"}</summary>${propertySheet(i, true)}</details>`,
      buttons,
      "",
      true,
    );
    modal.classList.add("sheet");
    return;
  }
  if (!t.type && o === s.id) return end("kendi mülküne geldi · " + t.name);
  if (t.type === "jail") {
    return done(t.name, special.jail, () => {
      p.jailAttempts = 2;
      end("hapse girdi.");
    });
  }
  if (t.type === "gift") return openGift();
  if (t.type === "chance") {
    if (s.lot != null && s.owner[s.lot] === -1) return auction(s.lot);
    const [title, text, base, rights = 0] = cards[s.card];
    const cash = s.cardAmount ?? base;
    const originalAmount = money(Math.abs(base));
    const adjustedAmount = money(Math.abs(cash));
    const description = cash === base ? text : text.includes(originalAmount)
      ? text.replace(originalAmount, adjustedAmount)
      : `${text} ${cash < 0 ? "Bu kartın ödemesi" : "Kazandığın tutar"} ${adjustedAmount}.`;
    return done(title, description, () => {
      p.rights += rights;
      const message = "Şans · " + title + (rights ? " · " + rights + " yıkım hakkı" : "");
      if (cash < 0) return requestPayment({ amount: -cash, title, message });
      p.cash += cash;
      end(message, s.id, cash);
    });
  }
  if (o >= 0 && s.liens?.[i])
    return done(t.name, "Bu mülk ipotekli. Kira ödemiyorsun.", () =>
      end(t.name + " ipotekli."),
    );
  if (o >= 0 || t.type === "tax") {
    const cost =
      o >= 0 ? rentDue(i, s.id) : 500;
    const reason = o >= 0
      ? `${p.name}, ${s.players[o].name} adlı oyuncunun ${t.name} mülküne geldi. ${allied(s.id, o) ? "İttifak kirası" : "Ödenecek kira"} ${money(cost)}.`
      : `${t.name} için ${money(cost)} ödenecek.`;
    const pay = () => requestPayment({ amount: cost, to: o, title: reason, message: t.name + " ücretini ödedi.", property: t.name });
    if (!room.playing && factor() >= 2 && p.cash >= cost) return pay();
    return done(
      t.name,
      reason +
        (p.cash < cost
          ? "<br>Nakit yetersiz. Devam edince ödeme seçeneklerini göreceksin."
          : ""),
      pay,
    );
  }
  const payout = s.startReward;
  done(t.name, payout ? `Başlangıç ödülü olarak ${money(payout)} aldın.` : "Başlangıç karesindesin.", () =>
    end(payout ? "Başlangıç ödülünü aldı." : "başlangıç karesine geldi.", s.id, payout),
  );
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const random = (n) => Math.floor(Math.random() * n);
async function roll() {
  busy = true;
  $("#roll").disabled = true;
  $("#rules").disabled = true;
  $("#dice").classList.add("spin");
  const scene = $("#throw");
  scene.innerHTML = '<div id="cast"></div>';
  for (let i = 0; i < Math.ceil(8 / factor()); i++) {
    s.dice = [1 + random(6), 1 + random(6)];
    dice();
    $("#cast").innerHTML = $("#dice").innerHTML;
    beep(320 + i * 45);
    await wait(65);
  }
  $("#dice").classList.remove("spin");
  $("#cast").classList.add("settled");
  await wait(300 / factor());
  scene.innerHTML = "";
  const p = me(),
    inJail = p.jailAttempts > 0,
    doubles = s.dice[0] === s.dice[1],
    staysInJail = inJail && !doubles,
    steps = staysInJail ? 0 : s.dice[0] + s.dice[1];
  let payout = 0;
  if (inJail) p.jailAttempts = doubles ? 0 : p.jailAttempts - 1;
  for (let k = 0; k < steps; k++) {
    const marker = () =>
      document.querySelectorAll(".tile")[p.pos].querySelectorAll(".pins svg")[
        s.players
          .slice(0, s.id)
          .filter((other) => !other.out && other.pos === p.pos).length
      ];
    const before = marker().getBoundingClientRect();
    const prev = p.pos;
    p.pos = route[(route.indexOf(p.pos) + 1) % route.length];
    if (!p.pos) {
      payout = random(4) === 0 ? reducedStartPayout : startPayout;
      p.cash += payout;
      settleGoals();
    }
    board([prev, p.pos]);
    const piece = marker(),
      after = piece.getBoundingClientRect();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      piece.animate(
        [
          {
            transform:
              "translate(" +
              (before.left - after.left) +
              "px," +
              (before.top - after.top) +
              "px)",
          },
          {
            transform:
              "translate(" +
              (before.left - after.left) / 2 +
              "px," +
              ((before.top - after.top) / 2 - 9) +
              "px) scale(1.15)",
          },
          { transform: "none" },
        ],
        { duration: 155 / factor(), easing: "ease-out" },
      );
    beep(420 + 25 * k);
    await wait(170 / factor());
  }
  busy = false;
  $("#roll").disabled = false;
  $("#rules").disabled = false;
  if (staysInJail)
    return end(
      p.jailAttempts
        ? "çift atamadı. Hapiste bir deneme hakkı kaldı."
        : "çift atamadı. Bir sonraki sırasında serbest.",
    );
  log(
    (inJail ? "çift atıp hapisten çıktı · " : "zarda " + steps + " attı · ") +
      tiles[p.pos].name + (payout ? " · Başlangıç ödülü" : ""),
    s.id,
    payout,
  );
  land(payout);
}
function land(payout = 0) {
  const p = me();
  s.phase = "land";
  if (tiles[p.pos].type === "gift") s.pendingGift = drawGift();
  else delete s.pendingGift;
  if (p.pos === 0 && payout) s.startReward = payout;
  else delete s.startReward;
  if (tiles[p.pos].type === "chance") {
    const balance = chanceBalance();
    s.card = drawChanceCard(balance);
    s.cardAmount = chanceAmount(cards[s.card][2], balance);
  } else delete s.cardAmount;
  delete s.lot;
  if (tiles[p.pos].type === "chance" && random(4) === 0) {
    const lots = tiles.flatMap((t, i) =>
      !t.type && s.owner[i] === -1 ? [i] : [],
    );
    if (lots.length) s.lot = lots[random(lots.length)];
  }
  render();
  resolve();
}
function next() {
  delete s.rentReceipt;
  do {
    s.id = (s.id + 1) % s.players.length;
    if (s.id === 0) {
      if (s.limit && s.round >= s.limit) return results();
      s.round++;
      beginRound();
    }
  } while (me().out);
  if (!collectTurnLevy()) collectRegularInstallment();
}
function collectRegularInstallment() {
  if (me().prepaidInstallment) {
    delete me().prepaidInstallment;
    return collectBudgetInstallments();
  }
  if (me().loan)
    return requestPayment({
      amount: currentLoanDue(me()),
      title: me().loanLateFee ? "Kredi taksiti ve gecikme bedeli" : "Kredi taksiti",
      installment: true,
    });
  collectBudgetInstallments();
}
function collectBudgetInstallments() {
  const amount = (me().budgetLoans || []).reduce((sum, loan) => sum + budgetInstallment(loan), 0);
  if (amount)
    return requestPayment({ amount, title: "Özel bütçe kredisi taksiti", installment: "budget" });
  startTurn();
}
function startTurn() {
  s.phase = "roll";
  render();
  beep();
}
function results() {
  if (!s.goals) assignGoals();
  const finished = s.phase === "over";
  if (!finished) settleDiversityRewards();
  settleGoals();
  s.phase = "over";
  const ids = s.players
    .map((_, i) => i)
    .filter((i) => !s.players[i].out)
    .sort((a, b) => worth(b) - worth(a));
  const leaders = groupLeaders();
  const winners = leaders.length
    ? leaders
    : ids.filter((i) => worth(i) === worth(ids[0]));
  const ranking = [...winners, ...ids.filter((i) => !winners.includes(i))];
  const outcome = leaders.length
    ? leaders
        .map((id) =>
          beachCount(id) === 4
            ? "<p><b>" +
              s.players[id].name +
              " · Dört tatil bölgesini topladı!</b></p><div class=winningGroups>" +
              resorts
                .map(
                  (i) =>
                    '<span style="--stripe:#ff87b7">' +
                    tiles[i].name +
                    "</span>",
                )
                .join("") +
              "</div>"
            : "<p><b>" +
              s.players[id].name +
              " · " +
              completeGroups(id).length +
              ' tam grup</b></p><div class="winningGroups">' +
              completeGroups(id)
                .map(
                  (group) =>
                    '<span style="--stripe:' +
                    bands[group] +
                    '">' +
                    colorNames[group] +
                    "</span>",
                )
                .join("") +
              "</div>",
        )
        .join("")
    : ids.length === 1
      ? "<p>Ayakta kalan son oyuncu kazandı.</p>"
      : "<p>Tur sınırına ulaşıldı. En yüksek net servet kazandı.</p>";
  const sale = s.sale;
  delete s.sale;
  if (sale && sale.leader >= 0)
    s.lastSale = tiles[sale.i].name + " ihalesi · " + money(sale.bid);

  if (!finished)
    log(
      "Oyun bitti · " +
        winners.map((i) => s.players[i].name).join(" ve ") +
        (winners.length > 1 ? " zaferi paylaştı!" : " kazandı!"),
      -1,
    );
  render();
  show(
    winners.map((i) => s.players[i].name).join(" ve ") +
      (winners.length > 1 ? " zaferi paylaştı!" : " kazandı!"),
    (s.lastSale ? "<p>" + s.lastSale + "</p>" : "") +
      outcome +
      standings(ranking),
    [
      ["Tahtaya dön", close],
      ...(room.playing ? [] : [["Yeni oyun", openHall, true]]),
    ],
    "gift",
  );
}
$("#roll").onclick = lock(() =>
  ({ roll, end: next, over: results, land: resolve, payment: showPayment })[s.phase](),
);
function canOfferBail() {
  return s.phase === "roll" && !me().out && me().jailAttempts > 0;
}
function canPayBail() {
  return canOfferBail() && me().cash >= bailCost;
}
$("#bail").onclick = lock(() => {
  if (!canPayBail()) return;
  show(
    "Kefalet öde",
    `<p>${money(bailCost)} ödeyip hapisten hemen çıkarsın. Bu sırada normal şekilde zar atabilirsin.</p>`,
    [
      ["Vazgeç", close],
      ["Öde ve çık", () => {
        if (!canPayBail()) return;
        me().cash -= bailCost;
        me().jailAttempts = 0;
        endAction("kefalet ödeyip hapisten çıktı.", s.id, -bailCost);
      }, true],
    ],
    "jail",
  );
});
$("#build").onclick = lock(build);
$("#break").onclick = lock(() => {
  const list = tiles.flatMap((_, i) =>
    structures(i).length && s.owner[i] !== s.id && !allied(s.id, s.owner[i])
      ? [i]
      : [],
  );
  if (!me().rights)
    return info("Yıkım hakkın yok", "Bu hak sadece Şans kartlarından çıkar.");
  if (!list.length)
    return info(
      "Henüz hedef yok",
      "İttifak dışındaki rakiplerin yapı kurunca hakkını kullanabilirsin. Kalan hak: " +
        me().rights,
    );
  show(
    "Yıkım zamanı",
    "<p>Seçtiğin mülkte en son kurulan yapı yıkılır. Kalan hak: " +
      me().rights +
      "</p><select>" +
      list
        .map(
          (i) =>
            `<option value="${i}">${tiles[i].name} · ${projects[structures(i).at(-1)].name} · ${s.players[s.owner[i]].name}</option>`,
        )
        .join("") +
      "</select>",
    [
      ["Vazgeç", close],
      [
        "Binayı yık",
        () => {
          const i = +modal.querySelector("select").value;
          const removed = removeBuilding(i, structures(i).length - 1);
          me().rights--;
          endAction(
            me().name +
              " yıktı · " +
              tiles[i].name +
              " / " +
              projects[removed].name,
          );
          motion(
            document.querySelectorAll(".tile")[i],
            [
              { transform: "rotate(-6deg)" },
              { transform: "rotate(5deg) scale(.91)" },
              { transform: "rotate(-3deg)" },
              { transform: "none" },
            ],
            450,
          );
        },
        true,
      ],
    ],
    "hammer",
  );
});
function endAction(msg, id = s.id, amount = null, related = -1) {
  log(msg, id, amount, related);
  close();
  if (groupLeaders().length) return results();
  render();
  beep(740);
}
$("#trade").onclick = lock(trade);
const menu = $("#personal");
function positionMenu() {
  const r = $("#more").getBoundingClientRect();
  menu.style.right = Math.max(8, innerWidth - r.right) + "px";
  menu.style.bottom = Math.max(8, innerHeight - r.top + 8) + "px";
}
menu.addEventListener("beforetoggle", positionMenu);
window.addEventListener("resize", positionMenu);
$("#bank").onclick = lock(bank);
$("#mission").onclick = lock(mission);
setupTheme();
$("#sound").innerHTML = line(sound ? "sound" : "mute");
openHall();
setupRooms();
