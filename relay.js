// Brokers see opaque topics and ciphertext. The invitation authenticates discovery.
// Each guest then exchanges messages with the host using its own box key.
function relay(host, code, ready) {
  if (!window.mqtt || !window.nacl) return;
  const enc = new TextEncoder(),
    dec = new TextDecoder();
  const digest = (x) => nacl.hash(enc.encode(x)).slice(0, 32);
  const key = digest("invite:" + code),
    keys = nacl.box.keyPair();
  const hex = (b) =>
    Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
  const base = "sk12/" + hex(digest("room:" + code)) + "/";
  const mine = hex(keys.publicKey);
  const clients = [],
    links = new Map();
  let stopped = false,
    selected;
  function stop() {
    stopped = true;
    clearInterval(loop);
    for (const c of clients) c.end(true);
  }
  room.stopRelay = stop;
  function publish(c, to, text, secret) {
    if (!c.connected || stopped) return;
    const nonce = nacl.randomBytes(24),
      bytes = nacl.secretbox(enc.encode(text), nonce, secret);
    const packet = new Uint8Array(24 + bytes.length);
    packet.set(nonce);
    packet.set(bytes, 24);
    c.publish(base + to, packet, { qos: 1 });
  }
  function link(c, other) {
    const id = hex(other),
      secret = nacl.box.before(other, keys.secretKey);
    const events = {},
      to = host ? id : "host/" + mine;
    let sent = 0,
      received = 0;
    const channel = {
      broker: c,
      open: true,
      last: Date.now(),
      on(k, fn) {
        events[k] = fn;
      },
      send(text) {
        if (this.open) publish(c, to, JSON.stringify([++sent, text]), secret);
      },
      close() {
        if (!this.open) return;
        this.send("bye");
        this.open = false;
        links.delete(id);
        events.close?.();
      },
      receive(data) {
        const plain = nacl.secretbox.open(
          data.slice(24),
          data.slice(0, 24),
          secret,
        );
        if (!plain) return;
        const [seq, text] = JSON.parse(dec.decode(plain));
        if (seq <= received) return;
        received = seq;
        this.last = Date.now();
        if (text === "bye") return this.close();
        if (text !== "ping") events.data?.(text);
      },
    };
    links.set(id, channel);
    if (host) admit(channel);
    else ready(channel);
    return channel;
  }
  function hello(c) {
    if (!host && !selected) publish(c, "knock", mine, key);
  }
  const loop = setInterval(() => {
    if (!selected && !host) clients.forEach(hello);
    for (const l of links.values()) {
      if (Date.now() - l.last > 45000) l.close();
      else if (!host && room.playing)
        send(l, {
          type: "refresh",
          revision: room.waiting ? -1 : room.revision,
        });
      else l.send("ping");
    }
  }, 6000);
  for (const url of [
    "wss://broker.emqx.io:8084/mqtt",
    "wss://broker.hivemq.com:8884/mqtt",
  ]) {
    const c = mqtt.connect(url, {
      reconnectPeriod: 4000,
      connectTimeout: 9000,
      resubscribe: false,
      queueQoSZero: false,
    });
    clients.push(c);
    c.on("error", () => {});
    c.on("connect", () =>
      c.subscribe(
        host ? [base + "knock", base + "host/+"] : base + mine,
        { qos: 1 },
        (err) => {
          if (!err && !stopped) {
            if (host) ready();
            else hello(c);
          }
        },
      ),
    );
    c.on("message", (topic, bytes, packet) => {
      if (
        stopped ||
        packet.retain ||
        bytes.length < 40 ||
        bytes.length > 210000
      )
        return;
      try {
        const data = new Uint8Array(bytes),
          target = topic.slice(base.length);
        if (host && target.startsWith("host/"))
          return links.get(target.slice(5))?.receive(data);
        if (!host && selected) return selected.receive(data);
        const plain = nacl.secretbox.open(
          data.slice(24),
          data.slice(0, 24),
          key,
        );
        if (!plain) return;
        const id = dec.decode(plain);
        if (!/^[a-f0-9]{64}$/.test(id)) return;
        const other = Uint8Array.from(id.match(/../g), (v) => parseInt(v, 16));
        if (host) {
          if (!links.has(id) && links.size < 16) link(c, other);
          if (links.get(id)?.broker === c) publish(c, id, mine, key);
        } else selected = link(c, other);
      } catch {}
    });
  }
}
