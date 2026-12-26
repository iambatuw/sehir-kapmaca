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
     .map(
       (i) =>
         `<label style="--stripe:${bands[tiles[i].group]}"><input type="checkbox" value="${i}" ${d.ids.includes(i) ? "checked" : ""}><span>${tiles[i].name}<small>${money(propertyValue(i))} · ${summary(i)}</small></span></label>`,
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
    const list = (d) =>
      [
        ...d.ids.map((i) => tiles[i].name + " (" + summary(i) + ")"),
        d.cash ? money(d.cash) : "",
      ]
        .filter(Boolean)
        .join(", ");
    show(
      s.players[to.id].name + ", karar senin!",
      `<p><b>${title(from)} teklif ediyor</b></p><p>Alacağın<br><b>${list(from)}</b></p><p>Vereceğin<br><b>${list(to)}</b></p><p>Kalan nakdin · ${money(s.players[to.id].cash + from.cash - to.cash)}</p>`,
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

function auction(i) {
  const name = tiles[i].name;
  let bidders = s.players.flatMap((p, id) =>
    !p.out && p.cash >= 100 ? [id] : [],
  );
  let withdrawn = s.auction?.withdrawn || [],
    bid = 0,
    leader = -1,
    turn = s.id;
  if (s.auction) ({ bidders, bid, leader, turn } = s.auction);
  function cycle(resume = false) {
    bidders = bidders.filter(
      (id) => id !== leader && s.players[id].cash >= bid + 100,
    );
    if (!bidders.length) {
      delete s.auction;
      if (leader < 0) return end(name + " için teklif gelmedi.", -1);
      s.owner[i] = leader;
      s.players[leader].cash -= bid;
      return end("ihaleyi kazandı · " + name, leader, -bid);
    }
    if (!resume)
      do {
        turn = (turn + 1) % s.players.length;
      } while (!bidders.includes(turn));
    s.auction = { i, bidders, bid, leader, turn, withdrawn };
    render();
    const p = s.players[turn];
    const min = bid + 100;
    const status = (id) =>
      id === turn
        ? "Teklif sırası"
        : id === leader
          ? "En yüksek teklif"
          : s.players[id].out
            ? "Elendi"
            : bidders.includes(id)
              ? "Bekliyor"
              : withdrawn.includes(id)
                ? "Çekildi"
                : "Bakiye yetersiz";
    show(
      name + " ihalesi",
      `<div class="bidFacts"><span>Liste fiyatı<b>${money(tiles[i].price)}</b></span><span>Tur kirası<b>${money(rent(i))}</b></span><span>${leader < 0 ? "Açılış" : "En yüksek teklif"}<b>${money(bid || min)}</b></span></div>
    <div class="bidders">${s.players.map((x, id) => `<div style="--c:${colors[id]}" class="${id === turn ? "deciding" : id === leader ? "leading" : ""}">${identity(id)}<small>${status(id)}</small></div>`).join("")}</div>
    <div class="bidTurn"><b>${p.name} teklif veriyor</b><span>Nakit ${money(p.cash)}</span></div>
    <label for="bid">Teklifin (₺) · En az ${money(min)}</label>
    <div class="bidForm"><input id="bid" type="number" min="${min}" max="${p.cash}" required value="${min}">
    ${[100, 250, 500].map((n) => `<button data-raise="${n}" ${bid + n > p.cash ? "disabled" : ""}>+${n}</button>`).join("")}</div>
    <p id="remaining"></p><small>Çekilmek ücretsizdir. Bu ihaleye tekrar katılamazsın.</small>`,
      [
        [
          "Çekil",
          () => {
            log("ihaleden çekildi · " + name, turn);
            withdrawn.push(turn);
            bidders = bidders.filter((id) => id !== turn);
            cycle();
          },
        ],
        [
          "Teklif ver",
          () => {
            if (!$("#bid").reportValidity()) return;
            if (leader >= 0) bidders.push(leader);
            bid = +$("#bid").value;
            leader = turn;
            log(name + " için " + money(bid) + " teklif etti.", turn);
            cycle();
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
    input.oninput();
    modal.dataset.actor = turn;
  }
  cycle(!!s.auction);
}
