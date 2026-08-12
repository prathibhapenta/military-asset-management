import db from "../config/db.js";

export const getDashboard = async (req, res) => {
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
          0

          +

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

        ) AS closing_balance

      FROM bases b
      CROSS JOIN equipment_types e

      ORDER BY b.id, e.id
    `);

    res.status(200).json({
      message: "Dashboard data fetched successfully",
      data: result.rows
    });

  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      message: "Failed to fetch dashboard data"
    });
  }
};