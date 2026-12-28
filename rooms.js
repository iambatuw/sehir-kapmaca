// One peer owns the match. Guests send choices, never game state or markup.
const room = {
  playing: false,
  seat: 0,
  code: "",
  seats: [],
  revision: 0,
  path: [],
  shared: false,
  waiting: false,
};
const symbols = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const codeOf = (n) =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(n)),
    (x) => symbols[x % 32],
  ).join("");
const cleanName = (v) =>
  String(v || "")
    .replace(/[<>&"'\x00-\x1f]/g, "")
    .trim()
    .slice(0, 14);
const send = (c, data) => {
  if (c?.open) c.send(JSON.stringify(data));
};
const broadcast = (data) =>
  room.seats.slice(1).forEach((x) => send(x.link, data));
function exitRoom() {
  room.leaving = true;
  room.stopRelay?.();
  room.peer?.destroy();
  location.reload();
}
function roomError(message) {
  if (room.leaving || room.error) return;
  room.error = true;
  clearTimeout(room.timer);
  room.stopRelay?.();
  room.peer?.destroy();
  show(
    "Oda bağlantısı",
    "<p>" + message + "</p>",
    [
      ["Yerel oyuna dön", exitRoom],
      [
        "Tekrar dene",
        () => {
          sessionStorage.setItem("retryRoom", room.seat ? room.code : "create");
          location.reload();
        },
        true,
      ],
    ],
    "",
    true,
  );
}
function roomForm() {
  $("#network").innerHTML =
    `<p>2–6 kişi farklı bilgisayarlardan oynayabilir. Oda kur veya arkadaşının kodunu gir.</p>
 <label>Adın<input id="nickname" maxlength="14" placeholder="Oyuncu adı"></label>
 <label>Oda kodu<input id="joinCode" maxlength="14" placeholder="12 karakter"></label>
 <p id="roomHint" role="alert"></p>
 <button id="joinRoom" class="gold">Kodla katıl</button>
 <div class="hostOptions"><label>Oda kapasitesi<select id="capacity">${[2, 3, 4, 5, 6].map((n) => '<option value="' + n + '" ' + (n === 6 ? "selected" : "") + ">" + n + " kişi</option>").join("")}</select></label>
 <label>Oyun süresi<select id="roomLimit">${turnOptions(0)}</select></label></div>
 <button id="createRoom">Oda kur · ${local ? "Tekirdağ" : "İstanbul"}</button>
 <small>Oda sahibi sekmesini açık tutmalı. Gerekirse şifreli aktarım kullanılır. Kodu yalnızca arkadaşlarınla paylaş.</small>`;
  $("#nickname").value = pref("onlineName") || "";
  $("#joinCode").oninput = (e) =>
    (e.target.value = e.target.value.toUpperCase().replace(/[^A-Z2-9]/g, ""));
  $("#nickname").onkeydown = $("#joinCode").onkeydown = (e) => {
    if (e.key === "Enter" && !e.repeat) connectRoom($("#joinRoom").hidden);
  };
  $("#joinRoom").onclick = () => connectRoom(false);
  $("#createRoom").onclick = () => connectRoom(true);
}
function connectRoom(host) {
  const name = cleanName($("#nickname").value);
  const code = host ? codeOf(12) : $("#joinCode").value.trim().toUpperCase();
  if (!name || !/^[A-Z2-9]{12}$/.test(code))
    return ($("#roomHint").textContent = !name
      ? "Bir oyuncu adı yaz."
      : "12 karakterli oda kodunu kontrol et.");
  savePref("onlineName", name);
  room.seat = host ? 0 : -1;
  room.code = code;
  room.capacity = Number($("#capacity").value);
  room.limit = Number($("#roomLimit").value);
  show(
    "Bağlanıyor…",
    '<p id="linkStatus">' +
      (host ? "Oda hazırlanıyor…" : "Oda sahibine bağlanılıyor…") +
      "</p>",
    [["Vazgeç", exitRoom]],
    "",
    true,
  );
  room.timer = setTimeout(
    () =>
      roomError(
        host
          ? "Oda açılamadı. Ağın WebSocket bağlantısına izin verdiğini kontrol et."
          : "Oda yanıt vermedi. İkiniz de sayfayı yenileyip yeni davet bağlantısını kullanın. Oda sahibi sekmesini açık tutmalı.",
      ),
    24000,
  );

  let started = false,
    fallback = false;
  function hostReady() {
    if (started || room.error || room.leaving) return;
    started = true;
    clearTimeout(room.timer);
    room.seats = [{ name }];
    lobby();
  }
  function backup() {
    if (host || fallback || started || room.error || room.leaving) return;
    fallback = true;
    room.peer?.destroy();
    if ($("#linkStatus"))
      $("#linkStatus").textContent =
        "Doğrudan bağlantı kurulamadı. Şifreli aktarım deneniyor…";
    relay(false, code, guestReady);
  }
  if (host) relay(true, code, hostReady);
  else setTimeout(backup, 4500);
  if (!window.Peer || !window.RTCPeerConnection) return backup();
  const id = "sehir-kapmaca-v13-" + code;
  try {
    const peer = (room.peer = new Peer(host ? id : undefined, {
      secure: true,
    }));
    peer.on("error", backup);
    peer.on("disconnected", () => {
      if (!peer.destroyed && !room.error && !room.leaving && !fallback)
        peer.reconnect();
    });
    if (host) peer.on("connection", admit);
    peer.once("open", () => {
      if (host) return hostReady();
      if (fallback) return;
      const c = peer.connect(id, { reliable: true });
      c.on("error", backup);
      c.on("open", () => {
        if (!fallback) guestReady(c);
      });
    });
  } catch {
    backup();
  }
  function guestReady(c) {
    if (started || room.leaving || room.error) return;
    started = true;
    room.link = c;
    const join = () =>
      send(c, {
        type: "join",
        name,
        token: sessionStorage.getItem("seat-" + code) || pref("seat-" + code),
      });
    if (c.open) join();
    else c.on("open", join);
    c.on("data", (raw) => {
      if (typeof raw !== "string" || raw.length > 200000) return;
      try {
        const msg = JSON.parse(raw);
        if (JSON.stringify(msg).includes("<")) return;
        if (msg.type === "deny")
          return roomError(
            {
              full: "Oda dolu.",
              started: "Maç başladı. Yalnızca kopan oyuncular geri dönebilir.",
              name: "Bu isim zaten kullanılıyor.",
            }[msg.reason] || "Odaya katılamadın.",
          );
        if (msg.type === "welcome") {
          clearTimeout(room.timer);
          room.seat = msg.seat;
          sessionStorage.setItem("seat-" + code, msg.token);
          savePref("seat-" + code, msg.token);
        }
        if (msg.type === "lobby" && !room.playing) lobby(msg);
        if (msg.type === "state") receiveState(msg);
        if (msg.type === "rolling") {
          $("#dice").classList.add("spin");
          $("#throw").innerHTML =
            '<div id="cast">' + $("#dice").innerHTML + "</div>";
          $("#turn").textContent = s.players[s.id].name + " zar atıyor…";
        }
        if (msg.type === "presence") presence(msg.missing);
      } catch (e) {
        console.error(e);
        roomError("Oyun eşitlenemedi. Aynı kodla yeniden katıl.");
      }
    });
    c.on("close", () =>
      roomError(
        "Oda sahibiyle bağlantı kesildi. Oda açıksa aynı sekmeden yeniden katılabilirsin.",
      ),
    );
    c.on("error", () => roomError("Odaya bağlantı kurulamadı."));
  }
}
function admit(c) {
  let member;
  const deny = (reason) => {
    send(c, { type: "deny", reason });
    setTimeout(() => c.close(), 700);
  };
  c.on("data", (raw) => {
    if (typeof raw !== "string" || raw.length > 4096) return;
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (!msg || room.leaving || room.error) return;
    if (!member) {
      if (msg.type !== "join") return;
      const name = cleanName(msg.name);
      if (room.playing) {
        member = room.seats.find((x) => x.token && x.token === msg.token);
        if (!member) return deny("started");
      } else {
        const prior = room.seats.find((x) => x.token && x.token === msg.token);
        if (prior) {
          const stale = prior.link;
          prior.link = null;
          room.seats = room.seats.filter((x) => x !== prior);
          stale?.close();
        }
        if (room.seats.length >= room.capacity) return deny("full");
        if (
          !name ||
          room.seats.some(
            (x) =>
              x.name.toLocaleLowerCase("tr-TR") ===
              name.toLocaleLowerCase("tr-TR"),
          )
        )
          return deny("name");
        member = { name, token: codeOf(28) };
        room.seats.push(member);
      }
      const previous = member.link;
      member.link = c;
      if (previous && previous !== c) previous.close();
      send(c, {
        type: "welcome",
        seat: room.seats.indexOf(member),
        token: member.token,
      });
      if (room.playing) {
        if (!busy) {
          if (!room.shared && modal.open) close();
          syncRoom();
        } else updatePresence();
      } else lobby();
      return;
    }
    if (
      c === member.link &&
      room.playing &&
      !busy &&
      msg.type === "refresh" &&
      msg.revision !== room.revision
    ) {
      if (!room.shared && modal.open) close();
      syncRoom();
      return;
    }
    if (c === member.link && room.playing && msg.type === "offer")
      return acceptOffer(room.seats.indexOf(member), msg);
    if (c === member.link && room.playing && msg.type === "choice")
      act(room.seats.indexOf(member), msg);
  });
  c.on("close", () => {
    if (!member || member.link !== c || room.leaving) return;
    member.link = null;
    if (room.playing) updatePresence();
    else {
      room.seats = room.seats.filter((x) => x !== member);
      lobby();
    }
  });
}
function lobby(msg) {
  if (!msg) {
    msg = {
      type: "lobby",
      map: local,
      limit: room.limit,
      capacity: room.capacity,
      names: room.seats.map((x) => x.name),
    };
    room.seats
      .slice(1)
      .forEach((x, i) => send(x.link, { ...msg, seat: i + 1 }));
  } else room.seat = msg.seat;
  const controls = [["Ayrıl", exitRoom]];
  if (!room.seat && msg.names.length >= 2)
    controls.push(["Oyunu başlat", startMatch, true]);
  show(
    "Oyun odası",
    `<p>${msg.map ? "Tekirdağ" : "İstanbul"} · ${roundLabel(msg.limit)} · ${msg.names.length}/${msg.capacity} oyuncu</p><small>3 renk grubunu veya 4 tatil bölgesini topla.</small>
 <button id="copyRoom" title="Kodu kopyala">${room.code}</button><button class="gold" id="invite">Davet bağlantısını kopyala</button><small id="copyHint" role="status">Yalnızca kodu kopyalamak için koda tıkla.</small>
 ${msg.names.map((n, i) => "<p>" + portrait(i) + " " + n + (i === 0 ? " · Oda sahibi" : "") + (i === room.seat ? " (sen)" : "") + "</p>").join("")}
 <p>${room.seat ? "Oda sahibinin başlatması bekleniyor." : "Kodu arkadaşlarına gönder. Oyun boyunca bu sekmeyi açık tut."}</p>`,
    controls,
    "",
    true,
  );
  $("#invite").onclick = async () => {
    const url = location.href.split("#")[0] + "#oda=" + room.code;
    try {
      await navigator.clipboard.writeText(url);
      $("#copyHint").textContent = "Davet bağlantısı kopyalandı.";
    } catch {
      $("#copyHint").textContent = url;
    }
  };
  $("#copyRoom").onclick = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      $("#copyHint").textContent = "Kod kopyalandı.";
    } catch {
      $("#copyHint").textContent = "Oda kodu " + room.code;
    }
  };
}
function enterMatch(map) {
  leaveHall();
  close();
  room.playing = true;
  balances = [];
  lastEvent = null;
  local = map;
  cards = mapCards(local);
  mapNames(local).forEach((n, i) => {
    if (!tiles[i].type) tiles[i].name = n;
  });
  document.body.classList.toggle("coast", local);
  document.body.classList.add("connected");
  if ($("#night").firstChild) $("#night").innerHTML = nightView();
  for (const i of ["istanbul", "tekirdag"]) {
    $("#" + i).disabled = true;
    $("#" + i).setAttribute(
      "aria-pressed",
      i === (local ? "tekirdag" : "istanbul"),
    );
  }
  $("#settings").disabled = true;

  $("#online").textContent = room.code + " · Ayrıl";
  $("#online").onclick = leaveMatch;
  window.addEventListener("pagehide", () => room.peer?.destroy());
}
function startMatch() {
  if (room.seats.length < 2) return;
  enterMatch(local);
  s = fresh(
    room.limit,
    room.seats.map((x) => x.name),
  );
  s.players.length = room.seats.length;
  render();
  syncRoom();
}
function leaveMatch() {
  if (
    confirm(
      room.seat
        ? "Yerel oyuna dönmek istiyor musun?"
        : "Oda kapanacak ve maç herkes için bitecek. Ayrılmak istiyor musun?",
    )
  )
    exitRoom();
}
function updatePresence() {
  const missing = room.seats.flatMap((x, i) => (i && !x.link?.open ? [i] : []));
  broadcast({ type: "presence", missing });
  presence(missing);
}
function presence(missing) {
  room.missing = missing;
  const message = missing.length
    ? missing.map((i) => s.players[i].name).join(", ") + " yeniden bağlanıyor…"
    : "";
  $("#connection").textContent = message;
  if (room.shared && modal.open) decorateDialog();
  lockBoard();
}
function lockBoard() {
  const yours = s.id === room.seat;
  const blocked = !yours || room.waiting || room.missing?.length || busy;
  const paymentPending = s.phase === "payment";
  $("#bank").disabled = !!blocked || paymentPending || s.phase === "over" || me().out;
  $("#roll").disabled = !!blocked && s.phase !== "over";
  $("#bail").disabled = !!blocked || !canPayBail();
  $("#build").disabled = !!blocked || !canBuildHere();
  for (const b of document.querySelectorAll("#trade,#pact,#break"))
    b.disabled = !!blocked || paymentPending || s.phase === "over" || me().out;
  $(".person:nth-child(" + (room.seat + 1) + ")")?.classList.add("self");
  if (s.phase !== "over" && !s.auction)
    $("#turn").innerHTML =
      dot(s.id) + (yours ? "Sıra sende" : me().name + " oynuyor");
}
function decorateDialog() {
  const id = Number(modal.dataset.actor);
  const live = !!s.auction?.live;
  const mine = live || id === room.seat;
  modal.oncancel = (e) => e.preventDefault();
  modal.querySelector(".netnote")?.remove();
  const note = document.createElement("div");
  note.className = "netnote";
  note.textContent =
    $("#connection").textContent ||
    (live
      ? "Canlı ihale"
      : mine
        ? "Karar sende"
        : s.players[id].name + " karar veriyor…");
  const quit = document.createElement("button");
  quit.textContent = "Odadan ayrıl";
  quit.onclick = leaveMatch;
  note.append(quit);
  modal.prepend(note);
  for (const child of modal.children)
    child.inert =
      child !== note &&
      !live &&
      (!mine || room.waiting || !!room.missing?.length);
}
function syncRoom() {
  room.revision++;
  room.shared = modal.open && s.phase !== "over";
  if (!room.shared || s.auction || s.sale || s.pendingPayment) room.path = [];
  room.seats.slice(1).forEach((member, index) =>
    send(member.link, {
      type: "state",
      sentAt: Date.now(),
      revision: room.revision,
      map: local,
      state:
        s.phase === "over"
          ? s
          : {
              ...s,
              goals: s.goals.map((task, i) => (i === index + 1 ? task : null)),
            },
      path: room.path,
    }),
  );
  updatePresence();
}
function receiveState(msg) {
  if (!room.playing) enterMatch(msg.map);
  if (msg.revision <= room.revision) return;
  if (!msg.state.auction?.live || msg.state.auction.live !== s.auction?.live)
    close();
  room.waiting = false;
  room.revision = msg.revision;
  s = msg.state;
  room.offset = msg.sentAt - Date.now();
  clearInterval(auctionTimer);
  $("#dice").classList.remove("spin");
  $("#throw").innerHTML = "";
  render();
  if (s.auction) auction(s.auction.i);
  else if (s.sale) showSale();
  else if (s.pendingPayment) showPayment();
  else if (s.phase === "land") resolve();
  else if (s.phase === "over") results();
  else for (const step of msg.path) applyStep(step);
  room.shared = modal.open && s.phase !== "over";
  if (room.shared) decorateDialog();
  lockBoard();
}
// Only replay the unfinished decision (e.g. a counteroffer). The host
// resolves the roll and each purchase once, then replaces all guest state.
const moves = ["trade", "pact", "build", "break", "bail"];
function collectStep(button) {
  const sel = modal.querySelector("select");
  return {
    op: "answer",
    index: Array.from(modal.querySelectorAll(".row button")).indexOf(button),
    select: sel?.value,
    kind: modal.querySelector("[data-kind][aria-pressed=true]")?.dataset.kind,
    numbers: Array.from(
      modal.querySelectorAll("input[type=number]"),
      (b) => b.value,
    ),
    assets: Array.from(
      modal.querySelectorAll("input[type=checkbox]"),
      (b) => b.checked,
    ),
  };
}
function applyStep(step) {
  if (moves.includes(step.op) && !modal.open) {
    if (step.op === "build" && !canBuildHere()) return false;
    if (step.op === "bail" && !canPayBail()) return false;
    $("#" + step.op).onclick();
    return true;
  }
  if (step.op !== "answer" || !modal.open || !Number.isInteger(step.index))
    return false;
  const sel = modal.querySelector("select");
  if (sel && sel.value !== step.select) {
    if (
      sel.disabled ||
      !Array.from(sel.options).some((o) => o.value === step.select)
    )
      return false;
    sel.value = step.select;
    sel.onchange?.();
  }
  const kind = Array.from(modal.querySelectorAll("[data-kind]")).find(
    (b) => b.dataset.kind === step.kind,
  );
  if (kind && !kind.disabled) kind.onclick();
  const inputs = Array.from(modal.querySelectorAll("input[type=number]"));
  if (
    !Array.isArray(step.numbers) ||
    !Array.isArray(step.assets) ||
    inputs.length !== step.numbers.length
  )
    return false;
  for (const [j, input] of inputs.entries()) {
    if (typeof step.numbers[j] !== "string") return false;
    if (["bid", "budgetPrincipal", "emergencyPrincipal"].includes(input.id) && step.index === 0) continue;
    input.value = step.numbers[j];
    if (input.id === "bid") input.oninput();
    if (!input.checkValidity()) return false;
  }
  modal
    .querySelectorAll("input[type=checkbox]")
    .forEach((b, j) => (b.checked = step.assets[j] === true));
  $(".offers")?.oninput();
  const b = modal.querySelectorAll(".row button")[step.index];
  if (!b || b.disabled) return false;
  b.onclick();
  return true;
}
async function act(seat, msg) {
  if (s.auction?.live) return;
  if (
    room.waiting ||
    busy ||
    msg.revision !== room.revision ||
    room.missing?.length ||
    s.phase === "over"
  )
    return;
  if (seat !== (room.shared ? Number(modal.dataset.actor) : s.id)) return;
  const step = msg.step;
  if (!step || typeof step.op !== "string") return;
  if (!room.shared && modal.open) close();
  if (room.shared && step.op !== "answer") return;
  if (step.op === "bankOp" && !room.shared) {
    transact(step.key);
  } else if (step.op === "roll") {
    if (s.phase === "roll") {
      broadcast({ type: "rolling" });
      await roll();
    } else if (s.phase === "end") next();
  } else {
    if (applyStep(step)) room.path.push(step);
  }
  syncRoom();
}
function setupRooms() {
  icons.park = svg(
    '<path fill="#fdc66a" d="M7 51h32v8H7zM19 8l8-5 18 26-8 6zM24 30l13-9 21 29-7 5-16-23-7 5z"/><path fill="#bb7452" d="M7 23 29 8l13 19-22 15z"/><path stroke="#fff1b9" d="m14 24 12-8"/>',
  );
  $("#online").onclick = lock(openHall);
  $("#turn").insertAdjacentHTML(
    "afterend",
    '<div role="status" id="connection"></div>',
  );
  const retry = sessionStorage.getItem("retryRoom");
  if (retry && !modal.open) {
    sessionStorage.removeItem("retryRoom");
    $(retry === "create" ? "#remote" : "#join").click();
    if (retry !== "create") $("#joinCode").value = retry;
    connectRoom(retry === "create");
  }
  document.addEventListener(
    "click",
    (e) => {
      if (!room.playing || s.phase === "over") return;
      const b = e.target.closest("button");
      if (!b) return;
      if (s.auction?.live && b.closest(".auction .row")) return;
      const root = moves.includes(b.id) || b.id === "roll";
      if (!root && !(room.shared && b.closest(".row"))) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (b.disabled || room.waiting || busy || room.missing?.length) return;
      if (room.seat !== (room.shared ? Number(modal.dataset.actor) : s.id))
        return;
      if (
        !root &&
        $("#bid") &&
        b.classList.contains("gold") &&
        !$("#bid").reportValidity()
      )
        return;
      const msg = {
        type: "choice",
        revision: room.revision,
        step: root ? { op: b.id } : collectStep(b),
      };
      if (room.seat === 0) act(0, msg);
      else {
        room.waiting = true;
        lockBoard();
        if (room.shared) decorateDialog();
        send(room.link, msg);
      }
    },
    true,
  );
  window.addEventListener("beforeunload", (e) => {
    if (
      room.playing &&
      !room.seat &&
      !room.leaving &&
      !room.error &&
      s.phase !== "over"
    ) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
}
