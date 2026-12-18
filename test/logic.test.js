const { test } = require("node:test");
const assert = require("node:assert");
const L = require("../logic.js");

test("seeded generation is reproducible", () => {
  assert.deepStrictEqual(L.generateUsers(7, 50), L.generateUsers(7, 50));
  assert.notDeepStrictEqual(L.generateUsers(7, 50), L.generateUsers(8, 50));
});

test("funnel is monotonic with correct math", () => {
  const users = L.generateUsers(7, 220);
  const f = L.funnel(users);
  assert.strictEqual(f[0].count, users.length);
  for (let i = 1; i < f.length; i++) {
    assert.ok(f[i].count <= f[i - 1].count);
    assert.strictEqual(f[i].dropOff, f[i].prevEligible - f[i].count);
    assert.ok(Math.abs(f[i].pctOfSignup - 100 * f[i].count / f[i].eligible) < 0.11);
  }
});

test("cohorts cover 8 weeks and sum to total", () => {
  const users = L.generateUsers(7, 100);
  const c = L.cohorts(users);
  assert.strictEqual(c.length, 8);
  assert.strictEqual(c.reduce((s, x) => s + x.signups, 0), users.length);
});

test("segment rules filter correctly", () => {
  const users = L.generateUsers(7, 220);
  const seg = L.segment(users, { noCampaign: true, minSignupDaysAgo: 7 });
  assert.ok(seg.every(u => !u.firstCampaign && u.signupDaysAgo >= 7));
  assert.ok(seg.length < users.length);
  assert.strictEqual(L.segment(users, {}).length, users.length);
});

test("campaign simulation is seeded, capped, and ordered", () => {
  const a = L.simulateCampaign({ segmentSize: 500, channel: "whatsapp", sendVolume: 10000, seed: 5 });
  assert.strictEqual(a.sent, 500); // capped at segment size
  assert.ok(a.opens >= a.clicks && a.clicks >= a.conversions);
  assert.deepStrictEqual(a, L.simulateCampaign({ segmentSize: 500, channel: "whatsapp", sendVolume: 10000, seed: 5 }));
  assert.throws(() => L.simulateCampaign({ segmentSize: 1, channel: "sms", sendVolume: 1 }), /Unknown channel/);
});

test("A/B readout: clear winner is significant, noise is not", () => {
  const win = L.abReadout({ aVisitors: 10000, aConversions: 500, bVisitors: 10000, bConversions: 650 });
  assert.strictEqual(win.rateA, 5); assert.strictEqual(win.rateB, 6.5);
  assert.strictEqual(win.upliftPct, 30);
  assert.ok(win.significant && win.pValue < 0.05);
  assert.match(win.verdict, /Variant B wins/);
  const noise = L.abReadout({ aVisitors: 500, aConversions: 25, bVisitors: 500, bConversions: 27 });
  assert.ok(!noise.significant);
  assert.throws(() => L.abReadout({ aVisitors: 10, aConversions: 11, bVisitors: 10, bConversions: 1 }), /exceed/);
});

test("cohort maturity: immature cohorts are censored, not retained", () => {
  const users = L.generateUsers(7, 220);
  const c = L.cohorts(users);
  for (const row of c.slice(0, 4)) { assert.ok(row.retainedObservable); assert.strictEqual(typeof row.retainedPct, "number"); }
  for (const row of c.slice(4)) {
    assert.ok(!row.retainedObservable);
    assert.strictEqual(row.retainedPct, null);
    assert.strictEqual(row.retainedLabel, "not yet observable");
  }
  // No immature account may count as week-4+ retained anywhere.
  assert.ok(users.filter(u => u.cohortWeek >= 5).every(u => !u.retained && !u.retainedObservable));
  const f = L.funnel(users);
  assert.strictEqual(f[3].eligible, 880); // weeks 1-4 only
  assert.strictEqual(f[3].count, users.filter(u => u.retained).length);
  assert.ok(Math.abs(f[3].pctOfEligible - 100 * f[3].count / 880) < 0.11);
  assert.strictEqual(f[3].dropOff, f[3].prevEligible - f[3].count);
});
