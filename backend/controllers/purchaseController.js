//Purchase transaction handlers
import db from "../config/db.js";

export const createPurchase = async (req, res) => {
  try {
    const {
      baseId,
      equipmentTypeId,
      quantity
    } = req.body;

    const finalBaseId =
      req.user.role === "BASE_COMMANDER"
        ? req.user.baseId
        : baseId;

    if (!finalBaseId || !equipmentTypeId || !quantity) {
      return res.status(400).json({
        message: "Base, equipment type and quantity are required"
      });
    }

    const result = await db.query(
      `
      INSERT INTO purchases
      (base_id, equipment_type_id, quantity, created_by)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [
        finalBaseId,
        equipmentTypeId,
        quantity,
        req.user.userId
      ]
    );

    await db.query(
      `
      INSERT INTO audit_logs
      (user_id, action, entity_type, entity_id, details)
      VALUES ($1, 'PURCHASE', 'PURCHASE', $2, $3)
      `,
      [
        req.user.userId,
        result.rows[0].id,
        `Purchased ${quantity} units of equipment type ${equipmentTypeId} for base ${finalBaseId}`
      ]
    );

    res.status(201).json({
      message: "Purchase recorded successfully",
      purchase: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

export const getPurchases = async (req, res) => {
  try {
    const baseId =
      req.user.role === "BASE_COMMANDER"
        ? req.user.baseId
        : req.query.baseId || null;

    const result = await db.query(
      `
      SELECT
        p.id,
        b.name AS base_name,
        e.name AS equipment_name,
        e.category,
        p.quantity,
        p.purchase_date,
        u.username AS created_by
      FROM purchases p
      JOIN bases b ON b.id = p.base_id
      JOIN equipment_types e
        ON e.id = p.equipment_type_id
      LEFT JOIN users u
        ON u.id = p.created_by
      WHERE ($1::int IS NULL OR p.base_id = $1)
      ORDER BY p.purchase_date DESC
      `,
      [baseId]
    );

    
    res.status(200).json({
      message: "Purchases fetched successfully",
      purchases: result.rows
    });

  }catch (error) {
    console.error("Get purchases error:", error);

    res.status(500).json({
      message: "Failed to fetch purchases"
    });
  }
};