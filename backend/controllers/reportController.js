import db from "../config/db.js";

export const getInventoryReport = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        b.id AS base_id,
        b.name AS base_name,

        e.id AS equipment_type_id,
        e.name AS equipment_name,
        e.category,

        0 AS opening_balance,

        COALESCE((
          SELECT SUM(p.quantity)
          FROM purchases p
          WHERE p.base_id = b.id
          AND p.equipment_type_id = e.id
        ), 0) AS purchases,

        COALESCE((
          SELECT SUM(t.quantity)
          FROM transfers t
          WHERE t.destination_base_id = b.id
          AND t.equipment_type_id = e.id
          AND t.status = 'COMPLETED'
        ), 0) AS transfers_in,

        COALESCE((
          SELECT SUM(t.quantity)
          FROM transfers t
          WHERE t.source_base_id = b.id
          AND t.equipment_type_id = e.id
          AND t.status = 'COMPLETED'
        ), 0) AS transfers_out,

        COALESCE((
          SELECT SUM(a.quantity)
          FROM assignments a
          WHERE a.base_id = b.id
          AND a.equipment_type_id = e.id
        ), 0) AS assignments,

        COALESCE((
          SELECT SUM(x.quantity)
          FROM expenditures x
          WHERE x.base_id = b.id
          AND x.equipment_type_id = e.id
        ), 0) AS expenditures,

        (
          COALESCE((
            SELECT SUM(p.quantity)
            FROM purchases p
            WHERE p.base_id = b.id
            AND p.equipment_type_id = e.id
          ), 0)

          +

          COALESCE((
            SELECT SUM(t.quantity)
            FROM transfers t
            WHERE t.destination_base_id = b.id
            AND t.equipment_type_id = e.id
            AND t.status = 'COMPLETED'
          ), 0)

          -

          COALESCE((
            SELECT SUM(t.quantity)
            FROM transfers t
            WHERE t.source_base_id = b.id
            AND t.equipment_type_id = e.id
            AND t.status = 'COMPLETED'
          ), 0)

          -

          COALESCE((
            SELECT SUM(a.quantity)
            FROM assignments a
            WHERE a.base_id = b.id
            AND a.equipment_type_id = e.id
          ), 0)

          -

          COALESCE((
            SELECT SUM(x.quantity)
            FROM expenditures x
            WHERE x.base_id = b.id
            AND x.equipment_type_id = e.id
          ), 0)
        ) AS net_movement

      FROM bases b
      CROSS JOIN equipment_types e

      ORDER BY b.id, e.id
    `);

    const data = result.rows.map((row) => ({
      ...row,
      closing_balance:
        Number(row.opening_balance) +
        Number(row.net_movement)
    }));

    res.status(200).json({
      message: "Inventory report fetched successfully",
      data
    });

  } catch (error) {
    console.error("Inventory report error:", error);

    res.status(500).json({
      message: "Failed to fetch inventory report"
    });
  }
};

export const getInventorySummary = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        COALESCE((
          SELECT SUM(quantity)
          FROM purchases
        ), 0) AS total_purchases,

        COALESCE((
          SELECT SUM(quantity)
          FROM transfers
          WHERE destination_base_id IS NOT NULL
          AND status = 'COMPLETED'
        ), 0) AS total_transfers_in,

        COALESCE((
          SELECT SUM(quantity)
          FROM transfers
          WHERE source_base_id IS NOT NULL
          AND status = 'COMPLETED'
        ), 0) AS total_transfers_out,

        COALESCE((
          SELECT SUM(quantity)
          FROM assignments
        ), 0) AS total_assignments,

        COALESCE((
          SELECT SUM(quantity)
          FROM expenditures
        ), 0) AS total_expenditures
    `);

    const row = result.rows[0];

    const totalPurchases = Number(row.total_purchases);
    const totalTransfersIn = Number(row.total_transfers_in);
    const totalTransfersOut = Number(row.total_transfers_out);
    const totalAssignments = Number(row.total_assignments);
    const totalExpenditures = Number(row.total_expenditures);

    const totalCurrentStock =
      totalPurchases +
      totalTransfersIn -
      totalTransfersOut -
      totalAssignments -
      totalExpenditures;

    res.status(200).json({
      message: "Inventory summary fetched successfully",
      summary: {
        openingBalance: 0,
        totalPurchases,
        totalTransfersIn,
        totalTransfersOut,
        totalAssignments,
        totalExpenditures,
        totalCurrentStock
      }
    });

  } catch (error) {
    console.error("Inventory summary error:", error);

    res.status(500).json({
      message: "Failed to fetch inventory summary"
    });
  }
};