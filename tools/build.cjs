"use strict";
// From repository root, Node 20+ with bsdtar. Builds only the App and Helper.
const fs = require("fs"),
  crypto = require("crypto"),
  assert = require("assert/strict");
const tar = (...args) =>
  require("child_process").execFileSync(process.env.BSDTAR || "tar", args);
const read = (p) => fs.readFileSync(p, "utf8"),
  json = (p) => JSON.parse(read(p));
const write = (p, x) => fs.writeFileSync(p, JSON.stringify(x, null, 2) + "\n");
const hash = (p) =>
  crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const version = "0.1.51",
  app = "bimmerhub_cid_bg",
  helper = "bimmerhub-cid-bg",
  renderer = "mgu-render";
const out = fs.mkdtempSync("build-"),
  check = out + "/check";
fs.cpSync("apps/turn-video", out + "/package", { recursive: true });
fs.cpSync("native/cid-helper", out, { recursive: true });
const online = json("catalog.json"),
  row = (id) => online.components.find((e) => e.id === id);
const meta = json(out + "/component.json");
assert.equal(meta.id, helper);
assert.equal(meta.version, version);
assert.equal(meta.uninstallable, true);
assert.equal(json(out + "/package/package.json").version, version);
assert.equal(row(app).requires[helper], version);
assert.equal(row(app).requires[renderer], "0.6.26");
assert(!row(renderer));
for (const f of meta.files) f.sha256 = hash(out + "/files/" + f.path);
write(out + "/component.json", meta);
for (const id of [helper, app]) {
  const name = id + "@" + version + ".tgz",
    file = out + "/" + name;
  const paths =
    id === app
      ? ["package"]
      : [
          "component.json",
          ...meta.files.map((f) => "files/" + f.path),
          ...meta.units.map((u) => "units/" + u.name),
        ];
  tar("--format", "ustar", "-czf", file, "-C", out, ...paths);
  // Match the original 0755 directories and 0644 files on Windows too.
  const z = require("node:zlib"),
    buf = z.gunzipSync(fs.readFileSync(file));
  for (let pos = 0; buf[pos]; ) {
    const h = buf.subarray(pos, pos + 512);
    const len = parseInt(h.toString("ascii", 124, 136), 8);
    assert.ok(Number.isSafeInteger(len) && len >= 0);
    assert.ok([48, 53].includes(h[156]));
    h.write(h[156] === 53 ? "0000755" : "0000644", 100);
    h[107] = 0;
    h.fill(32, 148, 156);
    h.write(
      h
        .reduce((a, b) => a + b, 0)
        .toString(8)
        .padStart(6, "0"),
      148,
    );
    h[154] = 0;
    pos += 512 + Math.ceil(len / 512) * 512;
  }
  fs.writeFileSync(file, z.gzipSync(buf));
  console.log(name, hash(file));
}
fs.mkdirSync(check);
for (const id of [app, helper])
  tar("-xf", out + "/" + id + "@" + version + ".tgz", "-C", check);
for (const f of meta.files)
  assert.equal(hash(check + "/files/" + f.path), f.sha256);
for (const p of ["package", "files", "units", "component.json"])
  assert.deepEqual(snapshot(out, p), snapshot(check, p));
function snapshot(dir, p) {
  if (fs.statSync(dir + "/" + p).isFile()) return hash(dir + "/" + p);
  return Object.fromEntries(
    fs.readdirSync(dir + "/" + p).map((n) => [n, snapshot(dir, p + "/" + n)]),
  );
}
const vm = require("vm"),
  { EventEmitter } = require("events");
function load(dir, key) {
  const m = { exports: {} },
    mocks = {
      events: { EventEmitter },
      fs: { constants: {} },
      net: {},
      "./mgu_render_client": {},
    };
  vm.runInNewContext(
    fs.readFileSync(dir + "/" + key + ".js", "utf8"),
    {
      module: m,
      require: (id) => mocks[id] || load(dir, id),
      setTimeout: () => 0,
      clearTimeout: () => {},
    },
    { timeout: 500 },
  );
  return m.exports;
}
for (const opt of [{}, { pct: 75, x: 10, y: 20, radius: 8 }, { fixed: true }]) {
  const { Relay } = load(check + "/package/javascript", "relay");
  const { serve } = load(check + "/files", "daemon");
  const log = [],
    a = new EventEmitter(),
    b = new EventEmitter(),
    g = new EventEmitter(),
    queue = [];
  for (const [x, y] of [
    [a, b],
    [b, a],
  ]) {
    x.writable = true;
    x.write = (s) => {
      log.push(s.trim());
      queue.push(() => y.emit("data", s));
      return true;
    };
    x.end = x.destroy = () => {};
  }
  g.place = (o) => log.push("place:" + o.x + "," + o.w);
  g.close = g.show = g.connect = () => {};
  const r = new Relay(() => a, opt);
  r.on("ready", () => log.push("OK"));
  r.on("renderer-error", () => log.push(r.fault || "FAIL"));
  r.connect();
  serve(() => g)(b);
  g.emit("ready", { w: 1920, h: 720 }, { video: true, modes: ["layer"] });
  while (queue.length) queue.shift()();
  assert.equal(log.at(-1), "OK", log.join(" -> "));
  assert.equal(r.helperVersion, version);
}

console.log(out);
