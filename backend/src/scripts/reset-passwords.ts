import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

const NEW_PASSWORD = process.env.NEW_PASSWORD;
if (!NEW_PASSWORD) throw new Error("NEW_PASSWORD env var set karo");

const SALT_ROUNDS = 10; // authService.ts ke SALT_ROUNDS se match karo

const total = await prisma.user.count();
console.log(`DB: ${process.env.DATABASE_HOST} | users: ${total}`);

const hash = await bcrypt.hash(NEW_PASSWORD, SALT_ROUNDS);
const res = await prisma.user.updateMany({ data: { passwordHash: hash } });
console.log(`Updated ${res.count} users`);

await prisma.$disconnect();