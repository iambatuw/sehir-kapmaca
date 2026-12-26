// Keep only the latest action for screen reader announcements.
function log(message, player = s.id, amount = null) {
  s.log = [[message, player, s.round, amount]];
}
function announceMove() {
  const [message, id, , amount] = s.log?.[0] || [];
  if (!message) return;
  const name = s.players[id]?.name;
  const prefix = name && !message.startsWith(name + " ") ? name + " " : "";
  const text = prefix + message + (amount ? " " + money(amount) : "");
  const region = $("#announce");
  if (region && region.textContent !== text) region.textContent = text;
}
