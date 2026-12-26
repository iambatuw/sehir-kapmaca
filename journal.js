// Entries are plain data so the host and every guest see the same history.
// Old saves contain just [message, player].
function log(
  message,
  player = s.id,
  amount = null,
  related = -1,
  kind = "move",
) {
  s.log.unshift([message, player, s.round, amount, related, kind]);
  if (s.log.length > 240) s.log.length = 240;
}
function journalRow([message, id, round, amount, related, kind], full = false) {
  const player = s.players[id];
  const entry = document.createElement("li");
  entry.className = "record";
  if (player) {
    entry.insertAdjacentHTML("afterbegin", pawn(id));
  } else {
    entry.insertAdjacentHTML("afterbegin", line("news"));
  }
  const body = document.createElement("span");
  if (player) {
    const name = document.createElement("b");
    name.textContent = player.name;
    body.append(name, " ");
    if (message.startsWith(player.name + " "))
      message = message.slice(player.name.length + 1);
  } else if (kind === "round") {
    const heading = document.createElement("b");
    heading.textContent = round + ". tur · ";
    body.append(heading);
  }
  body.append(message);
  entry.append(body);
  if (amount != null && amount !== 0) {
    const price = document.createElement("strong");
    price.className = amount < 0 ? "debit" : "credit";
    price.textContent =
      " " + (amount > 0 ? "+" : "−") + money(Math.abs(amount));
    entry.append(price);
  }
  if (!full) entry.title = entry.innerText || entry.textContent;
  return entry;
}
function fitJournal() {
  const list = $("#log");
  const bottom = list.getBoundingClientRect().bottom;
  let full = false;
  for (const row of list.children) {
    row.hidden = false;
    full = full || row.getBoundingClientRect().bottom > bottom + 1;
    row.hidden = full;
  }
}
let lastRecord = "";
function refreshJournal() {
  const recent = s.log.filter((e) => e[5] !== "balance").slice(0, 12);
  const key = JSON.stringify([recent, s.players.map((p) => p.name)]);
  if (lastRecord === key) return;
  lastRecord = key;
  const list = $("#log");
  list.replaceChildren(...recent.map((e) => journalRow(e)));
  list.scrollTop = 0;
  fitJournal();
  if (list.firstChild) {
    $("#announce").textContent = list.firstChild.textContent;
    motion(
      list.firstChild,
      [
        { opacity: 0.35, transform: "translateY(-4px)" },
        { opacity: 1, transform: "none" },
      ],
      220,
    );
  }
}
function openJournal() {
  const rounds = [...new Set(s.log.map((e) => e[2]).filter(Boolean))];
  show(
    "Oyun geçmişi",
    `<div class="filters"><select id="whichRound" aria-label="Tur"><option value="">Tüm turlar</option>${rounds.map((n) => `<option value="${n}">${n}. tur</option>`).join("")}</select>
 <select id="whichPlayer" aria-label="Oyuncu"><option value="">Herkes</option>${s.players.map((p, i) => `<option value="${i}">${p.name}</option>`).join("")}</select></div><ol id="timeline" tabindex="0"></ol>`,
  );
  modal.classList.add("journal");
  function update() {
    const list = $("#timeline"),
      round = $("#whichRound").value,
      id = $("#whichPlayer").value;
    list.replaceChildren();
    let previous = -1;
    for (const entry of s.log) {
      if (round && entry[2] !== Number(round)) continue;
      if (id && entry[1] !== Number(id) && entry[4] !== Number(id)) continue;
      if (entry[2] !== previous) {
        previous = entry[2];
        const heading = document.createElement("li");
        heading.className = "roundHeading";
        heading.textContent = previous ? previous + ". tur" : "Önceki kayıt";
        list.append(heading);
      }
      list.append(journalRow(entry, true));
    }
    if (!list.children.length) list.textContent = "Bu seçim için kayıt yok.";
    list.scrollTop = 0;
  }
  $("#whichRound").onchange = $("#whichPlayer").onchange = update;
  update();
}
new ResizeObserver(fitJournal).observe(document.getElementById("log"));
