// User authentication logic
import db from "../config/db.js";

export const getDashboardMetrics = async (req, res) => {
  try {

    let {
      baseId,
      equipmentTypeId,
      startDate,
      endDate
    } = req.query;

    if (req.user.role === "BASE_COMMANDER") {
      baseId = req.user.baseId;
    }

    baseId = baseId ? Number(baseId) : null;
    equipmentTypeId = equipmentTypeId
      ? Number(equipmentTypeId)
      : null;

    const start =
      startDate || "1970-01-01";

    const end =
      endDate || "2999-12-31";

    const query = `
      WITH opening_purchases AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM purchases
        WHERE ($1::int IS NULL OR base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND purchase_date < $3::timestamp
      ),

      opening_transfer_in AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM transfers
        WHERE ($1::int IS NULL OR destination_base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND transfer_date < $3::timestamp
        AND status = 'COMPLETED'
      ),

      opening_transfer_out AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM transfers
        WHERE ($1::int IS NULL OR source_base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND transfer_date < $3::timestamp
        AND status = 'COMPLETED'
      ),

      opening_assignments AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM assignments
        WHERE ($1::int IS NULL OR base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND assignment_date < $3::timestamp
      ),

      opening_expenditures AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM expenditures
        WHERE ($1::int IS NULL OR base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND expenditure_date < $3::timestamp
      ),

      period_purchases AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM purchases
        WHERE ($1::int IS NULL OR base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND purchase_date >= $3::timestamp
        AND purchase_date <= $4::timestamp
      ),

      period_transfer_in AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM transfers
        WHERE ($1::int IS NULL OR destination_base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND transfer_date >= $3::timestamp
        AND transfer_date <= $4::timestamp
        AND status = 'COMPLETED'
      ),

      period_transfer_out AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM transfers
        WHERE ($1::int IS NULL OR source_base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND transfer_date >= $3::timestamp
        AND transfer_date <= $4::timestamp
        AND status = 'COMPLETED'
      ),

      period_assignments AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM assignments
        WHERE ($1::int IS NULL OR base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND assignment_date >= $3::timestamp
        AND assignment_date <= $4::timestamp
      ),

      period_expenditures AS (
        SELECT COALESCE(SUM(quantity), 0) AS quantity
        FROM expenditures
        WHERE ($1::int IS NULL OR base_id = $1)
        AND ($2::int IS NULL OR equipment_type_id = $2)
        AND expenditure_date >= $3::timestamp
        AND expenditure_date <= $4::timestamp
      )

      SELECT

        (
          opening_purchases.quantity
          + opening_transfer_in.quantity
          - opening_transfer_out.quantity
          - opening_assignments.quantity
          - opening_expenditures.quantity
        ) AS opening_balance,

        period_purchases.quantity AS purchases,

        period_transfer_in.quantity AS transfers_in,

        period_transfer_out.quantity AS transfers_out,

        period_assignments.quantity AS assigned,

        period_expenditures.quantity AS expended,

        (
          period_purchases.quantity
          + period_transfer_in.quantity
          - period_transfer_out.quantity
        ) AS net_movement,

        (
          (
            opening_purchases.quantity
            + opening_transfer_in.quantity
            - opening_transfer_out.quantity
            - opening_assignments.quantity
            - opening_expenditures.quantity
          )
          +
          (
            period_purchases.quantity
            + period_transfer_in.quantity
            - period_transfer_out.quantity
          )
          -
          period_assignments.quantity
          -
          period_expenditures.quantity
        ) AS closing_balance

      FROM opening_purchases,
           opening_transfer_in,
           opening_transfer_out,
           opening_assignments,
           opening_expenditures,
           period_purchases,
           period_transfer_in,
           period_transfer_out,
           period_assignments,
           period_expenditures
    `;

    const result = await db.query(
      query,
      [
        baseId,
        equipmentTypeId,
        start,
        end
      ]
    );

    res.json(result.rows[0]);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

export const getBases = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM bases ORDER BY name"
    );

    res.json(result.rows);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

export const getEquipmentTypes = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM equipment_types ORDER BY name"
    );

    res.json(result.rows);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};