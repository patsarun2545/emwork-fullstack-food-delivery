const Database = require("better-sqlite3");

console.log("\n===== Q2: Top 3 AOV per Category =====\n");

const db = new Database(":memory:");

db.exec(`
  CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TABLE restaurants (id INTEGER PRIMARY KEY, name TEXT, category_id INTEGER);
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY, restaurant_id INTEGER,
    total_amount REAL, status TEXT, created_at TEXT
  );

  INSERT INTO categories VALUES (1,'อาหารไทย'),(2,'ญี่ปุ่น'),(3,'ฟาสต์ฟู้ด');

  INSERT INTO restaurants VALUES
    (1,'ร้านส้มตำแม่อ้อย',1),(2,'ครัวคุณแม่',1),(3,'ข้าวต้มโต้รุ่ง',1),
    (4,'Sushi Hiro',2),(5,'Ramen Ichiban',2),(6,'Tokyo Bowl',2),
    (7,'McBurger',3),(8,'Crispy Chicken',3),
    (9,'ร้านไม่มีออเดอร์เลย',1);

  INSERT INTO orders VALUES
    (1, 1,350,'delivered',date('now')),(2, 1,450,'delivered',date('now')),
    (3, 1,250,'cancelled',date('now')),
    (4, 2,120,'delivered',date('now')),(5, 2,180,'delivered',date('now')),
    (6, 3,500,'delivered',date('now')),
    (7, 4,800,'delivered',date('now')),(8, 4,1200,'delivered',date('now')),
    (9, 5,350,'delivered',date('now')),
    (10,6,200,'delivered',date('now')),
    (11,7,150,'delivered',date('now')),(12,7,250,'delivered',date('now')),
    (13,8,99,'delivered',date('now'));
`);

const result = db
  .prepare(
    `
  WITH monthly_orders AS (
    SELECT
      r.id, r.name AS restaurant_name, c.name AS category_name,
      AVG(o.total_amount) AS aov
    FROM restaurants r
    JOIN categories c ON r.category_id = c.id
    LEFT JOIN orders o
      ON o.restaurant_id = r.id
      AND o.status = 'delivered'
      AND strftime('%Y-%m', o.created_at) = strftime('%Y-%m', 'now')
    GROUP BY r.id, r.name, c.name
  ),
  ranked AS (
    SELECT *,
      RANK() OVER (
        PARTITION BY category_name
        ORDER BY aov DESC NULLS LAST
      ) AS rank_in_category
    FROM monthly_orders
  )
  SELECT category_name, restaurant_name,
    ROUND(aov, 2) AS avg_order_value, rank_in_category
  FROM ranked
  WHERE rank_in_category <= 3
  ORDER BY category_name, rank_in_category
`,
  )
  .all();

console.table(result);

console.log("===== Summary =====\n");
const categories = [...new Set(result.map((r) => r.category_name))];
categories.forEach((cat) => {
  console.log(`📂 ${cat}`);
  result
    .filter((r) => r.category_name === cat)
    .forEach((r) => {
      console.log(
        `  #${r.rank_in_category} ${r.restaurant_name} — AOV ฿${r.avg_order_value ?? "ไม่มีออเดอร์"}`,
      );
    });
  console.log();
});

console.log("✅ Edge Cases:");
console.log("  - status = cancelled → ไม่ถูกนับ");
console.log("  - ร้านไม่มีออเดอร์ → LEFT JOIN ไม่ Error");
console.log("  - จัดอันดับด้วย RANK() Window Function");
