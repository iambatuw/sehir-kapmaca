function openHall() {
  close();
  document.body.classList.add("inHall");
  $("#hall").hidden = false;
  $("main").hidden = true;
  let count = s.players.length;
  const saved = JSON.parse(pref("playerNames") || "[]");
  const names = aliases.map((a, i) => s.players[i]?.name || saved[i] || a);
  $("#seats").innerHTML = seatPicker(count);
  $("#seating").innerHTML = names
    .map(
      (_, i) =>
        `<label>${portrait(i)}<input aria-label="${i + 1}. oyuncu" maxlength="14" placeholder="${aliases[i]}"></label>`,
    )
    .join("");
  const inputs = [...document.querySelectorAll("#seating input")];
  inputs.forEach((input, i) => {
    input.value = names[i];
    input.onfocus = () => input.select();
  });
  $("#rounds").innerHTML = turnOptions(s.limit);
  function choose(n) {
    count = n;
    $("#tableError").textContent = "";
    document
      .querySelectorAll("#seats button")
      .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.count === n));
    inputs.forEach((input, i) => (input.parentNode.hidden = i >= n));
  }
  document
    .querySelectorAll("#seats button")
    .forEach((b) => (b.onclick = () => choose(+b.dataset.count)));
  choose(count);
  function refreshMap() {
    $("#cover").src = local ? "tekirdag.png" : "city.png";
    $("#cover").alt = (local ? "Tekirdağ" : "İstanbul") + " · Şehir Kapmaca";
    $("#resume").hidden =
      !(
        s.started ||
        s.round > 1 ||
        s.phase !== "roll" ||
        s.players.some((p) => p.pos)
      ) || s.phase === "over";
    $("#resume").textContent =
      "Devam et · " + s.players.length + " kişi · " + s.round + ". tur";
    $("#startLocal").textContent = $("#resume").hidden
      ? "Oyunu başlat"
      : "Yeni oyun başlat";
    for (const id of ["istanbul", "tekirdag"]) {
      const b = $("#" + id);
      b.setAttribute("aria-pressed", id === region);
      b.onclick = () => {
        if (region === id) return;
        region = id;
        local = id === "tekirdag";
        savePref("region", id);
        key = local ? "kapmaca-tekirdag-v1" : "sehir-kapmaca-v1";
        loadSave();
        cards = mapCards(local);
        mapNames(local).forEach((name, i) => {
          if (!tiles[i].type) tiles[i].name = name;
        });
        document.body.classList.toggle("coast", local);
        if ($("#night").firstChild) $("#night").innerHTML = nightView();
        if ($("#createRoom"))
          $("#createRoom").textContent =
            "Oda kur · " + (local ? "Tekirdağ" : "İstanbul");
        refreshMap();
      };
    }
  }
  refreshMap();
  $("#same").onclick = () => mode(false);
  $("#remote").onclick = () => mode(true);
  function mode(online) {
    $("#same").setAttribute("aria-pressed", !online);
    $("#remote").setAttribute("aria-pressed", online);
    $("#localForm").hidden = online;
    $("#network").hidden = !online;
    if (online && !$("#nickname")) roomForm();
  }
  mode(false);
  $("#resume").onclick = () => playLocal();
  $("#startLocal").onclick = () => {
    const players = inputs
      .slice(0, count)
      .map((input, i) => cleanName(input.value) || aliases[i]);
    if (
      new Set(players.map((n) => n.toLocaleLowerCase("tr-TR"))).size !== count
    ) {
      $("#tableError").textContent = "Her oyuncuya farklı bir ad verin.";
      return;
    }
    if (
      !$("#resume").hidden &&
      !confirm(
        "Bu haritadaki kayıtlı oyunun yerine yeni bir oyun başlatılsın mı?",
      )
    )
      return;
    savePref("playerNames", JSON.stringify(players));
    s = fresh(+$("#rounds").value, players);
    playLocal();
  };
}
function leaveHall() {
  document.body.classList.remove("inHall");
  $("#hall").hidden = true;
  $("main").hidden = false;
  balances = [];
  lastEvent = null;
  window.scrollTo(0, 0);
}
function playLocal() {
  leaveHall();
  s.started = true;
  render();
  if (s.auction) auction(s.auction.i);
  else if (s.sale) showSale();
  else if (s.phase === "land") resolve();
}
