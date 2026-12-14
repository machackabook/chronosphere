#!/usr/bin/env node
/**
 * CHRONOSPHERE v0.1.0
 * Append-only, SHA-256 chained event timeline.
 * Run: node chronosphere.mjs --self-test
 */
import { createHash } from "node:crypto";
import { appendFile, readFile } from "node:fs/promises";
const hash = value => createHash("sha256").update(value).digest("hex");

export class Chronosphere {
  constructor() { this.events = []; this.lastTime = 0; }
  append(type, payload = {}) {
    if (typeof type !== "string" || !type.trim()) throw new TypeError("event type required");
    const now = Date.now();
    const timestamp = Math.max(now, this.lastTime + 1);
    const previous = this.events.at(-1)?.hash ?? "GENESIS";
    const body = { sequence: this.events.length + 1, timestamp, type, payload, previous };
    const event = Object.freeze({ ...body, hash: hash(JSON.stringify(body)) });
    this.events.push(event); this.lastTime = timestamp;
    return event;
  }
  verify() {
    let previous = "GENESIS";
    for (let i = 0; i < this.events.length; i++) {
      const { hash: actual, ...body } = this.events[i];
      if (body.sequence !== i + 1 || body.previous !== previous || hash(JSON.stringify(body)) !== actual) return { ok:false, at:i+1 };
      previous = actual;
    }
    return { ok:true, count:this.events.length, head:previous };
  }
  async persist(path) {
    for (const event of this.events) await appendFile(path, JSON.stringify(event) + "\n", { flag:"a" });
    return path;
  }
  static async read(path) {
    const log = new Chronosphere();
    const text = await readFile(path, "utf8");
    for (const line of text.split(/\r?\n/).filter(Boolean)) {
      const event = JSON.parse(line); log.events.push(event); log.lastTime = Math.max(log.lastTime, event.timestamp);
    }
    const result = log.verify(); if (!result.ok) throw new Error(`LEDGER_TAMPERED_AT_${result.at}`);
    return log;
  }
}
if (process.argv.includes("--self-test")) {
  const c = new Chronosphere(); c.append("BOOT",{node:"local"}); c.append("CHECK",{ok:true});
  const result = c.verify(); if (!result.ok || result.count !== 2) throw new Error("verification failed");
  console.log("CHRONOSPHERE_SELF_TEST=PASS", JSON.stringify(result));
}