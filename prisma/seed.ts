import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Load JSON files
  const dataDir = path.join(__dirname, 'data')
  
  const recipes = JSON.parse(fs.readFileSync(path.join(dataDir, 'recipes.json'), 'utf-8'))
  const exercises = JSON.parse(fs.readFileSync(path.join(dataDir, 'exercises-sample.json'), 'utf-8'))
  const ingredients = JSON.parse(fs.readFileSync(path.join(dataDir, 'ingredients.json'), 'utf-8'))
  
  console.log('🧹 Cleaning existing data...')
  await prisma.mealPlanItem.deleteMany()
  await prisma.mealPlan.deleteMany()
  await prisma.recipeFavorite.deleteMany()
  await prisma.recipeIngredient.deleteMany()
  await prisma.recipe.deleteMany()
  await prisma.exercise.deleteMany()
  await prisma.ingredient.deleteMany()
  
  console.log(`🛒 Seeding ${ingredients.length} Ingredients...`)
  for (const ingredient of ingredients) {
    await prisma.ingredient.create({ data: ingredient })
  }

  console.log(`🍽️ Seeding ${recipes.length} Recipes...`)
  for (const recipe of recipes) {
    const { ingredients: recipeIngredients, ...recipeData } = recipe
    const createdRecipe = await prisma.recipe.create({ data: recipeData })
    
    if (recipeIngredients && recipeIngredients.length > 0) {
      for (const req of recipeIngredients) {
        const ingredient = await prisma.ingredient.findFirst({ where: { name: req.name } })
        if (ingredient) {
          await prisma.recipeIngredient.create({
            data: {
              recipeId: createdRecipe.id,
              ingredientId: ingredient.id,
              quantity: req.quantity
            }
          })
        }
      }
    }
  }
  
  console.log(`💪 Seeding ${exercises.length} Exercises (Sample)...`)
  for (const exercise of exercises) {
    await prisma.exercise.create({ data: exercise })
  }

  // Seed a default profile
  let profile = await prisma.profile.findFirst()
  if (!profile) {
    profile = await prisma.profile.create({
      data: {
        name: "Admin",
        age: 30,
        heightCm: 180,
        weightKg: 75,
        goal: "muscle_gain",
        level: "intermediate",
        availableDaysPerWeek: 4,
        workoutDurationMin: 45,
        defaultSessionTime: 45,
        equipment: ["dumbbells", "bench"],
        weeklyBudget: 50,
        foodPreferences: ["high_protein"],
        dietaryExclusions: ["Lactose"],
        targetWeight: 80,
        targetDate: new Date(new Date().setMonth(new Date().getMonth() + 3)),
      }
    })
    
    // Seed weight history
    const pastDates = [
      new Date(new Date().setDate(new Date().getDate() - 30)),
      new Date(new Date().setDate(new Date().getDate() - 20)),
      new Date(new Date().setDate(new Date().getDate() - 10)),
    ]
    
    for (let i = 0; i < pastDates.length; i++) {
      await prisma.weightEntry.create({
        data: {
          profileId: profile.id,
          date: pastDates[i],
          weightKg: 73 + (i * 0.5) // Simulation d'une prise de masse
        }
      })
    }
    console.log(`👤 Created default profile: Admin`)
  }

  // Seed a sample MealPlan
  await prisma.mealPlanItem.deleteMany()
  await prisma.mealPlan.deleteMany()
  
  const sampleRecipes = await prisma.recipe.findMany({ take: 3 })
  if (sampleRecipes.length === 3) {
    const mealPlan = await prisma.mealPlan.create({
      data: {
        profileId: profile.id,
        weekStart: new Date(),
        totalEstimatedCost: 0, // Will be computed by API later
        budgetDelta: 0,
        overBudget: false
      }
    })

    await prisma.mealPlanItem.createMany({
      data: [
        { mealPlanId: mealPlan.id, dayOfWeek: 1, mealType: "lunch", recipeId: sampleRecipes[0].id, servings: 2 },
        { mealPlanId: mealPlan.id, dayOfWeek: 1, mealType: "dinner", recipeId: sampleRecipes[1].id, servings: 2 },
        { mealPlanId: mealPlan.id, dayOfWeek: 2, mealType: "lunch", recipeId: sampleRecipes[2].id, servings: 2 }
      ]
    })
    console.log(`📅 Created sample MealPlan with 3 items`)
  }

  console.log('✅ Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
