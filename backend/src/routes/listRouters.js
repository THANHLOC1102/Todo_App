import express from "express";
import { getAllLists, createList, deleteList } from "../controller/listController.js";
import verifyToken from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(verifyToken);

router.get("/", getAllLists);
router.post("/", createList);
router.delete("/:id", deleteList);

export default router;
