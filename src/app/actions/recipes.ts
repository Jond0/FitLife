"use server";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getRecipes(profileId?: string) {
  const recipes = await prisma.recipe.findMany({
    include: {
      ingredients: {
        include: {
          ingredient: true
        }
      }
    }
  });

  if (!profileId) return recipes;

  const profile = await prisma.profile.findUnique({ where: { id: profileId } });
  if (!profile || !profile.dietaryExclusions || profile.dietaryExclusions.length === 0) {
    return recipes;
  }

  const exclusions = profile.dietaryExclusions.map((e: string) => e.toLowerCase());

  // Logique d'exclusion : on filtre les recettes contenant un ingrédient ou un tag banni
  return recipes.filter(recipe => {
    // Vérifier les tags
    if (recipe.tags.some(tag => exclusions.includes(tag.toLowerCase()))) return false;
    
    // Vérifier les ingrédients
    const hasExcludedIngredient = recipe.ingredients.some(ri => {
      const ingName = ri.ingredient.name.toLowerCase();
      const ingCategory = ri.ingredient.category.toLowerCase();
      return exclusions.some(ex => ingName.includes(ex) || ingCategory.includes(ex));
    });

    return !hasExcludedIngredient;
  });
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
