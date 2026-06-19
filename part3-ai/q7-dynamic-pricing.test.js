const {
  applyPricingGuardrails,
  calculateIncentive,
} = require("./q7-dynamic-pricing");

console.log("\n===== Q7: Dynamic Pricing Guardrail Test =====\n");

const pricingTests = [
  { multiplier: 3.5, basePrice: 50, label: "AI แนะนำ 3.5x (เกินเพดาน 2x)" },
  { multiplier: 1.5, basePrice: 50, label: "AI แนะนำ 1.5x (ปกติ)" },
  { multiplier: 1.8, basePrice: 150, label: "AI แนะนำ 1.8x แต่ราคาเกิน ฿200" },
  {
    multiplier: 0.5,
    basePrice: 50,
    label: "AI แนะนำ 0.5x (ต่ำกว่าปกติ — Min Cap)",
  },
];

pricingTests.forEach(({ multiplier, basePrice, label }) => {
  const result = applyPricingGuardrails(multiplier, basePrice);
  console.log(`Test: ${label}`);
  console.log(`  AI Multiplier  : ${multiplier}x`);
  console.log(
    `  Final Multiplier: ${result.multiplier}x ${result.wasOverridden ? "(ถูก Cap ✅)" : ""}`,
  );
  console.log(`  Final Price    : ฿${result.finalPrice}`);
  if (result.displayMessage)
    console.log(`  Display        : ${result.displayMessage}`);
  console.log();
});

console.log("===== Incentive by Cancellation Rate =====\n");
async function runIncentiveTest() {
  const zones = [
    { id: 1, rate: 0.3, label: "Zone 1 — Crisis (30%)" },
    { id: 2, rate: 0.18, label: "Zone 2 — Warning (18%)" },
    { id: 3, rate: 0.05, label: "Zone 3 — Normal (5%)" },
  ];
  for (const zone of zones) {
    const result = await calculateIncentive(zone.id, async () => zone.rate);
    console.log(`${zone.label}`);
    console.log(`  Bonus: ฿${result.bonus} ${result.label || "(ไม่มีโบนัส)"}`);
    console.log();
  }
}

runIncentiveTest().catch(console.error);
