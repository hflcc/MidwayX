import createHttpError from "http-errors";

import { createUserSchema } from "@/modules/user/user.schema";
import { UserService } from "@/modules/user/user.service";
import { asyncHandler } from "@/utils/async-handler";

import type { Request, Response } from "express";

const userService = new UserService();

export const getUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await userService.list();
  res.json({ data: users });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.findById(req.params.id);

  if (!user) {
    throw createHttpError(404, "User not found");
  }

  res.json({ data: user });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const payload = createUserSchema.parse(req.body);
  const user = await userService.create(payload);

  res.status(201).json({ data: user });
});
