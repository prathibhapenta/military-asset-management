import pool from "../config/db.js";

// Get all equipment types
export const getEquipmentTypes = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM equipment_types ORDER BY id`
    );

    res.status(200).json({
      message: "Equipment types fetched successfully",
      data: result.rows
    });
  } catch (error) {
    console.error("Get equipment types error:", error);

    res.status(500).json({
      message: "Failed to fetch equipment types"
    });
  }
};


// Create equipment type
export const createEquipmentType = async (req, res) => {
  try {
    const { name, category } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        message: "Name and category are required"
      });
    }

    const allowedCategories = [
      "WEAPON",
      "VEHICLE",
      "AMMUNITION"
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid category"
      });
    }

    const result = await pool.query(
      `INSERT INTO equipment_types (name, category)
       VALUES ($1, $2)
       RETURNING *`,
      [name, category]
    );

    res.status(201).json({
      message: "Equipment type created successfully",
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Create equipment type error:", error);

    res.status(500).json({
      message: "Failed to create equipment type"
    });
  }
};