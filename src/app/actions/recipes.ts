"use server";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getRecipes() {
  return await prisma.recipe.findMany();
}

export async function getFavoriteRecipeIds(profileId: string) {
  const favs = await prisma.recipeFavorite.findMany({
    where: { profileId },
    select: { recipeId: true }
  });
  return favs.map(f => f.recipeId);
}

export async function toggleFavorite(profileId: string, recipeId: string, isFavorite: boolean) {
  if (isFavorite) {
    await prisma.recipeFavorite.delete({
      where: {
        profileId_recipeId: { profileId, recipeId }
      }
    }).catch(() => {});
  } else {
    await prisma.recipeFavorite.create({
      data: { profileId, recipeId }
    }).catch(() => {});
  }
}

export async function getDefaultProfile() {
  const profile = await prisma.profile.findFirst();
  return profile;
}
