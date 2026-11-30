"use strict";
/* Game rules. A direct port of the original GameController. No DOM code here. */
class Game {
  constructor(part) {
    this.P = part;
    this.itemMap = Object.fromEntries(part.items.map((x) => [x.id, x]));
    this.puzzleMap = Object.fromEntries(part.puzzles.map((x) => [x.id, x]));
    this.objMap = Object.fromEntries(part.objects.map((x) => [x.id, x]));
    this.locMap = Object.fromEntries(part.locations.map((x) => [x.id, x]));
    this.evMap = Object.fromEntries(part.evidence.map((x) => [x.id, x]));
    this.onMessage = () => {};
    this.reset();
  }

  reset() {
    this.locId = this.P.start;
    this.inventory = new Set();
    this.collected = new Set();
    this.evidenceFound = new Set();
    this.solved = new Set();
    this.unlocked = new Set(this.P.baseUnlocked);
    this.eventsDone = new Set();
    this.usedObjects = new Set();
    this.selected = null;
  }

  say(text) { this.onMessage(text); }

  get loc() { return this.locMap[this.locId]; }
  allEvidence() { return this.evidenceFound.size >= this.P.evidence.length; }
  allPuzzles() { return this.solved.size >= this.P.puzzles.length; }

  /* ---------- items ---------- */
  pickUp(id) {
    if (this.collected.has(id)) return this.say("You already took this item.");
    this.collected.add(id);
    this.inventory.add(id);
    const ev = this.P.autoEvidence[id];
    if (ev) this.evidenceFound.add(ev);
    this.say("Received: " + this.itemMap[id].name);
  }

  collectEvidence(id) {
    if (!this.evidenceFound.has(id)) {
      this.evidenceFound.add(id);
      this.say("Evidence found: " + this.evMap[id].title);
    }
  }

  /* Tap an inventory item: select, deselect, or try to combine with the selected one. */
  tapInventory(id) {
    if (!this.selected) { this.selected = id; return this.say("Selected: " + this.itemMap[id].name); }
    if (this.selected === id) { this.selected = null; return this.say("Selection cancelled."); }
    this.combine(this.selected, id);
  }

  combine(a, b) {
    for (const [x, y, result] of this.P.combos) {
      if ((a === x && b === y) || (a === y && b === x)) {
        if (!this.inventory.has(a) || !this.inventory.has(b)) { this.say("You need both items to combine them."); return false; }
        this.inventory.delete(a);
        this.inventory.delete(b);
        this.inventory.add(result);
        this.selected = null;
        this.say("Items combined: " + this.itemMap[result].name);
        return true;
      }
    }
    this.say("These items cannot be combined.");
    return false;
  }

  useSelectedOn(objId) {
    if (!this.selected) { this.say("Select an item in your inventory first."); return false; }
    const o = this.objMap[objId];
    if (!o.need) { this.say("No item is needed here."); return false; }
    if (o.need !== this.selected) { this.say("This item does not fit here."); return false; }
    this.inventory.delete(this.selected);
    this.selected = null;
    this.usedObjects.add(objId);
    if (o.reward) this.pickUp(o.reward);
    if (o.rewardEvidence) this.collectEvidence(o.rewardEvidence);
    this.unlockByProgress();
    this.triggerEvents();
    this.say(o.msg || "Item used.");
    return true;
  }

  useObject(objId) {
    const o = this.objMap[objId];
    if (o.need && !this.inventory.has(o.need)) return this.say("You need: " + this.itemMap[o.need].name);
    if (o.puzzle) return this.say("You need to solve: " + this.puzzleMap[o.puzzle].title);
    this.say(o.desc);
  }

  /* ---------- puzzles ---------- */
  piecesFound(p) { return p.pieces.filter((id) => this.inventory.has(id)).length; }
  foundTokens(p) { return p.pieces.filter((id) => this.inventory.has(id)).map((id) => this.itemMap[id].token || "?"); }

  accepts(p, answer) {
    const n = (s) => s.trim().toLowerCase().replace(/\s+/g, "");
    return p.answers.some((a) => n(a) === n(answer));
  }

  solve(id, answer) {
    const p = this.puzzleMap[id];
    if (this.solved.has(id)) { this.say("This puzzle is already solved."); return true; }
    if (!this.accepts(p, answer)) { this.say("Wrong. Study the clues again."); return false; }
    this.solved.add(id);
    p.pieces.forEach((pid) => this.inventory.delete(pid));
    if (p.rewardItem) this.pickUp(p.rewardItem);
    if (p.rewardEvidence) this.collectEvidence(p.rewardEvidence);
    this.unlockByProgress();
    this.triggerEvents();
    this.say("Puzzle solved.");
    return true;
  }

  /* ---------- movement ---------- */
  unlockByProgress() {
    this.P.baseUnlocked.forEach((l) => this.unlocked.add(l));
    for (const r of this.P.unlockRules) if (r.all.every((p) => this.solved.has(p))) this.unlocked.add(r.loc);
  }

  go(id) {
    if (!this.unlocked.has(id)) return this.say("This location is not available yet.");
    if (!this.loc.exits.includes(id)) return this.say("You can't get there from here.");
    this.locId = id;
    this.selected = null;
    this.unlockByProgress();
    this.triggerEvents();
  }

  triggerEvents() {
    for (const e of this.P.events) {
      if (e.loc !== this.locId || this.eventsDone.has(e.id)) continue;
      const pOk = (e.puzzles || []).every((p) => this.solved.has(p));
      const eOk = (e.evidence || []).every((x) => this.evidenceFound.has(x));
      if (pOk && eOk) { this.eventsDone.add(e.id); this.say(e.msg); return; }
    }
  }

  availableEndings() { return this.P.endings.filter((e) => e.ok(this)); }

  /* ---------- save / load ---------- */
  serialize() {
    return JSON.stringify({
      v: 1, loc: this.locId,
      inventory: [...this.inventory], collected: [...this.collected], evidence: [...this.evidenceFound],
      solved: [...this.solved], unlocked: [...this.unlocked], events: [...this.eventsDone], used: [...this.usedObjects]
    });
  }

  load(json) {
    try {
      const d = JSON.parse(json);
      if (!d || !this.locMap[d.loc]) return false;
      this.locId = d.loc;
      const fill = (set, arr) => { set.clear(); (arr || []).forEach((x) => set.add(x)); };
      fill(this.inventory, d.inventory); fill(this.collected, d.collected); fill(this.evidenceFound, d.evidence);
      fill(this.solved, d.solved); fill(this.unlocked, d.unlocked); fill(this.eventsDone, d.events); fill(this.usedObjects, d.used);
      this.selected = null;
      this.unlockByProgress();
      return true;
    } catch (e) { return false; }
  }
}
