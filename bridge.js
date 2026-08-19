import { kv } from "@vercel/kv";

const P1_TTL_SECONDS = 35;
const P2_TTL_SECONDS = 15;
const MAX_SCRIPT_LENGTH = 100000;
const MAX_SENDER_LENGTH = 50;
const MAX_RECEIVERS = 20;

async function parseBody(req) {
  return new Promise((resolve) => {
    if (req.body && typeof req.body === "object") return resolve(req.body);
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try { resolve(JSON.parse(data)); } catch { resolve({}); }
    });
    req.on("error", () => resolve({}));
  });
}

function safeParse(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === "object") return value;
  if (typeof value === "string") {
    try { return JSON.parse(value); } catch { return value; }
  }
  return value;
}

async function pushLog(message) {
  try {
    await kv.lpush("rlle:log", { message, time: Date.now() });
    await kv.ltrim("rlle:log", 0, 29);
  } catch {}
}

async function isBridgeEnabled() {
  const v = await kv.get("rlle:enabled");
  if (v === null || v === undefined) return true;
  return v !== "0" && v !== 0 && v !== false;
}

// Receiver registry helpers
async function getReceivers() {
  const raw = await kv.get("rlle:receivers");
  if (!raw) return {};
  return typeof raw === "object" ? raw : {};
}

async function setReceivers(obj) {
  await kv.set("rlle:receivers", obj);
}

async function pruneReceivers(receivers) {
  const now = Date.now();
  let changed = false;
  for (const id of Object.keys(receivers)) {
    if (now - receivers[id].lastSeen > P2_TTL_SECONDS * 1000) {
      delete receivers[id];
      changed = true;
    }
  }
  return changed;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    const url = new URL(req.url, "https://rlle.vercel.app");
    const action = url.searchParams.get("action");
    if (!action) return res.status(400).json({ ok: false, error: "Missing action" });

    // Player 1 heartbeat — no receiver needed, just marks p1 alive
    if (action === "connect") {
      if (!(await isBridgeEnabled())) {
        return res.status(503).json({ ok: false, error: "Bridge is turned off", disabled: true });
      }
      const role = url.searchParams.get("role");
      if (role !== "p1" && role !== "p2") {
        return res.status(400).json({ ok: false, error: "Invalid role" });
      }
      if (role === "p1") {
        const ttl = P1_TTL_SECONDS;
        await kv.set("rlle:seen:p1", "1", { ex: ttl });
        return res.status(200).json({ ok: true });
      }
      // p2 registers with a name and gets assigned an id
      const name = (url.searchParams.get("name") || "").trim().slice(0, MAX_SENDER_LENGTH) || "Unknown";
      const id = url.searchParams.get("id") || null;
      if (!id) return res.status(400).json({ ok: false, error: "Missing receiver id" });

      const receivers = await getReceivers();
      receivers[id] = { name, lastSeen: Date.now() };
      if (Object.keys(receivers).length > MAX_RECEIVERS) {
        // evict the oldest
        const oldest = Object.entries(receivers).sort((a, b) => a[1].lastSeen - b[1].lastSeen)[0][0];
        delete receivers[oldest];
      }
      await setReceivers(receivers);
      return res.status(200).json({ ok: true, id });
    }

    // Send a script — either to everyone or to a specific receiver id
    if (action === "send") {
      if (!(await isBridgeEnabled())) {
        return res.status(503).json({ ok: false, error: "Bridge is turned off", disabled: true });
      }
      const body = await parseBody(req);
      const script = body.script;
      if (typeof script !== "string" || script.length === 0) {
        return res.status(400).json({ ok: false, error: "Script is empty" });
      }
      if (script.length > MAX_SCRIPT_LENGTH) {
        return res.status(400).json({ ok: false, error: "Script is too large" });
      }
      let sender = typeof body.sender === "string" ? body.sender.trim() : "";
      if (sender.length === 0) sender = "Unknown";
      if (sender.length > MAX_SENDER_LENGTH) sender = sender.slice(0, MAX_SENDER_LENGTH);

      const targetId = body.target || null; // null = broadcast to all

      const payload = { script, sender, time: Date.now() };

      if (targetId) {
        // targeted send
        await kv.rpush("rlle:scripts:" + targetId, payload);
        await pushLog("Script from " + sender + " → " + targetId + " (" + script.length + " chars)");
      } else {
        // broadcast — push to each known receiver's queue
        const receivers = await getReceivers();
        await pruneReceivers(receivers);
        const ids = Object.keys(receivers);
        if (ids.length === 0) {
          // fallback global channel so it still works with old P2 scripts
          await kv.rpush("rlle:scripts:all", payload);
        } else {
          await Promise.all(ids.map(id => kv.rpush("rlle:scripts:" + id, payload)));
        }
        await pushLog("Script broadcast from " + sender + " (" + script.length + " chars)");
      }

      return res.status(200).json({ ok: true });
    }

    // Player 2 polls its own queue
    if (action === "poll") {
      if (!(await isBridgeEnabled())) {
        return res.status(503).json({ ok: false, error: "Bridge is turned off", disabled: true });
      }
      const id = url.searchParams.get("id");
      if (!id) return res.status(400).json({ ok: false, error: "Missing receiver id" });

      // renew presence
      const receivers = await getReceivers();
      if (receivers[id]) {
        receivers[id].lastSeen = Date.now();
        await setReceivers(receivers);
      }

      // check personal queue first, then global fallback
      let raw = await kv.lpop("rlle:scripts:" + id);
      if (!raw) raw = await kv.lpop("rlle:scripts:all");

      if (!raw) return res.status(200).json({ ok: true, script: null, sender: null });

      const parsed = safeParse(raw);
      let script = null, sender = null;
      if (parsed && typeof parsed === "object" && typeof parsed.script === "string") {
        script = parsed.script;
        sender = parsed.sender ?? null;
      } else if (typeof parsed === "string") {
        script = parsed;
      }

      return res.status(200).json({ ok: true, script, sender });
    }

    // List online receivers
    if (action === "receivers") {
      const receivers = await getReceivers();
      await pruneReceivers(receivers);
      const list = Object.entries(receivers).map(([id, v]) => ({
        id,
        name: v.name,
        lastSeen: v.lastSeen,
      }));
      return res.status(200).json({ ok: true, receivers: list });
    }

    if (action === "status") {
      const [p1, queueLength, enabled] = await Promise.all([
        kv.get("rlle:seen:p1"),
        kv.llen("rlle:scripts:all"),
        isBridgeEnabled(),
      ]);
      const receivers = await getReceivers();
      await pruneReceivers(receivers);
      const receiverList = Object.entries(receivers).map(([id, v]) => ({
        id, name: v.name, lastSeen: v.lastSeen,
      }));
      return res.status(200).json({
        ok: true,
        p1Connected: !!p1,
        p2Connected: receiverList.length > 0,
        receivers: receiverList,
        queueLength: queueLength || 0,
        enabled,
      });
    }

    if (action === "set_enabled") {
      const value = url.searchParams.get("value");
      if (value !== "0" && value !== "1") {
        return res.status(400).json({ ok: false, error: "value must be 0 or 1" });
      }
      await kv.set("rlle:enabled", value);
      await pushLog("Bridge turned " + (value === "1" ? "ON" : "OFF"));
      return res.status(200).json({ ok: true, enabled: value === "1" });
    }

    if (action === "reset") {
      const receivers = await getReceivers();
      const cleanupKeys = ["rlle:seen:p1", "rlle:receivers", "rlle:scripts:all"];
      for (const id of Object.keys(receivers)) {
        cleanupKeys.push("rlle:scripts:" + id);
      }
      await Promise.all(cleanupKeys.map(k => kv.del(k)));
      await pushLog("State reset");
      return res.status(200).json({ ok: true });
    }

    if (action === "repo") {
      const owner = process.env.VERCEL_GIT_REPO_OWNER || null;
      const repo = process.env.VERCEL_GIT_REPO_SLUG || null;
      if (!owner || !repo) {
        return res.status(200).json({ ok: false, error: "Repo info not available" });
      }
      return res.status(200).json({ ok: true, owner, repo });
    }

    if (action === "log") {
      const logEntries = await kv.lrange("rlle:log", 0, 19);
      const log = (logEntries || []).map(safeParse).filter(Boolean);
      return res.status(200).json({ ok: true, log });
    }

    return res.status(400).json({ ok: false, error: "Unknown action: " + action });
  } catch (err) {
    console.error("RLLE bridge error:", err);
    return res.status(500).json({ ok: false, error: "Internal error" });
  }
}
