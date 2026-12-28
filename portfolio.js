const taskReward = 1000;
const tasks = [
  ["Koleksiyoncu", "4 farklı mülk sahibi ol.", 4, (i) => owned(i).length],
  [
    "Mimar",
    "Toplam 3 yapı inşa et ve elinde tut.",
    3,
    (i) => owned(i).flatMap(structures).length,
  ],
  [
    "Kasa ustası",
    "Borçlarını düştükten sonra 7.000 ₺ nakit tut.",
    7000,
    (i) => Math.max(0, s.players[i].cash - debt(i)),
  ],
  [
    "Gezgin",
    "Üç ayrı renkten en az birer mülk edin. Bu bonus görev için grupları tamamlaman gerekmez.",
    3,
    (i) =>
      new Set(
        owned(i)
          .filter((j) => !tiles[j].resort)
          .map((j) => tiles[j].group),
      ).size,
  ],
  [
    "Yatırımcı",
    "Mülk ve yapılarının değeri 5.000 ₺ olsun.",
    5000,
    (i) => owned(i).reduce((v, j) => v + propertyValue(j), 0),
  ],
  [
    "Girişimci",
    "Aynı anda 2 farklı türde yapıya sahip ol.",
    2,
    (i) => new Set(owned(i).flatMap(structures)).size,
  ],
  [
    "Mahalle kliniği",
    "Bir şehrinde hem klinik hem konut bulundur.",
    1,
    (id) => Number(owned(id).some((i) => structures(i).includes("clinic") && structures(i).includes("home"))),
  ],
  [
    "Kafe zinciri",
    "İki farklı şehrinde en az birer kafe bulundur.",
    2,
    (id) => owned(id).filter((i) => structures(i).includes("cafe")).length,
  ],
  [
    "Sahil yatırımcısı",
    "Bir tatil bölgesine ve en az bir normal şehre aynı anda sahip ol.",
    2,
    (id) => Number(beachCount(id) > 0) + Number(owned(id).some((i) => !tiles[i].resort)),
  ],
];
function pickGoal(bag) {
  return bag.splice(crypto.getRandomValues(new Uint32Array(1))[0] % bag.length, 1)[0];
}
function assignGoals() {
  const general = tasks.map((_, id) => id);
  const cities = tiles.flatMap((tile, city) =>
    !tile.type && !tile.resort && tile.price <= 1500 ? [{ city }] : [],
  );
  const goals = s.players.map((_, id) =>
    pickGoal(id < Math.ceil(s.players.length / 2) ? cities : general),
  );
  s.goals = s.players.map(() => pickGoal(goals));
}
function debt(id) {
  return (
    (s.players[id].loan || 0) + (s.players[id].loanLateFee || 0) +
    (s.players[id].budgetLoans || []).reduce((total, loan) => total + loan.balance, 0) +
    owned(id).reduce((a, i) => a + (s.liens?.[i] || 0), 0)
  );
}
function goal(id) {
  const assigned = s.goals[id];
  const city = assigned?.city;
  const [title, text, target, metric] = city === undefined ? tasks[assigned] : [
    tiles[city].name + " senin olsun",
    tiles[city].name + " mülkünü edin. Satın alma, ihale veya takasla alabilirsin.",
    1,
    (player) => Number(s.owner[city] === player),
  ];
  const value = metric(id);
  return {
    title,
    text,
    target,
    value,
    done: !s.players[id].out && value >= target,
    paid: !!s.players[id].goalRewardPaid,
  };
}
function settleGoals() {
  if ((room.playing && room.seat !== 0) || !s.goals) return;
  s.players.forEach((p, id) => {
    // Finished saves from the previous scoring rule only had a virtual bonus.
    const legacyResult = s.phase === "over" && p.goalRewardPaid === undefined;
    p.goalRewardPaid ??= false;
    if (p.out || p.goalRewardPaid || (s.phase === "over" && !legacyResult)) return;
    if (!goal(id).done) return;
    p.goalRewardPaid = true;
    p.cash += taskReward;
    if (!legacyResult) log("görev ödülünü aldı.", id, taskReward);
  });
}
function mission() {
  const id = room.playing ? room.seat : s.id;
  const reveal = () => {
    const t = goal(id);
    const progress = t.paid ? t.target : t.value;
    show(
      t.title,
      identity(id) +
        "<p>" +
        t.text +
        '</p><progress class="goal" max="' +
        t.target +
        '" value="' +
        progress +
        '"></progress><b>' +
        progress.toLocaleString("tr-TR") +
        " / " +
        t.target.toLocaleString("tr-TR") +
        "</b><p>" +
        (t.paid
          ? "Görev tamamlandı. " + money(taskReward) + " nakit ödül bakiyene eklendi."
          : "Görevi tamamladığın anda bakiyene " + money(taskReward) + " nakit eklenir.") +
        "</p>",
      [["Gizle", close, true]],
    );
  };
  if (room.playing) return reveal();
  show(
    "Gizli görev",
    identity(id) +
      "<p>Ekrana yalnızca sen bakarken görevini aç. Sırayı vermeden önce gizle.</p>",
    [
      ["Vazgeç", close],
      ["Görevimi göster", reveal, true],
    ],
  );
}
const loanPrincipal = 1500;
const loanPeriods = 5;
function deferredPayment(amount) {
  return Math.max(50, Math.ceil(amount * 4));
}
const earlyInstallmentDiscount = 50;
const emergencyRepayment = (principal) => Math.ceil(principal * 2.25);
const budgetLoanMultiplier = 5;
function budgetInstallment(loan, round = s.round) {
  return loan.firstRound <= round ? Math.ceil(loan.balance / loan.periods) : 0;
}
function recordBudgetInstallment(paid) {
  const p = me();
  p.budgetLoans = p.budgetLoans.flatMap((loan) => {
    const due = budgetInstallment(loan);
    if (!due) return [loan];
    loan.balance -= due;
    loan.periods--;
    return loan.balance ? [loan] : [];
  });
  p.payment = { round: s.round, paid: paid + (p.payment?.round === s.round ? p.payment.paid : 0) };
  const row = s.statement?.find((entry) => entry.id === s.id);
  if (row) {
    row.installment = (row.installment || 0) + paid;
    row.cash -= paid;
  }
  log("özel bütçe kredisi taksitini ödedi.", s.id, -paid);
}
function installmentAtRate(rate) {
  return loanPrincipal / loanPeriods + (loanPrincipal * rate) / 100;
}
function payment(p, rate = normalLoanRate) {
  if (p.legacyLoan) return Math.ceil(p.loan / p.periods);
  if (p.emergencyLoan) return Math.floor(p.loan / p.periods);
  if (p.combinedLoan)
    return Math.floor(p.loan / p.periods) + installmentAtRate(rate) - installmentAtRate(normalLoanRate);
  return installmentAtRate(rate);
}
function currentLoanDue(p) {
  return payment(p, p.fixedDeferredPayment ? normalLoanRate : currentInterestRate()) + (p.loanLateFee || 0);
}
function recordInstallment(paid, early = false) {
  const p = me();
  p.loan -= payment(p);
  p.periods--;
  delete p.loanLateFee;
  delete p.fixedDeferredPayment;
  if (!p.periods) closeLoan(p);
  if (early) {
    if (p.loan) p.prepaidInstallment = true;
  } else {
    p.payment = { round: s.round, paid };
  }
  const row = s.statement?.find((x) => x.id === s.id);
  if (row) {
    row.installment = (row.installment || 0) + paid;
    row.cash -= paid;
  }
  if (!early) log("kredi taksiti ödedi", s.id, -paid);
}
function closeLoan(p) {
  p.loan = p.periods = 0;
  delete p.nextLoanRound;
  delete p.legacyLoan;
  delete p.emergencyLoan;
  delete p.combinedLoan;
  delete p.loanDeferred;
  delete p.loanLateFee;
  delete p.fixedDeferredPayment;
  delete p.prepaidInstallment;
}
function takeLoan(principal = loanPrincipal, emergency = false) {
  const p = me();
  const balance = p.loan || 0;
  const newDebt = emergency ? emergencyRepayment(principal) : loanPeriods * installmentAtRate(normalLoanRate);
  p.cash += principal;
  p.loan = balance + newDebt;
  p.periods = Math.min(loanPeriods, p.loan);
  p.emergencyLoan = emergency || (balance > 0 && !!p.emergencyLoan);
  p.combinedLoan = balance > 0;
  delete p.legacyLoan;
  delete p.prepaidInstallment;
}
function bankOps() {
  const p = me(),
    list = [];
  const normalTotal = loanPeriods * installmentAtRate(normalLoanRate);
  list.push([
    "loan",
    loanPrincipal,
    "Kredi al",
    p.loan
      ? `Mevcut kalan borçla birleşir. Yeni toplam ${money(p.loan + normalTotal + (p.loanLateFee || 0))}, vade ${loanPeriods} sıra.`
      : `Gelecek sırandan itibaren ${loanPeriods} × ${money(installmentAtRate(normalLoanRate))}. Normal toplam ${money(normalTotal)}.`,
  ]);
  if (p.loan) {
    const discount = p.legacyLoan || p.emergencyLoan ? 0 : earlyInstallmentDiscount;
    const fee = p.loanLateFee || 0;
    if (!p.prepaidInstallment)
      list.push([
        "prepay",
        -payment(p) - fee + (p.fixedDeferredPayment ? 0 : discount),
        "Sonraki taksiti erken öde",
        (discount && !p.fixedDeferredPayment ? `${money(discount)} erken ödeme indirimi. ` : "") +
          "Varsa gecikme bedeli eklenir. Bir sonraki sıranda bu taksit tekrar kesilmez.",
      ]);
    const payoffDiscount = Math.min(100, discount * p.periods);
    list.push([
      "pay",
      -p.loan - fee + payoffDiscount,
      "Krediyi kapat",
      p.periods + " taksit kaldı" + (payoffDiscount ? ` · ${money(payoffDiscount)} erken kapama indirimi` : ""),
    ]);
  }
  for (const i of owned(s.id)) {
    const lien = s.liens?.[i],
      price = tiles[i].price / 2;
    if (lien)
      list.push([
        "free" + i,
        -lien,
        tiles[i].name,
        "İpoteği kaldır ve yeniden kira kazan.",
        i,
      ]);
    else if (canMortgage(i))
      list.push([
        "pledge" + i,
        price,
        tiles[i].name,
        "İpotek koy · Kaldırma bedeli " + money(Math.round(price * 1.1)),
        i,
      ]);
  }
  return list;
}
function canMortgage(i) {
  return s.owner[i] === s.id && !tiles[i].resort && !s.liens?.[i] && !structures(i).length;
}
function mortgage(i, amount) {
  s.liens ??= {};
  s.liens[i] = Math.round(amount * 1.1);
}
function transact(op) {
  const item = bankOps().find((x) => x[0] === op);
  if (
    !item ||
    me().cash + item[1] < 0 ||
    me().out ||
    !["roll", "end"].includes(s.phase)
  )
    return;
  const [key, amount, label, , i] = item;
  if (key === "loan") {
    takeLoan();
    return endAction("Banka · " + label, s.id, amount);
  }
  if (key === "prepay") {
    me().cash += amount;
    recordInstallment(-amount, true);
    return endAction("sonraki kredi taksitini erken ödedi.", s.id, amount);
  }
  if (i === undefined) closeLoan(me());
  else if (amount > 0) mortgage(i, amount);
  else delete s.liens[i];
  me().cash += amount;
  endAction("Banka · " + label, s.id, amount);
}
function bank() {
  const options = bankOps();
  const rate = currentInterestRate();
  const budgetDue = (me().budgetLoans || []).reduce((sum, loan) => sum + budgetInstallment(loan, s.round + 1), 0);
  show(
    "Banka",
    identity(s.id) +
      '<div class="metrics"><div>Nakit<b>' +
      money(me().cash) +
      "</b></div><div>Toplam borç<b>" +
      money(debt(s.id)) +
      "</b></div></div><p>" +
      (me().loan && (me().legacyLoan || me().emergencyLoan)
        ? `Vadendeki taksit ${money(payment(me()))}.`
        : `Taksit her sıranın başında ödenir. Normal faiz %${normalLoanRate}. Bu tur faiz %${rate}, taksit ${money(me().loan ? payment(me(), rate) : installmentAtRate(rate))}.`) +
      " Nakit yetmezse bankaya satacağın mülkü sen seçersin.</p><p>Sadece boş arsalar ipotek edilir. İpotekliyken kira, ticaret ve inşaat durur.</p>" +
      (budgetDue ? `<p>Sıradaki özel bütçe kredisi taksiti ${money(budgetDue)}.</p>` : "") +
      (me().loanLateFee ? `<p>Gecikme bedeli dahil taksit ${money(currentLoanDue(me()))}.</p>` : "") +
      (me().prepaidInstallment ? "<p>Bir sonraki taksitin ödendi.</p>" : "") +
      options
        .map(
          ([, amount, title, desc]) =>
            '<button class="operation" ' +
            (me().cash + amount < 0 ? "disabled" : "") +
            "><span>" +
            title +
            "<small>" +
            desc +
            "</small></span><b>" +
            (amount > 0 ? "+" : "") +
            money(amount) +
            "</b></button>",
        )
        .join(""),
  );
  modal.querySelectorAll(".operation").forEach(
    (b, j) =>
      (b.onclick = () => {
        const [key, amount, title, desc] = options[j];
        show(
          title,
          (key === "loan"
            ? "<p>Faiz olayları taksiti değiştirir.</p>"
            : "") +
            "<p>" +
            desc +
            "</p><p>İşlem sonrası nakit <b>" +
            money(me().cash + amount) +
            "</b></p>",
          [
            ["Geri", bank],
            [
              "Onayla",
              () => {
                if (!room.playing) return transact(key);
                close();
                const msg = {
                  type: "choice",
                  step: { op: "bankOp", key },
                  revision: room.revision,
                };
                if (!room.seat) return act(0, msg);
                room.waiting = true;
                lockBoard();
                send(room.link, msg);
              },
              true,
            ],
          ],
        );
      }),
  );
}
function standings(ids) {
  const order = ids.concat(s.players.flatMap((p, i) => (p.out ? [i] : [])));
  return order
    .map((i, j) => {
      const p = s.players[i],
        t = goal(i);
      return (
        '<details class="score" ' +
        (!j ? "open" : "") +
        "><summary>" +
        identity(i) +
        "<b>" +
        (p.out ? "İflas" : money(worth(i))) +
        "</b></summary><p>" +
        beachCount(i) +
        " tatil bölgesi · " +
        completeGroups(i).length +
        " tam grup · " +
        owned(i).length +
        " mülk · " +
        owned(i).flatMap(structures).length +
        " yapı · " +
        (p.wins || 0) +
        " ihale</p><p>Nakit " +
        money(p.cash) +
        " · Borç " +
        money(debt(i)) +
        "<br>Alınan kira " +
        money(p.earned || 0) +
        " · Ödenen kira " +
        money(p.spent || 0) +
        "</p><b>" +
        t.title +
        " · " +
        (t.paid ? money(taskReward) + " ödendi" : "Tamamlanmadı") +
        "</b><small>" +
        t.text +
        "</small></details>"
      );
    })
    .join("");
}
