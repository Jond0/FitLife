"use server";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getExercises() {
  return await prisma.exercise.findMany({ take: 20 });
}
