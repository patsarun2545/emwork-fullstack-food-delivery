const { execSync } = require("child_process");

const tests = [
  "part1-technical/q1-rider-assignment.test.js",
  "part1-technical/q2-revenue-ranking.test.js",
  "part1-technical/q3-inventory-fix.test.js",
  "part2-system-design/q5-cancellation-crisis.test.js",
  "part3-ai/q6-eta-predictor.test.js",
  "part3-ai/q7-dynamic-pricing.test.js",
];

console.log("\n" + "=".repeat(60));
console.log("   EMWORK FULLSTACK FOOD DELIVERY — TEST ALL");
console.log("=".repeat(60));

tests.forEach((file) => {
  try {
    const output = execSync(`node ${file}`, { encoding: "utf8" });
    console.log(output);
  } catch (err) {
    console.error(`❌ Error in ${file}:`, err.message);
  }
});

console.log("=".repeat(60));
console.log("✅ ทดสอบครบทุกข้อแล้ว!");
console.log("=".repeat(60));
