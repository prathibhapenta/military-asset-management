import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "./config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initDatabase = async () => {
  try {
    const schemaPath = path.join(
      __dirname,
      "database",
      "schema.sql"
    );

    const schema = fs.readFileSync(schemaPath, "utf-8");

    await pool.query(schema);

    console.log("Database tables created successfully");
  } catch (error) {
    console.error("Database initialization failed:", error);
  } finally {
    await pool.end();
  }
};

initDatabase();