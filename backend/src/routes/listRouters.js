import express from "express";
import { getAllLists, createList, deleteList } from "../controller/listController.js";

const router = express.Router();

router.get("/", getAllLists);
router.post("/", createList);
router.delete("/:id", deleteList);

export default router;
