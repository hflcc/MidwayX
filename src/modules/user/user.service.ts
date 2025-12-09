import { randomUUID } from "node:crypto";

import { env } from "@/config/environment";
import { prisma } from "@/lib/prisma";

import type { CreateUserInput, User } from "@/modules/user/user.schema";

interface UserRepository {
  list(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  create(payload: CreateUserInput): Promise<User>;
}

class PrismaUserRepository implements UserRepository {
  async list(): Promise<User[]> {
    return prisma.user.findMany({
      orderBy: { createdAt: "asc" },
    });
  }

  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async create(payload: CreateUserInput): Promise<User> {
    return prisma.user.create({
      data: payload,
    });
  }
}

class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, User>();

  async list(): Promise<User[]> {
    return Array.from(this.users.values()).sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
    );
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null;
  }

  async create(payload: CreateUserInput): Promise<User> {
    const timestamp = new Date();
    const user: User = {
      id: randomUUID(),
      email: payload.email,
      name: payload.name,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.users.set(user.id, user);

    return user;
  }
}

const defaultRepository: UserRepository = env.isTest
  ? new InMemoryUserRepository()
  : new PrismaUserRepository();

export class UserService {
  constructor(private readonly repository: UserRepository = defaultRepository) {}

  list(): Promise<User[]> {
    return this.repository.list();
  }

  findById(id: string): Promise<User | null> {
    return this.repository.findById(id);
  }

  create(payload: CreateUserInput): Promise<User> {
    return this.repository.create(payload);
  }
}
