// EngageLab core logic. SYNTHETIC seeded data only - fictional B2B SaaS,
// no real users, campaigns, or results. Works in browser (window.EngageLab)
// and Node (module.exports) so calculations are unit-testable.
(function (global) {
  "use strict";
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const PLANS = ["free", "starter", "growth", "enterprise"];
  const INDUSTRIES = ["ecommerce", "fintech", "media", "edtech", "healthtech"];

  // Generate synthetic accounts over 8 cohort weeks.
  function generateUsers(seed = 7, perWeek = 220) {
    const rand = mulberry32(seed);
    const users = [];
    let id = 0;
    for (let week = 1; week <= 8; week++) {
      // Later cohorts activate slightly better (onboarding improvements story).
      const activationBoost = (week - 1) * 0.012;
      for (let i = 0; i < perWeek; i++) {
        const plan = PLANS[Math.min(3, Math.floor(Math.pow(rand(), 1.6) * 4))];
        const planBoost = { free: 0, starter: 0.08, growth: 0.16, enterprise: 0.22 }[plan];
        const activated = rand() < 0.42 + activationBoost + planBoost;
        const firstCampaign = activated && rand() < 0.58 + planBoost;
        const retained = firstCampaign && rand() < 0.55 + planBoost;
        users.push({
          id: ++id, cohortWeek: week, plan,
          industry: INDUSTRIES[Math.floor(rand() * INDUSTRIES.length)],
          signupDaysAgo: (8 - week) * 7 + Math.floor(rand() * 7),
          activated, firstCampaign, retained,
          campaignsSent: firstCampaign ? 1 + Math.floor(rand() * 9) : 0,
          lastActiveDaysAgo: retained ? Math.floor(rand() * 6) : 7 + Math.floor(rand() * 40),
        });
      }
    }
    return users;
  }

  function funnel(users) {
    const stages = [
      ["Signed up", users.length],
      ["Activated", users.filter(u => u.activated).length],
      ["First campaign", users.filter(u => u.firstCampaign).length],
      ["Retained (active wk 4+)", users.filter(u => u.retained).length],
    ];
    return stages.map(([stage, count], i) => ({
      stage, count,
      pctOfSignup: users.length ? +(100 * count / users.length).toFixed(1) : 0,
      stepConversion: i === 0 ? 100 : (stages[i - 1][1] ? +(100 * count / stages[i - 1][1]).toFixed(1) : 0),
      dropOff: i === 0 ? 0 : stages[i - 1][1] - count,
    }));
  }

  function cohorts(users) {
    const weeks = [...new Set(users.map(u => u.cohortWeek))].sort((a, b) => a - b);
    return weeks.map(week => {
      const u = users.filter(x => x.cohortWeek === week);
      const pct = f => u.length ? +(100 * u.filter(f).length / u.length).toFixed(1) : 0;
      return { week, signups: u.length, activationPct: pct(x => x.activated), firstCampaignPct: pct(x => x.firstCampaign), retainedPct: pct(x => x.retained) };
    });
  }

  // Segment rules: {plan?, industry?, minSignupDaysAgo?, noCampaign?, notActivated?, inactiveDays?}
  function segment(users, rules = {}) {
    return users.filter(u =>
      (!rules.plan || u.plan === rules.plan) &&
      (!rules.industry || u.industry === rules.industry) &&
      (rules.minSignupDaysAgo == null || u.signupDaysAgo >= rules.minSignupDaysAgo) &&
      (!rules.noCampaign || !u.firstCampaign) &&
      (!rules.notActivated || !u.activated) &&
      (rules.inactiveDays == null || u.lastActiveDaysAgo >= rules.inactiveDays));
  }

  const CHANNEL_RATES = {
    email: { open: 0.24, clickOfOpen: 0.14, convertOfClick: 0.11 },
    whatsapp: { open: 0.68, clickOfOpen: 0.22, convertOfClick: 0.13 },
    push: { open: 0.09, clickOfOpen: 0.30, convertOfClick: 0.08 },
  };

  function simulateCampaign({ segmentSize, channel, sendVolume, seed = 99 }) {
    const rates = CHANNEL_RATES[channel];
    if (!rates) throw new Error("Unknown channel: " + channel);
    const sent = Math.max(0, Math.min(Math.floor(sendVolume), segmentSize));
    const rand = mulberry32(seed);
    let opens = 0, clicks = 0, conversions = 0;
    for (let i = 0; i < sent; i++) {
      if (rand() < rates.open) { opens++; if (rand() < rates.clickOfOpen) { clicks++; if (rand() < rates.convertOfClick) conversions++; } }
    }
    const pct = (n, d) => d ? +(100 * n / d).toFixed(2) : 0;
    return { channel, segmentSize, sent, opens, clicks, conversions, openRate: pct(opens, sent), clickRate: pct(clicks, sent), conversionRate: pct(conversions, sent), synthetic: true };
  }

  // Two-proportion z-test.
  function abReadout({ aVisitors, aConversions, bVisitors, bConversions }) {
    for (const [n, v] of Object.entries({ aVisitors, aConversions, bVisitors, bConversions })) {
      if (!Number.isFinite(v) || v < 0) throw new Error(n + " must be a non-negative number");
    }
    if (aConversions > aVisitors || bConversions > bVisitors) throw new Error("Conversions cannot exceed visitors");
    const pA = aVisitors ? aConversions / aVisitors : 0;
    const pB = bVisitors ? bConversions / bVisitors : 0;
    const pooled = (aVisitors + bVisitors) ? (aConversions + bConversions) / (aVisitors + bVisitors) : 0;
    const se = Math.sqrt(pooled * (1 - pooled) * (1 / Math.max(1, aVisitors) + 1 / Math.max(1, bVisitors)));
    const z = se ? (pB - pA) / se : 0;
    // Normal CDF approximation (Abramowitz-Stegun 7.1.26 via erf approx).
    const cdf = x => 0.5 * (1 + erf(x / Math.SQRT2));
    const pValue = 2 * (1 - cdf(Math.abs(z)));
    const upliftPct = pA ? +((pB - pA) / pA * 100).toFixed(1) : 0;
    const significant = pValue < 0.05;
    const verdict = !significant
      ? "No statistically significant difference at 95% confidence. Collect more data before shipping."
      : pB > pA
        ? `Variant B wins: ${upliftPct}% relative uplift, significant at 95% confidence. Ship B, then monitor guardrails.`
        : `Variant B loses: ${upliftPct}% relative change, significant at 95% confidence. Keep A.`;
    return {
      rateA: +(100 * pA).toFixed(2), rateB: +(100 * pB).toFixed(2),
      upliftPct, z: +z.toFixed(3), pValue: +pValue.toFixed(4),
      significant, verdict, synthetic: true,
    };
  }
  function erf(x) {
    const s = x < 0 ? -1 : 1; x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }

  const api = { mulberry32, generateUsers, funnel, cohorts, segment, simulateCampaign, abReadout, CHANNEL_RATES, PLANS, INDUSTRIES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.EngageLab = api;
})(typeof window !== "undefined" ? window : globalThis);
