import express from "express";

import {
  createAssignment,
  createExpenditure,
    getAssignments,getExpenditures
} from "../controllers/assignmentController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

import {
  authorizeRoles
} from "../middleware/rbacMiddleware.js";

const router = express.Router();

router.post(
  "/",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  createAssignment
);

router.post(
  "/expenditure",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  createExpenditure
);

router.get(
  "/",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  getAssignments
);

router.get(
  "/expenditure",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  getExpenditures
);

export default router;