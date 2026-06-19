const { placeOrder } = require("./q3-inventory-fix");

console.log("\n===== Q3: Inventory Race Condition Fix =====\n");

const mockStock = { 1: 5, 2: 2, 3: 1 };
console.log("Initial Stock:", { ...mockStock });

const mockDb = {
  getClient: async () => ({
    query: async (sql, params) => {
      if (
        sql.includes("BEGIN") ||
        sql.includes("COMMIT") ||
        sql.includes("ROLLBACK")
      )
        return;
      if (sql.includes("SELECT")) {
        return {
          rows: params[0].map((id) => ({
            id,
            name: `เมนู #${id}`,
            stock: mockStock[id] || 0,
          })),
        };
      }
      if (sql.includes("UPDATE")) {
        mockStock[params[1]] -= params[0];
        console.log(
          `  ✅ ตัดสต็อก เมนู #${params[1]} → เหลือ ${mockStock[params[1]]}`,
        );
      }
      if (sql.includes("INSERT")) {
        console.log(`  ✅ สร้าง Order: ${params[0]}`);
      }
    },
    release: () => {},
  }),
};

async function run() {
  console.log("\nTest 1 — สต็อกพอ:");
  const r1 = await placeOrder(
    "ORDER-001",
    [
      { id: 1, qty: 2 },
      { id: 2, qty: 1 },
    ],
    mockDb,
  );
  console.log(`  Result: ${JSON.stringify(r1)}`);

  console.log("\nTest 2 — สต็อกไม่พอ:");
  try {
    await placeOrder("ORDER-002", [{ id: 3, qty: 5 }], mockDb);
  } catch (err) {
    console.log(`  ❌ Error (คาดหวัง): ${err.message}`);
  }

  console.log("\nFinal Stock:", { ...mockStock });
}

run().catch(console.error);
