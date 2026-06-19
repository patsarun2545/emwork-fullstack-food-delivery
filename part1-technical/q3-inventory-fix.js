async function placeOrder(orderId, items, db) {
  const client = await db.getClient();
  try {
    await client.query("BEGIN");
    const itemIds = items.map((i) => i.id);
    const itemMap = Object.fromEntries(items.map((i) => [i.id, i.qty]));

    const { rows: products } = await client.query(
      `SELECT id, stock, name FROM menu WHERE id = ANY($1::int[]) ORDER BY id FOR UPDATE`,
      [itemIds],
    );

    const insufficient = products.filter((p) => p.stock < itemMap[p.id]);
    if (insufficient.length > 0) {
      await client.query("ROLLBACK");
      throw new Error(
        `สต็อกไม่พอ: ${insufficient.map((p) => p.name).join(", ")}`,
      );
    }

    for (const product of products) {
      await client.query(`UPDATE menu SET stock = stock - $1 WHERE id = $2`, [
        itemMap[product.id],
        product.id,
      ]);
    }

    await client.query(
      `INSERT INTO orders (id, status, created_at) VALUES ($1, 'confirmed', NOW())`,
      [orderId],
    );

    await client.query("COMMIT");
    return { success: true, orderId };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { placeOrder };
