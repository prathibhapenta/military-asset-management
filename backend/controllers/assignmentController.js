import db from "../config/db.js";

export const createAssignment = async (req, res) => {
  try {

    const {
      baseId,
      equipmentTypeId,
      personnelName,
      quantity
    } = req.body;

    const finalBaseId =
      req.user.role === "BASE_COMMANDER"
        ? req.user.baseId
        : baseId;

    const stockResult = await db.query(
      `
      SELECT
        (
          COALESCE((
            SELECT SUM(quantity)
            FROM purchases
            WHERE base_id = $1
            AND equipment_type_id = $2
          ), 0)

          +

          COALESCE((
            SELECT SUM(quantity)
            FROM transfers
            WHERE destination_base_id = $1
            AND equipment_type_id = $2
            AND status = 'COMPLETED'
          ), 0)

          -

          COALESCE((
            SELECT SUM(quantity)
            FROM transfers
            WHERE source_base_id = $1
            AND equipment_type_id = $2
            AND status = 'COMPLETED'
          ), 0)

          -

          COALESCE((
            SELECT SUM(quantity)
            FROM assignments
            WHERE base_id = $1
            AND equipment_type_id = $2
          ), 0)

          -

          COALESCE((
            SELECT SUM(quantity)
            FROM expenditures
            WHERE base_id = $1
            AND equipment_type_id = $2
          ), 0)
        ) AS available_stock
      `,
      [
        finalBaseId,
        equipmentTypeId
      ]
    );

    const available =
      Number(stockResult.rows[0].available_stock) || 0;

    if (available < Number(quantity)) {
      return res.status(400).json({
        message: `Insufficient stock. Available: ${available}`
      });
    }

    const result = await db.query(
      `
      INSERT INTO assignments
      (
        base_id,
        equipment_type_id,
        personnel_name,
        quantity,
        assigned_by
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [
        finalBaseId,
        equipmentTypeId,
        personnelName,
        quantity,
        req.user.userId
      ]
    );

    await db.query(
      `
      INSERT INTO audit_logs
      (user_id, action, entity_type, entity_id, details)
      VALUES ($1, 'ASSIGNMENT', 'ASSIGNMENT', $2, $3)
      `,
      [
        req.user.userId,
        result.rows[0].id,
        `Assigned ${quantity} units to ${personnelName}`
      ]
    );

    res.status(201).json({
      message: "Assignment recorded",
      assignment: result.rows[0]
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

export const createExpenditure = async (req, res) => {
  try {

    const {
      baseId,
      equipmentTypeId,
      quantity,
      reason
    } = req.body;

    const finalBaseId =
      req.user.role === "BASE_COMMANDER"
        ? req.user.baseId
        : baseId;

    const stockResult = await db.query(
      `
      SELECT
        (
          COALESCE((
            SELECT SUM(quantity)
            FROM purchases
            WHERE base_id = $1
            AND equipment_type_id = $2
          ), 0)

          +

          COALESCE((
            SELECT SUM(quantity)
            FROM transfers
            WHERE destination_base_id = $1
            AND equipment_type_id = $2
            AND status = 'COMPLETED'
          ), 0)

          -

          COALESCE((
            SELECT SUM(quantity)
            FROM transfers
            WHERE source_base_id = $1
            AND equipment_type_id = $2
            AND status = 'COMPLETED'
          ), 0)

          -

          COALESCE((
            SELECT SUM(quantity)
            FROM assignments
            WHERE base_id = $1
            AND equipment_type_id = $2
          ), 0)

          -

          COALESCE((
            SELECT SUM(quantity)
            FROM expenditures
            WHERE base_id = $1
            AND equipment_type_id = $2
          ), 0)
        ) AS available_stock
      `,
      [
        finalBaseId,
        equipmentTypeId
      ]
    );

    const available =
      Number(stockResult.rows[0].available_stock) || 0;

    if (available < Number(quantity)) {
      return res.status(400).json({
        message: `Insufficient stock. Available: ${available}`
      });
    }

    const result = await db.query(
      `
      INSERT INTO expenditures
      (
        base_id,
        equipment_type_id,
        quantity,
        reason,
        recorded_by
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [
        finalBaseId,
        equipmentTypeId,
        quantity,
        reason,
        req.user.userId
      ]
    );

    await db.query(
      `
      INSERT INTO audit_logs
      (user_id, action, entity_type, entity_id, details)
      VALUES ($1, 'EXPENDITURE', 'EXPENDITURE', $2, $3)
      `,
      [
        req.user.userId,
        result.rows[0].id,
        `Expended ${quantity} units. Reason: ${reason || "N/A"}`
      ]
    );

    res.status(201).json({
      message: "Expenditure recorded",
      expenditure: result.rows[0]
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

export const getAssignments = async (req, res) => {
  try {
    const baseId =
      req.user.role === "BASE_COMMANDER"
        ? req.user.baseId
        : req.query.baseId || null;

    const result = await db.query(
      `
      SELECT
        a.id,
        b.name AS base_name,
        e.name AS equipment_name,
        e.category,
        a.personnel_name,
        a.quantity,
        a.assignment_date,
        u.username AS assigned_by
      FROM assignments a

      JOIN bases b
        ON b.id = a.base_id

      JOIN equipment_types e
        ON e.id = a.equipment_type_id

      LEFT JOIN users u
        ON u.id = a.assigned_by

      WHERE (
        $1::int IS NULL
        OR a.base_id = $1
      )

      ORDER BY a.assignment_date DESC
      `,
      [baseId]
    );

    res.status(200).json({
      message: "Assignments fetched successfully",
      assignments: result.rows
    });

  } catch (error) {
    console.error("Get assignments error:", error);

    res.status(500).json({
      message: "Failed to fetch assignments"
    });
  }
};

export const getExpenditures = async (req, res) => {
  try {
    const baseId =
      req.user.role === "BASE_COMMANDER"
        ? req.user.baseId
        : req.query.baseId || null;

    const result = await db.query(
      `
      SELECT
        x.id,
        b.name AS base_name,
        e.name AS equipment_name,
        e.category,
        x.quantity,
        x.reason,
        x.recorded_by,
        x.expenditure_date,
        u.username AS recorded_by_username
      FROM expenditures x

      JOIN bases b
        ON b.id = x.base_id

      JOIN equipment_types e
        ON e.id = x.equipment_type_id

      LEFT JOIN users u
        ON u.id = x.recorded_by

      WHERE (
        $1::int IS NULL
        OR x.base_id = $1
      )

      ORDER BY x.expenditure_date DESC
      `,
      [baseId]
    );

    res.status(200).json({
      message: "Expenditures fetched successfully",
      expenditures: result.rows
    });

  } catch (error) {
    console.error("Get expenditures error:", error);

    res.status(500).json({
      message: "Failed to fetch expenditures"
    });
  }
};