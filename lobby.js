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
  $("#rounds").innerHTML = turnOptions(0);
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
      $("#entry").hidden ||
      !(
        s.started ||
        s.round > 1 ||
        s.phase !== "roll" ||
        s.players.some((p) => p.pos)
      ) ||
      s.phase === "over";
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

  function mode(kind) {
    const hosting = kind === "remote",
      joining = kind === "join";
    $("#entry").hidden = !!kind;
    $("#backline").hidden = !kind;
    $("#modeTitle").textContent = hosting
      ? "Oda kur"
      : joining
        ? "Odaya katıl"
        : "Tek bilgisayar";
    $("#localForm").hidden = kind !== "same";
    $("#network").hidden = !(hosting || joining);
    $(".chooseMap").hidden = joining;
    $("#resume").hidden = !!kind;
    if (!kind) refreshMap();
    if (hosting || joining) {
      if (!$("#nickname")) roomForm();
      $("#joinCode").parentElement.hidden = hosting;
      $("#joinRoom").hidden = hosting;
      $(".hostOptions").hidden = joining;
      $("#createRoom").hidden = joining;
      $("#roomHint").textContent = "";
      $("#network p").textContent = hosting
        ? "Haritayı, kişi sınırını ve tur sayısını seç. 3 renk grubunu veya 4 tatil bölgesini topla."
        : "Adını yaz ve davet kodunu kontrol et. Haritayı oda sahibi seçer.";
    }
  }
  for (const kind of ["same", "remote", "join"])
    $("#" + kind).onclick = () => mode(kind);
  $("#back").onclick = () => mode("");
  mode("");
  window.onhashchange = () => {
    if (
      !room.playing &&
      !modal.open &&
      !$("#hall").hidden &&
      location.hash.startsWith("#oda=")
    )
      openHall();
  };
  const invite = location.hash.match(/^#oda=([A-Z2-9]{12})$/i);
  if (invite) {
    mode("join");
    $("#joinCode").value = invite[1].toUpperCase();
    history.replaceState(null, "", location.pathname + location.search);
  }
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
      s.phase !== "over" &&
      (s.started ||
        s.round > 1 ||
        s.phase !== "roll" ||
        s.players.some((p) => p.pos)) &&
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
  resetRoundNotice();
  window.scrollTo(0, 0);
}
function playLocal() {
  leaveHall();
  s.started = true;
  render();
  if (!s.auction && groupLeaders().length) return results();
  if (s.auction) auction(s.auction.i);
  else if (s.sale) showSale();
  else if (s.pendingPayment) showPayment();
  else if (s.phase === "land") resolve();
}
