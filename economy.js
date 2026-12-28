const projects = {
  home: {
    name: "Konut",
    cost: 600,
    rent: 400,
    income: 0,
    art: '<path fill="#ffe09c" d="M12 54V29l20-18 20 18v25Z"/><path fill="#ff7358" d="M5 28 32 5l27 23-5 7-22-18-22 18Z"/><path fill="#75dcfb" d="M26 54V37h12v17"/>',
  },
  firm: {
    name: "Şirket",
    cost: 950,
    rent: 260,
    income: 65,
    art: '<path fill="#65d6e5" d="M13 56V14l32-8v50Z"/><path fill="#6995e9" d="M45 56V22h11v34Z"/><path d="M21 22h4m8 0h4M21 32h4m8 0h4M21 42h4m8 0h4M6 56h54"/>',
  },
  factory: {
    name: "Fabrika",
    cost: 1250,
    rent: 230,
    income: 130,
    art: '<path fill="#fa8c5e" d="M42 42V6h10l3 36Z"/><path fill="#ffcb55" d="M5 56V30l18-11v12l16-12v12h20v25Z"/><path d="M13 40h5m8 0h5m8 16V41h11v15"/>',
  },
  mall: {
    name: "AVM",
    cost: 1600,
    rent: 600,
    income: 50,
    art: '<path fill="#7eddd5" d="M9 26h46v30H9Z"/><path fill="#ff7086" d="M12 9h40l8 17q-6 10-14 1-7 9-14 0-7 9-14 0-7 9-14-1Z"/><path fill="#fff1bc" d="M24 56V37h16v19Z"/><path d="M18 26l4-16m10 16V10m14 16-4-16"/>',
  },
  hotel: {
    name: "Otel",
    cost: 1950,
    rent: 900,
    income: 0,
    art: '<path fill="#f9abbe" d="M12 56V15h40v41Z"/><path fill="#fee089" d="M7 15h50V6H7Z"/><path d="M21 23h3m7 0h3m7 0h3M21 32h3m7 0h3m7 0h3"/><path fill="#ffe093" d="M25 56V43h14v13Z"/>',
  },
  cafe: {
    name: "Kafe",
    cost: 900,
    rent: 130,
    income: 105,
    art: '<path fill="#f5ba83" d="M10 26h44v29H10z"/><path fill="#fa746a" d="M14 11h36l8 15H6z"/><path d="M20 12l-4 13m16-13v13m12-13 4 13"/><path fill="#fff1c3" d="M16 34h13v9H16zm21 0h11v21H37z"/>',
  },
  clinic: {
    name: "Klinik",
    cost: 1450,
    rent: 390,
    income: 120,
    art: '<rect fill="#c5f3eb" x="9" y="12" width="46" height="44" rx="4"/><path fill="#ff6f7b" d="M29 18h6v7h7v6h-7v7h-6v-7h-7v-6h7z"/><path fill="#62c4c3" d="M24 44h16v12H24z"/><path d="M32 44v12"/>',
  },
  stadium: {
    name: "Stadyum",
    cost: 1900,
    rent: 650,
    income: 110,
    art: '<path fill="#81cafa" d="M7 30v12c0 8 11 15 25 15s25-7 25-15V30"/><ellipse fill="#69d58d" cx="32" cy="30" rx="25" ry="15"/><path fill="#b9f396" d="M19 23h26v14H19z"/><path d="M32 23v14M14 44v6m9-3v7m9-6v8m9-9v7m9-10v6"/>',
  },
};
const buildingLimit = 3;
const diversityRewards = [
  { types: 4, cash: 350 },
  { types: 6, cash: 550 },
  { types: Object.keys(projects).length, cash: 800 },
];
const structures = (i) => s.buildings[i];
const buildingTypes = (id) => new Set(owned(id).flatMap(structures));
function nextDiversityReward(id) {
  return diversityRewards[s.players[id].diversityTier ?? 0];
}
function settleDiversityRewards() {
  if (room.playing && room.seat !== 0) return;
  s.players.forEach((p, id) => {
    if (p.out || !nextDiversityReward(id)) return;
    const types = buildingTypes(id).size;
    let payout = 0;
    for (let reward = nextDiversityReward(id); reward && types >= reward.types; reward = nextDiversityReward(id)) {
      p.diversityTier = (p.diversityTier ?? 0) + 1;
      payout += reward.cash;
    }
    if (!payout) return;
    p.cash += payout;
    log("yapı çeşitliliği ödülü aldı.", id, payout);
  });
}
function diversityProgress(id) {
  const reward = nextDiversityReward(id);
  return reward
    ? `${buildingTypes(id).size}/${reward.types} farklı yapı türü · Sıradaki ödül ${money(reward.cash)}`
    : "Tüm yapı çeşitliliği ödülleri alındı.";
}
// Existing saves use the original per-building values until the next purchase.
const legacyCosts = {
  home: 500,
  firm: 650,
  factory: 900,
  mall: 1050,
  hotel: 1200,
  cafe: 850,
  clinic: 1350,
  stadium: 1750,
};
function buildingValues(i) {
  return structures(i).map(
    (k, n) => s.investments?.[i]?.[n] ?? legacyCosts[k] ?? projects[k].cost,
  );
}
function removeBuilding(i, index) {
  const [kind] = structures(i).splice(index, 1);
  s.investments?.[i]?.splice(index, 1);
  return kind;
}
const propertyValue = (i) =>
  tiles[i].price + resourceValue(i) + buildingValues(i).reduce((sum, v) => sum + v, 0);
const resourceNames = { boron: "Bor", oil: "Petrol" };
function resourceValue(i) {
  return s.resources?.[i] ? Math.round(tiles[i].price * 0.08) : 0;
}
const summary = (i) =>
  tiles[i].resort
    ? "Tatil bölgesi"
    : structures(i)
        .map((k) => projects[k].name)
        .join(" · ") || "Boş arsa";
const partner = (id) =>
  s.pacts.find((pair) => pair.includes(id))?.find((i) => i !== id);
const allianceWealthLimit = 9000;
const allianceRentLimit = 150;
const strongPlayer = (id) => worth(id) >= allianceWealthLimit || completeGroups(id).length > 0;
const strongPair = (a, b) => strongPlayer(a) && strongPlayer(b);
const allied = (a, b) => b >= 0 && partner(a) === b && !strongPair(a, b);
function rentDue(i, visitor) {
  const amount = Math.round(rent(i));
  return allied(visitor, s.owner[i])
    ? amount - Math.min(Math.floor(amount / 2), allianceRentLimit)
    : amount;
}
const pactIcon = () =>
  svg(
    '<path stroke="currentColor" stroke-width="6" d="M35 22l4-4a12 12 0 0 1 17 17L45 46a12 12 0 0 1-17-17m1 13-4 4A12 12 0 0 1 8 29l11-11a12 12 0 0 1 17 17"/>',
  );
const normalLoanRate = 9;
const interestEvents = {
  rates: { min: 12, max: 22, legacy: 18 },
  rateSpike: { min: 28, max: 40, legacy: 28 },
  relief: { min: 2, max: 8, legacy: 5 },
};
const happenings = {
  rates: ["Faizler yükseldi", "", "tax"],
  rateSpike: ["Faiz şoku", "", "tax"],
  relief: ["Faiz indirimi", "", "firm"],
  vacation: [
    "Bayram tatili",
    "Tatil bölgelerinde bu tur kira 150 ₺ yerine 300 ₺.",
    "resort",
  ],
  tax: [
    "Vergi kesintisi",
    "Yalnızca sırası gelen oyuncu vergi öder. Net servetin 10.000 ₺ üzerindeki kısmına ek vergi uygulanır.",
    "tax",
  ],
  quake: [
    "Hafif sarsıntı",
    "Sırası gelen oyuncunun her yapısı için 100 ₺ onarım masrafı çıktı. Ödeme eldeki nakitle sınırlı.",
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
  bonus: [
    "Belediye desteği",
    "Çorlu Belediye Başkanı Ahmet Sarıkurt oyun içinde aktif oyuncuların her birine 350 ₺ destek verdi.",
    "gift",
  ],
  corluSupport: [
    "Çorlu’dan destek · Ahmet Sarıkurt",
    "Çorlu Belediye Başkanı Ahmet Sarıkurt’un oyun içi destek olayı. Oyunda kalan herkese 500 ₺ yatırıldı.",
    "gift",
  ],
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
  robbery: [
    "Gece gaspı",
    "Sırası gelen oyuncu gece yürüyüşünde bıçakla tehdit edilip gasp edildi. En fazla 400 ₺ kaybeder.",
    "jail",
  ],
  extortion: [
    "Gece yolunda haraç",
    "Sırası gelen oyuncudan gece yürüyüşünde zorla içki parası aldılar. En fazla 250 ₺ kaybeder.",
    "jail",
  ],
  lostWallet: [
    "Gece otobüsünde kayıp cüzdan",
    "Gece otobüsünde cüzdan kayboldu. Olay başladığında sırası gelen oyuncu en fazla 150 ₺ kaybeder.",
    "tax",
  ],
  streetPosers: [
    "Mahalle artistleri",
    "Mahalle artistleri sırası gelen oyuncuyu darp edip ‘mahalle aidatı’ aldı. En fazla 300 ₺ kaybeder.",
    "jail",
  ],
  sidewalkScuffle: [
    "Tipli gençlerle arbede",
    "Sırası gelen oyuncu köşe başındaki tipli gençlerle arbedeye karıştı. En fazla 150 ₺ kaybeder.",
    "jail",
  ],
  fakeValet: [
    "Korsan vale",
    "Sahte vale sırası gelen oyuncudan ‘VIP otopark’ parası alıp kayboldu. En fazla 200 ₺ kesilir.",
    "tax",
  ],
  religiousBudget: [
    "Diyanet ek bütçe istedi",
    "Diyanet İşleri Başkanlığı sırası gelen oyuncudan 200 ₺ istedi. Nakdi yetmezse elindeki kadar ödeyebilir veya özel bütçe kredisi alabilir.",
    "tax",
  ],
  weddingGuest: [
    "Yanlış düğün, doğru takı",
    "Bir oyuncu yanlışlıkla düğüne girdi. Damadın kuzeni sanıp yakasına 500 ₺ taktılar.",
    "gift",
  ],
  danceContest: [
    "Halay birincisi",
    "Ekmek almaya çıkan bir oyuncu mahalle şenliğinde halaya karıştı ve 350 ₺ yarışma ödülü kazandı.",
    "gift",
  ],
  lostCat: [
    "Kayıp kedi seni buldu",
    "Bir kedi bir oyuncunun peşine takıldı. Kayıp ilanındaki kedi çıkınca oyuncu 250 ₺ ödül aldı.",
    "gift",
  ],
  rakiMoney: [
    "Rakı parası",
    "Sokakta yürürken biri eline 100 ₺ sıkıştırdı. «Benden sana rakı parası.»",
    "gift",
  ],
  flooding: [
    "Su baskını",
    "Sırası gelen oyuncunun yapı bulunan her mülkü için 150 ₺ onarım masrafı çıktı. Ödeme eldeki nakitle sınırlı.",
    "hammer",
  ],
  streetFest: [
    "Mahalle şenliği",
    "Kafe ve stadyumların bu tur işletme geliri iki katına çıktı.",
    "cafe",
  ],
  healthDrive: [
    "Sağlık kampanyası",
    "Klinik başına 200 ₺ destek verildi. Bu tur kliniklerin kiraya katkısı iki katına çıktı ve yeni klinik inşaatı 250 ₺ indirimli.",
    "clinic",
  ],
  buildingCollapse: [
    "Yerel deprem",
    "Depremin merkezindeki mülkte bir yapı yıkıldı.",
    "hammer",
  ],
  resourceDiscovery: [
    "Yeni kaynak bulundu",
    "Sahipli bir şehirde bulunan kaynak arsa değerini %8 artırdı.",
    "gift",
  ],
};
const surpriseRewards = {
  weddingGuest: 500,
  danceContest: 350,
  lostCat: 250,
  rakiMoney: 100,
};
const sharedRoundRewards = { bonus: 350, corluSupport: 500 };
const turnLevies = {
  robbery: 400,
  extortion: 250,
  lostWallet: 150,
  streetPosers: 300,
  fakeValet: 200,
  religiousBudget: 200,
  sidewalkScuffle: 150,
};
function currentInterestRate() {
  const event = interestEvents[s.event];
  return event ? (s.interestRate ?? event.legacy) : normalLoanRate;
}
function eventDetails() {
  const details = happenings[s.event];
  if (s.event === "buildingCollapse" && s.collapse)
    return [`${tiles[s.collapse.i].name} depremi`, details[1], details[2]];
  if (!interestEvents[s.event]) return details;
  const [title, , picture] = details;
  const rate = currentInterestRate();
  return [title, `Bu tur faiz %${rate}. Kredi taksiti ${money(installmentAtRate(rate))}.`, picture];
}
function eventCashMessage(row) {
  const name = s.players[row.id].name;
  if (row.eventCash > 0) return `${name} ${money(row.eventCash)} kazandı.`;
  if (row.eventCash < 0) return `${name} ${money(-row.eventCash)} kaybetti.`;
  return `${name} için kesinti yapılmadı.`;
}
function eventCashRows() {
  return (s.statement || []).filter((row) => row.eventCash !== undefined);
}
function eventCashSummary() {
  const rows = eventCashRows();
  const row = rows.find((entry) => entry.id === s.id) ?? rows.at(-1);
  return row ? eventCashMessage(row) : "";
}
function eventOutcome() {
  if (s.event === "resourceDiscovery" && s.discovery) {
    const { id, i, kind } = s.discovery;
    return `${s.players[id].name} adlı oyuncunun ${tiles[i].name} mülkünde ${resourceNames[kind].toLocaleLowerCase("tr-TR")} bulundu. Mülk ${money(resourceValue(i))} değer kazandı.`;
  }
  if (s.event !== "buildingCollapse" || !s.collapse) return eventCashSummary();
  const { id, i, kind } = s.collapse;
  return `${s.players[id].name} adlı oyuncunun ${tiles[i].name} mülkündeki ${projects[kind].name} yıkıldı.`;
}
function stamp(key) {
  return key === "resort" ? resortIcon : icons[key] || svg(projects[key].art);
}
function income(k) {
  if (k === "factory" && s.event === "crisis") return 0;
  const doubled =
    (k === "factory" && s.event === "export") ||
    (s.event === "streetFest" && (k === "cafe" || k === "stadium"));
  return (
    projects[k].income * (doubled ? 2 : 1) +
    (k === "mall" && s.event === "fair" ? 250 : 0) +
    (k === "clinic" && s.event === "healthDrive" ? 200 : 0)
  );
}
function contribution(k) {
  const doubled =
    (k === "hotel" && s.event === "holiday") ||
    (k === "mall" && s.event === "fair") ||
    (k === "clinic" && s.event === "healthDrive");
  return projects[k].rent * (doubled ? 2 : 1);
}
const buildingCostStep = 300;
function cost(k, i) {
  const location = (tiles[i].price - 500) / 4;
  const stage = buildingCostStep * structures(i).length;
  return (
    projects[k].cost +
    location +
    stage -
    (k === "firm" && s.event === "grant" ? 150 : 0) -
    (k === "clinic" && s.event === "healthDrive" ? 250 : 0) -
    (me().giftBuildVoucher ? giftBuildingDiscount : 0)
  );
}
function roundEventChoices() {
  const eligible = Object.keys(happenings).filter(
    (k) =>
      k !== "legacy" &&
      k !== "buildingCollapse" &&
      k !== "resourceDiscovery" &&
      k !== "corluSupport" &&
      k !== "bonus" &&
      (k !== s.event || k === "rates") &&
      (s.round > 1 || ["rush", "grant"].includes(k)),
  );
  return eligible.flatMap((event) =>
    Array(event === "rates" ? 6 : ["relief", "rateSpike", "rakiMoney"].includes(event) ? 1 : 2).fill(event),
  );
}
function epicenterWeight(i) {
  const density = 15 * Math.min(2, structures(i).length - 1);
  const value = Math.min(30, Math.floor(Math.max(0, propertyValue(i) - 2000) / 100));
  return 100 + density + value;
}
function rollBuildingCollapse() {
  const cities = s.owner.flatMap((id, i) =>
    id >= 0 && !s.players[id].out && structures(i).length ? [{ id, i }] : [],
  );
  if (!cities.length) return;
  const wealth = s.players.map((_, id) => worth(id));
  const richest = Math.max(...cities.map(({ id }) => wealth[id]));
  let total = 0;
  const thresholds = cities.map(({ id, i }) => {
    total += epicenterWeight(i) * (wealth[id] === richest ? 5 : 4);
    return total;
  });
  const draw = random(total);
  const { id, i } = cities[thresholds.findIndex((limit) => draw < limit)];
  return { id, i, kind: removeBuilding(i, random(structures(i).length)) };
}
function discoverResource() {
  const cities = s.owner.flatMap((id, i) =>
    id >= 0 && !s.players[id].out && !tiles[i].resort && !tiles[i].type && !s.resources?.[i] ? [i] : [],
  );
  if (!cities.length) return;
  const i = cities[random(cities.length)];
  const kind = random(2) === 0 ? "boron" : "oil";
  s.resources ??= {};
  s.resources[i] = kind;
  return { id: s.owner[i], i, kind };
}
function municipalSupportRounds(limit) {
  return limit ? [0.25, 0.55, 0.85].map((fraction) => Math.ceil(limit * fraction)) : [5, 11, 18];
}
function beginRound() {
  const choices = roundEventChoices();
  const scheduledSupport = municipalSupportRounds(s.limit).includes(s.round);
  const rare = s.round > 1 && !scheduledSupport ? random(100) : -1;
  s.collapse = rare === 0 && s.event !== "buildingCollapse" ? rollBuildingCollapse() : undefined;
  s.discovery = rare === 1 ? discoverResource() : undefined;
  const corluSupport = rare === 2 && s.event !== "corluSupport";
  s.event = scheduledSupport ? "bonus" : s.collapse ? "buildingCollapse" :
    s.discovery ? "resourceDiscovery" : corluSupport ? "corluSupport" : choices[random(choices.length)];
  const interest = interestEvents[s.event];
  if (interest) s.interestRate = interest.min + random(interest.max - interest.min + 1);
  else delete s.interestRate;
  const reward = surpriseRewards[s.event];
  const sharedReward = sharedRoundRewards[s.event] || 0;
  // The round can start on an eliminated seat before next() advances to the first player.
  const firstPlayer = s.players.findIndex((p, id) => id >= s.id && !p.out);
  s.statement = [];
  s.players.forEach((p, id) => {
    if (p.out) return;
    const properties = owned(id);
    const assets = properties.flatMap(structures);
    const payout = id === firstPlayer ? reward || 0 : 0;
    const revenue = assets.reduce((n, k) => n + income(k), 0) + payout;
    let levy = 0;
    if (id === firstPlayer && s.event === "tax") levy = roundTax(id);
    if (id === firstPlayer && s.event === "quake") levy = Math.min(p.cash, 100 * assets.length);
    if (id === firstPlayer && s.event === "flooding")
      levy = Math.min(
        p.cash,
        150 * properties.filter((i) => structures(i).length > 0).length,
      );
    const cash = revenue - levy + sharedReward;
    p.cash += cash;
    const row = { id, revenue, levy, installment: 0, cash };
    if (turnLevies[s.event] && id === firstPlayer)
      row.turnLevyCharged = false;
    if (payout) row.eventCash = payout;
    if (levy) row.eventCash = -levy;
    if (sharedReward) row.eventCash = sharedReward;
    if (s.event === "healthDrive" || s.event === "fair" || s.event === "streetFest" || s.event === "export") {
      const extraIncome = assets.reduce((total, kind) => total + income(kind) - projects[kind].income, 0);
      if (extraIncome) row.eventCash = extraIncome;
    }
    s.statement.push(row);
    if (cash) log("tur başı hesap hareketi", id, cash, -1, "balance");
  });
  const [title, text] = eventDetails();
  const outcome = eventOutcome();
  log(
    title + " · " + text + (outcome ? " " + outcome : ""),
    -1,
    null,
    -1,
    "round",
  );
}
function roundTax(id) {
  const cash = Math.max(0, s.players[id].cash);
  if (cashStrapped(id)) return Math.floor(cash * 0.10);
  const cashTax = Math.min(cash, 8000) * 0.08 +
    Math.min(Math.max(0, cash - 8000), 5000) * 0.10 +
    Math.max(0, cash - 13000) * 0.12;
  const wealthTax = Math.min(Math.max(0, worth(id) - 10000) * 0.10, cash * 0.15);
  return Math.floor(cashTax + wealthTax);
}
function collectTurnLevy() {
  const amount = turnLevies[s.event];
  if (!amount) return;
  const row = s.statement?.[0];
  if (row?.id !== s.id || s.statement.some((entry) => entry.turnLevyCharged || entry.budgetCharged)) return;
  if ((row?.turnLevyCharged ?? row?.budgetCharged) !== false) return;
  settleGoals();
  if (s.event === "religiousBudget" && me().cash < amount) {
    requestPayment({ amount, title: "Diyanet ek bütçe kesintisi", budgetLevy: true });
    return true;
  }
  const levy = Math.min(me().cash, amount);
  applyTurnLevy(levy);
}
function applyTurnLevy(levy) {
  const row = s.statement.find((entry) => entry.id === s.id);
  row.turnLevyCharged = true;
  row.eventCash = -levy;
  row.levy += levy;
  row.cash -= levy;
  me().cash -= levy;
  if (levy) log(happenings[s.event][0] + " · kesinti", s.id, -levy);
}
function bulletin() {
  const [title, text, picture] = eventDetails();
  show(
    title,
    `<p>${text}</p><table><thead><tr><th>Oyuncu</th><th>Gelir</th><th>Kesinti</th><th>Taksit</th><th>Net</th></tr></thead><tbody>${s.statement.map(({ id, revenue, levy, installment = 0, cash }) => `<tr><td>${dot(id)} ${s.players[id].name}</td><td>${money(revenue + (sharedRoundRewards[s.event] || 0))}</td><td>${money(levy)}</td><td>${money(installment)}</td><td>${money(cash)}</td></tr>`).join("")}</tbody></table>`,
    undefined,
  );
  modal.insertAdjacentHTML("afterbegin", stamp(picture));
  if (s.collapse || s.discovery) {
    const result = document.createElement("p");
    result.textContent = eventOutcome();
    modal.querySelector("table").before(result);
  }
  const rows = eventCashRows();
  if (rows.length) {
    const outcomes = document.createElement("ul");
    for (const row of rows) {
      const item = document.createElement("li");
      item.textContent = eventCashMessage(row);
      outcomes.append(item);
    }
    modal.querySelector("table").before(outcomes);
  }
  modal.classList.add("report");
}
function motion(element, frames, ms = 500) {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    element.animate(frames, { duration: ms, easing: "ease-out" });
}
let lastEvent;
function showEvent() {
  const [title, text, picture] = eventDetails();
  const b = $("#event");
  b.innerHTML =
    stamp(picture) +
    "<span><b>" +
    title +
    "</b><small>" +
    text +
    "</small><small class=\"event-cash\"></small></span><strong>›</strong>";
  const outcome = b.querySelector(".event-cash");
  outcome.textContent = eventOutcome();
  outcome.hidden = !outcome.textContent;
  b.onclick = lock(bulletin);
  if (lastEvent !== s.round + s.event) {
    motion(b, [
      { opacity: 0, transform: "translateY(18px)" },
      { opacity: 1, transform: "none" },
    ]);
    if (s.event === "quake" || s.event === "buildingCollapse")
      motion(
        $("#board"),
        [0, -4, 5, -4, 4, -2, 1, 0].map((x) => ({
          transform: "translateX(" + x + "px)",
        })),
        390,
      );
    if (["fair", "export"].includes(s.event) || surpriseRewards[s.event] || sharedRoundRewards[s.event])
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
function canBuildHere(i = me().pos) {
  return (
    (s.phase === "roll" || s.phase === "end") &&
    !me().out &&
    me().builtRound !== s.round &&
    i === me().pos &&
    s.owner[i] === s.id &&
    !tiles[i].type &&
    !tiles[i].resort &&
    !s.liens?.[i] &&
    structures(i).length < buildingLimit
  );
}
function build(i = me().pos) {
  if (!canBuildHere(i))
    return info(
      "Yapı kur",
      `Her sıranda bir yapı kurabilirsin. Üzerinde durduğun ipoteksiz mülk sana ait olmalı ve en fazla ${buildingLimit} yapı alır. Tatil bölgelerinde inşaat yapılamaz.`,
    );
  const actor = s.id;
  const heldTypes = buildingTypes(actor);
  show(
    "İnşa et",
    `<p><b>${tiles[i].name}</b> · ${structures(i).length}/${buildingLimit} yapı</p>
 <p>${diversityProgress(actor)}</p>
 ${me().giftBuildVoucher ? `<p>Ödül Kutusu indirimi · ${money(giftBuildingDiscount)}</p>` : ""}
 <div id="tip"></div><p id="existing"></p><div id="catalog"></div><p id="preview"></p>`,
    [
      ["Vazgeç", close],
      ["İnşa et", purchase, true],
    ],
  );
  modal.classList.add("builder");
  let selected;
  function refresh() {
    if (!selected || cost(selected, i) > me().cash)
      selected = Object.keys(projects).find((k) => cost(k, i) <= me().cash);
    $("#tip").innerHTML = specialty(i);
    $("#existing").textContent =
      structures(i).length + 1 + ". yapı · Nakit " + money(me().cash);
    $("#catalog").innerHTML = Object.entries(projects)
      .map(
        ([k, v]) =>
          `<button data-kind="${k}" aria-pressed="${k === selected}" ${me().cash < cost(k, i) ? "disabled" : ""}>${stamp(k)}<span>${v.name}<small>${heldTypes.has(k) ? "" : "Yeni tür · "}Kira +${money(rent(i, k) - rent(i))}${v.income ? " · Tur başına " + money(v.income) : ""}</small></span><b>${money(cost(k, i))}</b></button>`,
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
    const milestone = nextDiversityReward(actor);
    const unlocksReward = milestone && selected && !heldTypes.has(selected) &&
      heldTypes.size + 1 === milestone.types;
    $("#preview").textContent = selected
      ? "Bu tur kira " +
        money(rent(i)) +
        " → " +
        money(rent(i, selected)) +
        " • Kalan " +
        money(me().cash - cost(selected, i) + (unlocksReward ? milestone.cash : 0)) +
        (unlocksReward ? " · Çeşitlilik ödülü +" + money(milestone.cash) : "")
      : "Konut için " + money(cost("home", i) - me().cash) + " daha gerekiyor.";
  }
  function purchase() {
    if (!selected || s.id !== actor || !canBuildHere(i)) return;
    const amount = cost(selected, i);
    if (amount > me().cash) return refresh();
    s.investments ??= {};
    s.investments[i] = [...buildingValues(i), amount];
    structures(i).push(selected);
    delete me().giftBuildVoucher;
    me().builtRound = s.round;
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
  refresh();
}
function pact() {
  const ally = partner(s.id);
  const terms =
    `<p>Ortakların kirada en fazla ${money(allianceRentLimit)} indirimi ve birbirine karşı yıkım koruması var. Net serveti en az ${money(allianceWealthLimit)} olan veya bir renk grubunu tamamlayan oyuncu güçlü sayılır. İki güçlü oyuncu ittifak kuramaz. Mevcut bir ittifakta ikisi de güçlenirse avantajlar askıya alınır.</p>`;
  if (ally !== undefined)
    return show(s.players[ally].name + " ile ittifak", terms +
      (allied(s.id, ally) ? "" : "<p>İkiniz de güçlü olduğunuz için ittifak avantajları askıda.</p>"), [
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
    i !== s.id && !p.out && partner(i) === undefined && !strongPair(s.id, i) ? [i] : [],
  );
  if (!ids.length) return show("İttifak", "<p>Şu anda davet edebileceğin oyuncu yok.</p>" + terms);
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
          if (!ids.includes(id) || strongPair(s.id, id)) return;
          show(
            s.players[id].name + ", karar senin",
            "<p>" + me().name + " seni ittifaka davet etti.</p>" + terms,
            [
              ["Reddet", close],
              [
                "Kabul et",
                () => {
                  if (s.players[id].out || partner(id) !== undefined ||
                      partner(s.id) !== undefined || strongPair(s.id, id)) return;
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

let noticeTurn, noticedInstallment, onlineNoticeRound, noticeTimer;
function resetRoundNotice() {
  noticeTurn = noticedInstallment = onlineNoticeRound = undefined;
  clearTimeout(noticeTimer);
  $("#roundNotice").hidden = true;
}
function showRoundNotice() {
  const box = $("#roundNotice");
  const turn = `${s.round}-${s.id}`;
  if (noticeTurn !== turn || s.phase === "over") {
    noticeTurn = turn;
    clearTimeout(noticeTimer);
    box.hidden = true;
  }
  if (s.phase === "over") return;
  const p = me();
  const paid = p.payment?.round === s.round && noticedInstallment !== turn;
  const seenRound = room.playing ? onlineNoticeRound : s.roundNoticeSeen;
  const special =
    seenRound !== s.round &&
    (interestEvents[s.event] || s.event === "vacation" || sharedRoundRewards[s.event] || s.collapse || s.discovery ||
      surpriseRewards[s.event] || turnLevies[s.event]);
  if (!paid && !special) return;
  if (paid) noticedInstallment = turn;
  if (special) {
    if (room.playing) onlineNoticeRound = s.round;
    else s.roundNoticeSeen = s.round;
  }
  const [title, text] = eventDetails();
  box.innerHTML =
    (special
      ? "<b>" + title + "</b><span data-event-notice></span>"
      : "") +
    (paid
      ? "<b>" +
        p.name +
        " · −" +
        money(p.payment.paid) +
        " kredi taksiti</b>" +
        (p.periods ? p.periods + " taksit kaldı." : "Kredi kapandı.")
      : "");
  if (special)
    box.querySelector("[data-event-notice]").textContent = [text, eventOutcome()].filter(Boolean).join(" ");
  box.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (box.hidden = true), 4400);
}
