function trade() {
  const others = s.players.flatMap((p, i) => (!p.out && i !== s.id ? [i] : []));
  let target = others.find((i) => owned(i).length) || others[0];
  let deal;
  function reset() {
    deal = [s.id, target].map((id) => ({ id, ids: [], cash: 0 }));
  }
  reset();
  const title = (d) => dot(d.id) + " " + s.players[d.id].name;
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
        [
          "Reddet",
          () => endAction(s.players[to.id].name + " teklifi reddetti."),
        ],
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
            endAction(msg);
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
  let bid = 0,
    leader = -1,
    turn = s.id;
  if (s.auction) ({ bidders, bid, leader, turn } = s.auction);
  function cycle(resume = false) {
    bidders = bidders.filter(
      (id) => id !== leader && s.players[id].cash >= bid + 100,
    );
    if (!bidders.length) {
      delete s.auction;
      if (leader < 0) return end(name + " için teklif gelmedi.");
      s.owner[i] = leader;
      s.players[leader].cash -= bid;
      return end(
        s.players[leader].name +
          " ihaleyi kazandı. " +
          name +
          " · " +
          money(bid),
      );
    }
    if (!resume)
      do {
        turn = (turn + 1) % s.players.length;
      } while (!bidders.includes(turn));
    s.auction = { i, bidders, bid, leader, turn };
    render();
    const p = s.players[turn];
    show(
      name + " ihalesi",
      `<p>Liste fiyatı · ${money(tiles[i].price)}</p><p>${leader < 0 ? "Açılış 100 ₺" : s.players[leader].name + " önde · " + money(bid)}</p><h3>${dot(turn)} ${p.name} · ${money(p.cash)}</h3><label>Teklif (₺)<input id="bid" type="number" min="${bid + 100}" max="${p.cash}" required value="${bid + 100}"></label>`,
      [
        [
          "Çekil",
          () => {
            bidders = bidders.filter((id) => id !== turn);
            cycle();
          },
        ],
        [
          "Artır",
          () => {
            if (!$("#bid").reportValidity()) return;
            if (leader >= 0) bidders.push(leader);
            bid = +$("#bid").value;
            leader = turn;
            cycle();
          },
          true,
        ],
      ],
      "",
      true,
    );
    modal.dataset.actor = turn;
  }
  cycle(!!s.auction);
}
