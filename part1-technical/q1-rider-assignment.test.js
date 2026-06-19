const { assignRider, haversineDistance } = require("./q1-rider-assignment");

console.log("\n===== Q1: Smart & Stale Rider Assignment =====\n");

const order = { restaurant: { lat: 13.7563, lng: 100.5018 } };

const riders = [
  {
    id: 1,
    name: "สมชาย",
    lat: 13.76,
    lng: 100.505,
    status: "AVAILABLE",
    rating: 4.5,
    lastUpdatedAt: Date.now() - 60000,
  },
  {
    id: 2,
    name: "วิชัย",
    lat: 13.758,
    lng: 100.503,
    status: "AVAILABLE",
    rating: 4.8,
    lastUpdatedAt: Date.now() - 60000,
  },
  {
    id: 3,
    name: "ประสิทธิ์",
    lat: 13.757,
    lng: 100.502,
    status: "AVAILABLE",
    rating: 4.2,
    lastUpdatedAt: Date.now() - 200000,
  },
];

console.log("Test 1 — มี Rider ในระยะ (Tie-breaker by Rating):");
const r1 = assignRider(order, riders);
console.log(`  ✅ เลือก: ${r1.rider?.name} (Rating: ${r1.rider?.rating})`);
console.log(`  Reason  : ${r1.reason}`);
console.log(
  `  Distance: ${haversineDistance(order.restaurant.lat, order.restaurant.lng, r1.rider?.lat, r1.rider?.lng).toFixed(3)} km`,
);
console.log(`  ⚠️  ประสิทธิ์ถูกกรองออก เพราะพิกัดเก่าเกิน 2 นาที`);

console.log("\nTest 2 — ไม่มี Rider เลย (Fallback):");
const r2 = assignRider(order, []);
console.log(`  ❌ rider: ${r2.rider}`);
console.log(`  Fallback: ${r2.fallbackAction}`);
console.log(`  Reason  : ${r2.reason}`);

console.log("\nTest 3 — Rider อยู่ในรัศมี 10km (Radius Expansion):");
const farRiders = [
  {
    id: 4,
    name: "ไกลแต่มา",
    lat: 13.82,
    lng: 100.5018,
    status: "AVAILABLE",
    rating: 4.0,
    lastUpdatedAt: Date.now() - 60000,
  },
];
const r3 = assignRider(order, farRiders);
console.log(`  ✅ เลือก: ${r3.rider?.name}`);
console.log(`  Radius Used: ${r3.radius} km`);
