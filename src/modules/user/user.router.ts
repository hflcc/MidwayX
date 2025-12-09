import { Router } from "express";

import { createUser, getUserById, getUsers } from "@/modules/user/user.controller";

const router = Router();

router.get("/", getUsers);
router.get("/:id", getUserById);
router.post("/", createUser);

export const userRouter = router;
