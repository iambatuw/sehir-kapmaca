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
 <label>Vereceği para (₺)<input type="number" min="0" step="1" max="${p.cash}" value="${d.cash}" id="cash${j}"></label>
 <output></output></div>`;
  }
  function edit(author = 0) {
    show(
      "Pazarlık masası",
      `<label> ${author ? s.players[target].name + " karşı teklif hazırlıyor" : "Ticaret ortağı"}<select id="partner" ${author ? "disabled" : ""}>${others.map((id) => `<option value="${id}" ${id === target ? "selected" : ""}>${s.players[id].name}</option>`).join("")}</select></label>
 <div class="offers">${deal.map(column).join("")}</div><p id="error" role="alert"></p>`,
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
        if (!input.validity.valid)
          error = "Para miktarı tam sayı olmalı ve bakiyeyi aşmamalı.";
        side.querySelector("output").textContent = "Toplam " + money(value(d));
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
    show(
      s.players[to.id].name + ", karar senin!",
      `<p><b>${title(from)} teklif ediyor</b></p><p>Alacağın<br><b>${list(from)}</b></p><p>Vereceğin<br><b>${list(to)}</b></p><p>Kalan nakdin · ${money(s.players[to.id].cash + from.cash - to.cash)}</p>${warning}`,
      [
        ["Reddet", () => endAction("teklifi reddetti.", to.id, null, from.id)],
        ["Karşı teklif", () => edit(1 - author)],
        [
          "Kabul et",
          () => {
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
              s.players[a.id].cash += b.cash - a.cash;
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

const bidWindow = 15000,
  auctionWindow = 90000;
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
      expires: now + auctionWindow,
    };
    return advanceAuction(s.auction);
  }
  const a = s.auction;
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
    ${[100, 250, 500].map((n) => `<button data-raise="${n}" ${bid + n > p.cash ? "disabled" : ""}>+${n}</button>`).join("")}<button id="maxBid">Tümü</button></div>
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
    modal
      .querySelectorAll("[data-raise]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          Number(input.value) === bid + Number(b.dataset.raise),
        ),
      );
  };
  modal.querySelectorAll("[data-raise]").forEach(
    (b) =>
      (b.onclick = () => {
        input.value = bid + Number(b.dataset.raise);
        input.oninput();
      }),
  );
  $("#maxBid").onclick = () => {
    input.value = p.cash;
    input.oninput();
  };
  input.oninput();
  input.onkeydown = (e) => {
    if (e.key === "Enter" && !e.repeat) {
      e.preventDefault();
      modal.querySelector(".gold").click();
    }
  };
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
