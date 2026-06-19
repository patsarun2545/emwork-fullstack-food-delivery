const { applyGuardrails } = require("./q6-eta-predictor");

console.log("\n===== Q6: AI ETA Guardrail Test =====\n");

const tests = [
  {
    input: { distance_km: 10, weather: "heavy_rain", prep_time_minutes: 15 },
    aiEta: 5,
    label: "AI บอก 5 นาที (ผิดพลาด — ฝนหนัก 10km)",
  },
  {
    input: { distance_km: 2, weather: "clear", prep_time_minutes: 10 },
    aiEta: 18,
    label: "AI บอก 18 นาที (สมเหตุสมผล)",
  },
  {
    input: { distance_km: 5, weather: "rain", prep_time_minutes: 20 },
    aiEta: 3,
    label: "AI บอก 3 นาที (ผิดพลาด — ฝนตก 5km)",
  },
];

tests.forEach(({ input, aiEta, label }) => {
  const aiResponse = {
    eta_minutes: aiEta,
    confidence: "high",
    warning: null,
    error: null,
  };
  const result = applyGuardrails(aiResponse, input);
  console.log(`Test: ${label}`);
  console.log(`  AI บอก    : ${aiEta} นาที`);
  console.log(`  ผลลัพธ์   : ${result.eta_minutes} นาที`);
  console.log(`  Confidence: ${result.confidence}`);
  if (result.warning) console.log(`  ⚠️  ${result.warning}`);
  console.log();
});
