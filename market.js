const tradeCommission = (cash) => Math.ceil(cash / 5);
const tradeCost = (cash) => cash + tradeCommission(cash);

function trade() {
  const others = s.players.flatMap((p, i) => (!p.out && i !== s.id ? [i] : []));
  let target = others.find((i) => owned(i).length) || others[0];
  let deal;
  function reset() {
    deal = [s.id, target].map((id) => ({ id, ids: [], cash: 0 }));
  }
  reset();
  const title = (d) => identity(d.id);
  const value = (d) => d.ids.reduce((sum, i) => sum + propertyValue(i), d.cash);
  function column(d, j) {
    const p = s.players[d.id];
    return `<div class="side"><b>${title(d)}</b><small>Nakit · ${money(p.cash)}</small>
 <div class="assets">${
   owned(d.id)
     .filter((i) => !s.liens?.[i])
     .map(
       (i) =>
         `<label style="--stripe:${stripe(i)}"><input type="checkbox" value="${i}" ${d.ids.includes(i) ? "checked" : ""}><span>${tiles[i].name}<small>${money(propertyValue(i))} · ${summary(i)}</small></span></label>`,
     )
     .join("") || "<small>Mülk yok. Para teklif edebilirsin.</small>"
 }</div>
 <label>Vereceği para (₺)<input type="number" min="0" step="1" max="${Math.floor(p.cash * 5 / 6)}" value="${d.cash}" id="cash${j}"></label>
 <output></output></div>`;
  }
  function edit(author = 0) {
    show(
      "Pazarlık masası",
      `<label> ${author ? s.players[target].name + " karşı teklif hazırlıyor" : "Ticaret ortağı"}<select id="partner" ${author ? "disabled" : ""}>${others.map((id) => `<option value="${id}" ${id === target ? "selected" : ""}>${s.players[id].name}</option>`).join("")}</select></label>
 <p>Nakit veren taraf %20 banka komisyonu öder.</p><div class="offers">${deal.map(column).join("")}</div><p id="error" role="alert"></p>`,
      [
        ["Vazgeç", close],
        ["Teklif et", () => review(author), true],
      ],
    );
    modal.dataset.actor = deal[author].id;
    modal.classList.add("market");
    $("#partner").onchange = () => {
      target = +$("#partner").value;
      reset();
      edit();
      if (room.playing) decorateDialog();
    };
    function update() {
      let error = "";
      modal.querySelectorAll(".side").forEach((side, j) => {
        const d = deal[j],
          input = $("#cash" + j);
        d.ids = Array.from(side.querySelectorAll(":checked"), (b) => +b.value);
        d.cash = +input.value;
        if (!input.validity.valid || !Number.isSafeInteger(d.cash) || tradeCost(d.cash) > s.players[d.id].cash)
          error = "Para tam sayı olmalı ve komisyonla birlikte bakiyeye sığmalı.";
        side.querySelector("output").textContent = "Teklif " + money(value(d)) +
          (d.cash > 0 ? " · Nakit çıkışı " + money(tradeCost(d.cash)) + " (komisyon " + money(tradeCommission(d.cash)) + ")" : "");
      });
      if (!error && deal.every((d) => d.cash))
        error = "Sadece fiyat farkını bir tarafa yaz.";
      if (!error && deal.some((d) => !value(d)))
        error = "Her iki taraftan da mülk veya para ekle.";
      $("#error").textContent = error;
      modal.querySelector(".gold").disabled = !!error;
    }
    $(".offers").oninput = update;
    update();
  }
  function review(author) {
    const from = deal[author],
      to = deal[1 - author];
    const projected = s.owner.slice();
    from.ids.forEach((i) => (projected[i] = to.id));
    to.ids.forEach((i) => (projected[i] = from.id));
    const finishers = groupLeaders(projected);
    const warning = finishers.length
      ? "<p><b>Bu takas maçı bitirir. Kazanan " +
        finishers.map((id) => s.players[id].name).join(" ve ") +
        ".</b></p>"
      : "";
    const list = (d) =>
      [
        ...d.ids.map((i) => tiles[i].name + " (" + summary(i) + ")"),
        d.cash ? money(d.cash) : "",
      ]
        .filter(Boolean)
        .join(", ");
    const payer = deal.find((d) => d.cash > 0);
    const commission = payer ? tradeCommission(payer.cash) : 0;
    const feeDetails = payer
      ? `<p>${s.players[payer.id].name} bankaya ${money(commission)} komisyon öder. Bakiyesinden toplam ${money(tradeCost(payer.cash))} düşer.</p>`
      : "";
    show(
      s.players[to.id].name + ", karar senin!",
      `<p><b>${title(from)} teklif ediyor</b></p><p>Alacağın<br><b>${list(from)}</b></p><p>Vereceğin<br><b>${list(to)}</b></p>${feeDetails}<p>Kalan nakdin · ${money(s.players[to.id].cash + from.cash - tradeCost(to.cash))}</p>${warning}`,
      [
        ["Reddet", () => endAction("teklifi reddetti.", to.id, null, from.id)],
        ["Karşı teklif", () => edit(1 - author)],
        [
          "Kabul et",
          () => {
            if (deal.some((d) => tradeCost(d.cash) > s.players[d.id].cash ||
                d.ids.some((i) => s.owner[i] !== d.id || s.liens?.[i]))) {
              close();
              return;
            }
            const msg =
              s.players[from.id].name +
              " verdi: " +
              list(from) +
              " • " +
              s.players[to.id].name +
              " verdi: " +
              list(to);
            for (const [a, b] of [
              [from, to],
              [to, from],
            ]) {
              a.ids.forEach((i) => (s.owner[i] = b.id));
              s.players[a.id].cash += b.cash - tradeCost(a.cash);
            }
            endAction(msg, from.id, null, to.id);
          },
          true,
        ],
      ],
      "",
      true,
    );
    modal.dataset.actor = to.id;
    modal.classList.add("market");
  }
  edit();
}

const liveWindow = 30000,
  extension = 5000;
const bidWindow = 15000,
  auctionWindow = 90000;
const bidAdjustments = `<button data-adjust="-100" aria-label="Teklifi 100 ₺ azalt">−100</button>
  <button data-adjust="100" aria-label="Teklifi 100 ₺ artır">+100</button>
  <button data-adjust="200" aria-label="Teklifi 200 ₺ artır">+200</button><button id="maxBid">Tümü</button>`;
function adjustedBid(input, difference) {
  const min = Number(input.min), max = Math.floor(Number(input.max));
  return Math.min(max, Math.max(min, (input.valueAsNumber || min) + difference));
}
function updateBidAdjustments(input, allowed = true) {
  for (const button of modal.querySelectorAll("[data-adjust]"))
    button.disabled = !allowed || adjustedBid(input, Number(button.dataset.adjust)) === input.valueAsNumber;
}
function bindBidAdjustments(input) {
  const adjust = (difference) => {
    input.value = adjustedBid(input, difference);
    input.oninput();
  };
  for (const button of modal.querySelectorAll("[data-adjust]"))
    button.onclick = () => adjust(Number(button.dataset.adjust));
  input.onkeydown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      adjust(e.key === "ArrowUp" ? 100 : -100);
    } else if (e.key === "Enter" && !e.repeat) {
      e.preventDefault();
      modal.querySelector(".gold").click();
    }
  };
}
let auctionTimer;
function showSale() {
  const { i, leader, bid } = s.sale;
  const sold = leader >= 0;
  show(
    sold ? "İhale sonuçlandı" : "Teklif gelmedi",
    `<div class="saleName">${tiles[i].name}</div>` +
      (sold
        ? `${identity(leader)}<p>Mülk ${money(bid)} karşılığında devredildi.</p><div class="metrics"><div>Kalan nakit<b>${money(s.players[leader].cash)}</b></div><div>Yeni kira<b>${money(rent(i))}</b></div></div>`
        : "<p>Mülk bankada kaldı. Kimse ödeme yapmadı.</p>"),
    [
      [
        "Devam et",
        () => {
          delete s.sale;
          close();
          render();
        },
        true,
      ],
    ],
    "park",
    true,
  );
  modal.classList.add("sale");
}
function finishSale(a) {
  if (s.auction !== a) return;
  clearInterval(auctionTimer);
  const { i, leader, bid } = a;
  delete s.auction;
  const sold =
    leader >= 0 && s.owner[i] === -1 && s.players[leader].cash >= bid;
  if (sold) {
    s.owner[i] = leader;
    s.players[leader].wins = (s.players[leader].wins || 0) + 1;
    s.players[leader].cash -= bid;
  }
  s.sale = { i, leader: sold ? leader : -1, bid: sold ? bid : 0 };
  end(
    sold
      ? "ihaleyi kazandı · " + tiles[i].name
      : tiles[i].name + " bankada kaldı.",
    sold ? leader : -1,
    sold ? -bid : null,
  );
  if (s.phase !== "over") showSale();
}
function auction(i) {
  if (s.owner[i] !== -1 || tiles[i].type) return;
  if (!s.auction) {
    const now = Date.now();
    s.auction = {
      i,
      bid: 0,
      leader: -1,
      turn: s.id,
      withdrawn: [],
      expires: now + (room.playing ? liveWindow : auctionWindow),
      live: room.playing ? codeOf(16) : null,
    };
    return advanceAuction(s.auction);
  }
  const a = s.auction;
  if (a.live) return drawLive(a);
  a.withdrawn ??= [];
  a.expires ??= Date.now() + auctionWindow;
  a.deadline ??= Date.now() + bidWindow;
  drawAuction(a);
}
function advanceAuction(a) {
  if (a !== s.auction) return;
  const now = Date.now();
  a.bidders = s.players.flatMap((p, id) =>
    !p.out &&
    id !== a.leader &&
    !a.withdrawn.includes(id) &&
    p.cash >= a.bid + 100
      ? [id]
      : [],
  );
  if (now >= a.expires || !a.bidders.length) return finishSale(a);
  if (a.live) return drawLive(a);
  do {
    a.turn = (a.turn + 1) % s.players.length;
  } while (!a.bidders.includes(a.turn));
  a.deadline = Math.min(now + bidWindow, a.expires);
  drawAuction(a);
}
function timeoutBid(a) {
  if (s.auction !== a || Date.now() < a.deadline) return false;
  a.withdrawn.push(a.turn);
  advanceAuction(a);
  return true;
}
function drawAuction(a) {
  clearInterval(auctionTimer);
  const { i, bid, leader, turn, bidders, withdrawn } = a;
  const name = tiles[i].name;
  render();
  const p = s.players[turn];
  const min = bid + 100;
  const status = (id) =>
    id === turn
      ? "Teklif sırası"
      : id === leader
        ? money(bid) + " ile önde"
        : s.players[id].out
          ? "Elendi"
          : bidders.includes(id)
            ? "Bekliyor"
            : withdrawn.includes(id)
              ? "Çekildi"
              : "Bakiye yetersiz";
  show(
    "Şans ihalesi · " + name,
    `<div class="bidFacts"><span>Liste fiyatı<b>${money(tiles[i].price)}</b></span><span>Kira<b>${money(rent(i))}</b></span><span>${leader < 0 ? "Açılış" : "En yüksek teklif"}<b>${money(bid || min)}</b></span></div>
    <div class="bidClock"><strong></strong><progress aria-label="Teklif süresi" max="15000"></progress><span></span></div><div class="bidders">${s.players.map((x, id) => `<div style="--c:${colors[id]}" class="${id === turn ? "deciding" : id === leader ? "leading" : ""}">${identity(id)}<small>${status(id)}</small></div>`).join("")}</div>
    <div class="bidTurn"><b>${p.name} teklif veriyor</b><span>Nakit ${money(p.cash)}</span></div>
    <label for="bid">Teklifin (₺) · En az ${money(min)}</label>
    <div class="bidForm" id="bidForm"><input id="bid" type="number" min="${min}" max="${p.cash}" required value="${min}">
    ${bidAdjustments}</div>
    <p id="remaining"></p><small>Banka bu mülkü kurayla seçti. 15 saniyede teklif vermezsen çekilirsin. İhale en fazla 90 saniye sürer.</small>`,
    [
      [
        "Çekil",
        () => {
          log("ihaleden çekildi · " + name, turn);
          if (s.auction !== a || a.turn !== turn || timeoutBid(a)) return;
          withdrawn.push(turn);
          advanceAuction(a);
        },
      ],
      [
        "Teklif ver",
        () => {
          if (
            s.auction !== a ||
            a.turn !== turn ||
            timeoutBid(a) ||
            !input.reportValidity()
          )
            return;
          const offer = input.valueAsNumber;
          if (!Number.isSafeInteger(offer) || offer < min || offer > p.cash)
            return;
          a.bid = offer;
          a.leader = turn;
          log(name + " için " + money(offer) + " teklif etti.", turn);
          advanceAuction(a);
        },
        true,
      ],
    ],
    "",
    true,
  );
  modal.classList.add("auction");
  const input = $("#bid");
  input.oninput = () => {
    $("#remaining").textContent = input.validity.valid
      ? "Kazanırsan kalan nakit " + money(p.cash - Number(input.value))
      : "Teklif " +
        money(min) +
        " ile " +
        money(p.cash) +
        " arasında tam sayı olmalı.";
    modal.querySelector(".gold").disabled = !input.validity.valid;
    updateBidAdjustments(input);
  };
  bindBidAdjustments(input);
  $("#maxBid").onclick = () => {
    input.value = Math.floor(p.cash);
    input.oninput();
  };
  input.oninput();
  modal.dataset.actor = turn;
  const deadline = a.deadline,
    clock = modal.querySelector(".bidClock");
  function tick() {
    if (a !== s.auction || a.deadline !== deadline || !clock.isConnected)
      return;
    const now = Date.now() + (room.playing && room.seat ? room.offset || 0 : 0);
    const left = Math.max(0, deadline - now);
    clock.querySelector("progress").value = left;
    clock.querySelector("strong").textContent = Math.ceil(left / 1000) + " sn";
    clock.querySelector("span").textContent =
      "İhale · " + Math.max(0, Math.ceil((a.expires - now) / 1000)) + " sn";
    clock.classList.toggle("urgent", left <= 5000);
    if (!left && (!room.playing || !room.seat) && timeoutBid(a) && room.playing)
      syncRoom();
  }
  auctionTimer = setInterval(tick, 150);
  tick();
}

// The host orders simultaneous offers by arrival. A newer board revision
// must not discard a higher bid for the same auction.
function acceptOffer(seat, msg) {
  const a = s.auction;
  if (!a?.live || a.live !== msg.live || room.seat !== 0 || !room.playing)
    return;
  const now = Date.now();
  if (now >= a.expires) {
    finishSale(a);
    syncRoom();
    return;
  }
  if (!a.bidders.includes(seat)) return;
  if (msg.withdraw === true) {
    a.withdrawn.push(seat);
    log("ihaleden çekildi · " + tiles[a.i].name, seat);
  } else {
    const offer = msg.amount;
    if (
      !Number.isSafeInteger(offer) ||
      offer < a.bid + 100 ||
      offer > s.players[seat].cash
    )
      return;
    a.bid = offer;
    a.leader = seat;
    if (a.expires - now <= extension) {
      a.expires += extension;
      a.extendedAt = now;
    }
    log(tiles[a.i].name + " için " + money(offer) + " teklif etti.", seat);
  }
  advanceAuction(a);
  syncRoom();
}

function sendOffer(withdraw) {
  const a = s.auction;
  if (!a?.live || !a.bidders.includes(room.seat)) return;
  const input = $("#bid");
  if (!withdraw && !input.reportValidity()) return;
  const msg = {
    type: "offer",
    live: a.live,
    withdraw,
    amount: input.valueAsNumber,
  };
  if (room.seat === 0) acceptOffer(0, msg);
  else send(room.link, msg);
}

function openLive(a) {
  show(
    "Şans ihalesi · " + tiles[a.i].name,
    '<div class="bidFacts"><span>Liste fiyatı<b>' +
      money(tiles[a.i].price) +
      "</b></span><span>Kira<b>" +
      money(rent(a.i)) +
      '</b></span><span id="best" aria-live="polite"></span></div>' +
      '<div class="bidClock"><strong></strong><progress aria-label="Ortak ihale süresi" max="' +
      liveWindow +
      '"></progress><span></span></div>' +
      '<div class="bidders"></div><div class="bidTurn"><b></b><span></span></div>' +
      '<label for="bid"></label><div class="bidForm" id="bidForm"><input id="bid" type="number" required>' +
      bidAdjustments + '</div><p id="remaining"></p><small>Herkes aynı anda teklif verebilir. Son 5 saniyedeki her geçerli teklif süreye 5 saniye ekler.</small>',
    [
      ["Çekil", () => sendOffer(true)],
      ["Teklif ver", () => sendOffer(false), true],
    ],
    "",
    true,
  );
  modal.classList.add("auction", "live");
  modal.dataset.live = a.live;
  const input = $("#bid");
  input.oninput = () => {
    input.dataset.typed = "yes";
    updateOffer(s.auction);
  };
  bindBidAdjustments(input);
  $("#maxBid").onclick = () => {
    input.value = Math.floor(s.players[room.seat].cash);
    input.oninput();
  };
}

function updateOffer(a) {
  const input = $("#bid"),
    seat = room.seat,
    p = s.players[seat],
    allowed = a.bidders.includes(seat);
  const valid = allowed && input.validity.valid;
  modal.querySelector(".gold").disabled = !valid;
  modal.querySelector(".row button").disabled = !allowed;
  input.disabled = !allowed;
  $("#maxBid").disabled = !allowed;
  updateBidAdjustments(input, allowed);
  $("#remaining").textContent = allowed
    ? valid
      ? "Kazanırsan kalan nakit " + money(p.cash - input.valueAsNumber)
      : "Teklifin " +
        money(a.bid + 100) +
        " ile " +
        money(p.cash) +
        " arasında olmalı."
    : seat === a.leader
      ? "Öndesin. Daha yüksek teklif gelirse tekrar artırabilirsin."
      : "İhaleyi izliyorsun.";
}

function drawLive(a) {
  clearInterval(auctionTimer);
  render();
  const seat = room.seat,
    p = s.players[seat];
  if (
    !modal.open ||
    modal.dataset.live !== a.live ||
    !modal.classList.contains("live")
  )
    openLive(a);
  const status = (id) =>
    id === a.leader
      ? money(a.bid) + " ile önde"
      : s.players[id].out
        ? "Elendi"
        : a.withdrawn.includes(id)
          ? "Çekildi"
          : a.bidders.includes(id)
            ? "Teklif verebilir"
            : "Bakiye yetersiz";
  $("#best").innerHTML =
    (a.leader < 0 ? "Açılış" : "En yüksek teklif") +
    "<b>" +
    money(a.bid || 100) +
    "</b>";
  modal.querySelector(".bidders").innerHTML = s.players
    .map(
      (x, id) =>
        '<div style="--c:' +
        colors[id] +
        '" class="' +
        (id === a.leader ? "leading" : id === seat ? "deciding" : "") +
        '">' +
        identity(id) +
        "<small>" +
        status(id) +
        "</small></div>",
    )
    .join("");
  modal.querySelector(".bidTurn b").textContent = p.name + " · " + status(seat);
  modal.querySelector(".bidTurn span").textContent = "Nakit " + money(p.cash);
  const input = $("#bid");
  input.min = a.bid + 100;
  input.max = p.cash;
  if (!a.bidders.includes(seat)) {
    input.value = "";
    delete input.dataset.typed;
  } else if (!input.dataset.typed) input.value = input.min;
  modal.querySelector("label").textContent =
    "Teklifin (₺) · En az " + money(a.bid + 100);
  updateOffer(a);
  const clock = modal.querySelector(".bidClock");
  function tick() {
    if (s.auction !== a || !clock.isConnected) return;
    const now = Date.now() + (seat ? room.offset || 0 : 0);
    const left = Math.max(0, a.expires - now);
    clock.querySelector("strong").textContent = Math.ceil(left / 1000) + " sn";
    clock.querySelector("progress").value = left;
    clock.querySelector("span").textContent =
      a.extendedAt && now - a.extendedAt < 2500 ? "Uzatma +5 sn" : "Ortak süre";
    clock.classList.toggle("urgent", left <= extension);
    if (!left && !seat) {
      finishSale(a);
      syncRoom();
    }
  }
  auctionTimer = setInterval(tick, 100);
  tick();
}
