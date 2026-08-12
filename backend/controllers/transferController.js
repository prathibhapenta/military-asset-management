//Cross-base transfer logic

import db from "../config/db.js";

export const createTransfer = async (req, res) => {
  const client = await db.connect();

  try {
    const {
      sourceBaseId,
      destinationBaseId,
      equipmentTypeId,
      quantity
    } = req.body;

    if (
      !sourceBaseId ||
      !destinationBaseId ||
      !equipmentTypeId ||
      !quantity
    ) {
      return res.status(400).json({
        message: "All transfer fields are required"
      });
    }

    if (sourceBaseId === destinationBaseId) {
      return res.status(400).json({
        message: "Source and destination bases must be different"
      });
    }

    if (
      req.user.role === "BASE_COMMANDER" &&
      Number(sourceBaseId) !== Number(req.user.baseId)
    ) {
      return res.status(403).json({
        message: "You can only transfer assets from your assigned base"
      });
    }

    await client.query("BEGIN");

    /*
      Calculate available stock before transfer.

      Stock =
      purchases
      + transfers in
      - transfers out
      - assignments
      - expenditures
    */

    const stockResult = await client.query(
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
        sourceBaseId,
        equipmentTypeId
      ]
    );

    const availableStock =
      Number(stockResult.rows[0].available_stock) || 0;

    if (availableStock < Number(quantity)) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: `Insufficient stock. Available: ${availableStock}`
      });
    }

    const transferResult = await client.query(
      `
      INSERT INTO transfers
      (
        source_base_id,
        destination_base_id,
        equipment_type_id,
        quantity,
        status,
        initiated_by
      )
      VALUES ($1, $2, $3, $4, 'COMPLETED', $5)
      RETURNING *
      `,
      [
        sourceBaseId,
        destinationBaseId,
        equipmentTypeId,
        quantity,
        req.user.userId
      ]
    );

    await client.query(
      `
      INSERT INTO audit_logs
      (
        user_id,
        action,
        entity_type,
        entity_id,
        details
      )
      VALUES ($1, 'TRANSFER', 'TRANSFER', $2, $3)
      `,
      [
        req.user.userId,
        transferResult.rows[0].id,
        `Transferred ${quantity} units of equipment ${equipmentTypeId} from base ${sourceBaseId} to base ${destinationBaseId}`
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Transfer completed successfully",
      transfer: transferResult.rows[0]
    });

  } catch (error) {

    await client.query("ROLLBACK");

    res.status(500).json({
      message: "Transfer failed",
      error: error.message
    });

  } finally {
    client.release();
  }
};

export const getTransfers = async (req, res) => {
  try {

    let baseId = null;

    if (req.user.role === "BASE_COMMANDER") {
      baseId = req.user.baseId;
    } else {
      baseId = req.query.baseId || null;
    }

    const result = await db.query(
      `
      SELECT
        t.id,
        sb.name AS source_base,
        db.name AS destination_base,
        e.name AS equipment_name,
        e.category,
        t.quantity,
        t.status,
        t.transfer_date,
        u.username AS initiated_by
      FROM transfers t

      JOIN bases sb
        ON sb.id = t.source_base_id

      JOIN bases db
        ON db.id = t.destination_base_id

      JOIN equipment_types e
        ON e.id = t.equipment_type_id

      LEFT JOIN users u
        ON u.id = t.initiated_by

      WHERE (
        $1::int IS NULL
        OR t.source_base_id = $1
        OR t.destination_base_id = $1
      )

      ORDER BY t.transfer_date DESC
      `,
      [baseId]
    );

    res.json(result.rows);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};