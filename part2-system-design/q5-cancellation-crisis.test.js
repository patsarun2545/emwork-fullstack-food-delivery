const Database = require("better-sqlite3");

console.log("\n===== Q5: Fraud Detection Report =====\n");

const db = new Database(":memory:");

db.exec(`
  CREATE TABLE riders (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TABLE cancellation_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rider_id INTEGER, order_id INTEGER, zone_id INTEGER,
    cancelled_at TEXT DEFAULT (datetime('now')),
    reason_code TEXT, time_since_accept_sec INTEGER, had_incentive INTEGER
  );
  CREATE INDEX idx_cancel_rider_time ON cancellation_logs(rider_id, cancelled_at);
  CREATE INDEX idx_cancel_zone ON cancellation_logs(zone_id, cancelled_at);

  INSERT INTO riders VALUES (1,'สมชาย'),(2,'วิชัย'),(3,'ประสิทธิ์');

  INSERT INTO cancellation_logs(rider_id,order_id,zone_id,cancelled_at,reason_code,time_since_accept_sec,had_incentive) VALUES
    (1,1,1,datetime('now','-1 day'),'NO_REASON',15,1),
    (1,2,1,datetime('now','-2 day'),'NO_REASON',20,1),
    (1,3,1,datetime('now','-3 day'),'NO_REASON',12,0),
    (1,4,1,datetime('now','-4 day'),'NO_REASON',18,1),
    (1,5,1,datetime('now','-5 day'),'NO_REASON',10,1),
    (2,6,2,datetime('now','-1 day'),'WEATHER',300,0),
    (2,7,2,datetime('now','-2 day'),'WEATHER',280,0),
    (3,8, 3,'2026-06-19 12:30:00','TRAFFIC',45,1),
    (3,9, 3,'2026-06-19 13:00:00','TRAFFIC',60,1),
    (3,10,3,'2026-06-19 18:00:00','TRAFFIC',30,1),
    (3,11,3,'2026-06-19 18:30:00','NO_REASON',25,1),
    (3,12,3,'2026-06-19 19:00:00','NO_REASON',20,1);
`);

const result = db
  .prepare(
    `
  SELECT
    cl.rider_id, r.name AS rider_name,
    COUNT(*) AS total_cancels,
    ROUND(AVG(cl.time_since_accept_sec)) AS avg_accept_to_cancel_sec,
    SUM(cl.had_incentive) AS cancel_with_bonus_count,
    SUM(CASE WHEN
      time(cl.cancelled_at) BETWEEN '11:00:00' AND '14:00:00'
      OR time(cl.cancelled_at) BETWEEN '17:00:00' AND '20:00:00'
    THEN 1 ELSE 0 END) AS rush_hour_cancels
  FROM cancellation_logs cl
  JOIN riders r ON r.id = cl.rider_id
  WHERE cl.cancelled_at >= datetime('now', '-7 days')
  GROUP BY cl.rider_id
  HAVING COUNT(*) >= 2
  ORDER BY total_cancels DESC
`,
  )
  .all();

console.table(result);
console.log(`🚨 Rider น่าสงสัยที่สุด: ${result[0]?.rider_name}`);
console.log(
  `   ยกเลิก ${result[0]?.total_cancels} ครั้ง, มีโบนัสก็ยังยกเลิก ${result[0]?.cancel_with_bonus_count} ครั้ง`,
);
