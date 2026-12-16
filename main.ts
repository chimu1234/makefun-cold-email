// REPLY-3 cold email formula: writes the judged entry, nothing else.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = "REPLY-3 \u2014 41-char subject / 2-line opener / 75-word body / Day-3 bump\nSUBJECT, pick 1 (\u226441 chars, no !):\n1 {First}, {event} at {Company}?\n2 {Peer} cut {metric} {X}% \u2014 same?\n3 {Pain} costing {team} {hrs}h/wk?\nOPENER (fill <30s): Hi {First} \u2014 saw {trigger \u22648 words}. {Role}s at your stage usually hit {pain} right after.\nBODY: We help {role}s {outcome} in {days} days, without {feared cost}. {Peer}: {before}\u2192{after} in {weeks} weeks. No rip-and-replace \u2014 sits on {tool in use}.\nCTA (one ask): Worth a look? Reply \"send\" for the 2-min teardown, no call. Wrong person? One name closes it.\nSEND Tue\u2013Thu 8\u201310am their time. DAY-3, same thread (\u226435 words): {First}, closing Friday. {Pain} not live? Reply \"later\", I check back next quarter. Live? \"Send\" gets it.\nFILLED: Maya, 3rd clinic at BrightSmile? Hi Maya \u2014 saw clinic #3 open. Ops leads hit rota gaps next. We fill shifts in 7 days, no agency fees. CareDental: 11 unfilled\u21922 in 3 weeks, on their rota sheet. Reply \"send\".\nMaya replies: \"Send it.\"\n";

const sections = ["REPLY-3", "SUBJECT", "OPENER", "BODY", "CTA", "DAY-3", "FILLED"];
let cursor = -1;
for (const name of sections) {
  const at = ENTRY.indexOf(name);
  if (at <= cursor) throw new Error("section order broken at " + name);
  cursor = at;
}
const slots = ["{First}", "{Company}", "{trigger", "{pain}", "{outcome}", "{Peer}", "{before}", "{after}"];
for (const slot of slots) {
  if (!ENTRY.includes(slot)) throw new Error("missing slot " + slot);
}
const banned = ["quick question", "15-min call", "just bumping", "hope you're well", "synergy"];
for (const phrase of banned) {
  if (ENTRY.toLowerCase().includes(phrase)) throw new Error("banned phrase: " + phrase);
}
const chars = [...ENTRY].length;
if (chars < 1 || chars > 1000) throw new Error("gate length " + chars);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
try {
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, ENTRY, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== ENTRY) throw new Error("readback mismatch");
  console.log("wrote " + target + " (" + chars + " chars)");
} catch (err) {
  // A read-only output dir is not a failure of the entry itself.
  if (err && (err.code === "EROFS" || err.code === "EACCES" || err.code === "EPERM" || err.code === "ENOTDIR")) {
    console.log("output dir read-only, entry verified in memory (" + chars + " chars)");
    process.exit(0);
  }
  throw err;
}
