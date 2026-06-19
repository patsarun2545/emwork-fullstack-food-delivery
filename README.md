# EMWORK Fullstack Food Delivery Exam

## Structure

| File                                           | Topic                          | Score |
| ---------------------------------------------- | ------------------------------ | ----- |
| part1-technical/q1-rider-assignment.js         | Smart Rider Assignment         | 15    |
| part1-technical/q2-revenue-ranking.sql         | SQL Revenue Ranking            | 10    |
| part1-technical/q3-inventory-fix.js            | Race Condition Fix             | 15    |
| part2-system-design/q4-realtime-tracking.md    | Live Tracking Architecture     | 15    |
| part2-system-design/q5-cancellation-crisis.sql | Cancellation & Fraud Detection | 15    |
| part3-ai/q6-eta-predictor.js                   | AI ETA Predictor               | 10    |
| part3-ai/q7-dynamic-pricing.js                 | Dynamic Pricing Engine         | 20    |

## How to Run

### รันแยกทีละข้อ

node part1-technical/q1-rider-assignment.test.js
node part1-technical/q2-revenue-ranking.test.js
node part1-technical/q3-inventory-fix.test.js
node part2-system-design/q5-cancellation-crisis.test.js
node part3-ai/q6-eta-predictor.test.js
node part3-ai/q7-dynamic-pricing.test.js

### รันทีเดียวครบ

node test-all.js

## Dependencies

npm install better-sqlite3
