import express from "express";

import {
  getEquipmentTypes,
  createEquipmentType
} from "../controllers/equipmentController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/rbacMiddleware.js";

const router = express.Router();


// Anyone authenticated can view equipment types
router.get(
  "/",
  authenticateToken,
  getEquipmentTypes
);


// Only Admin can create equipment types
router.post(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN"),
  createEquipmentType
);


export default router;