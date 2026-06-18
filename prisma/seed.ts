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
  await prisma.recipeFavorite.deleteMany()
  await prisma.recipe.deleteMany()
  await prisma.exercise.deleteMany()
  await prisma.ingredient.deleteMany()
  
  console.log(`🍽️ Seeding ${recipes.length} Recipes...`)
  for (const recipe of recipes) {
    await prisma.recipe.create({ data: recipe })
  }
  
  console.log(`💪 Seeding ${exercises.length} Exercises (Sample)...`)
  for (const exercise of exercises) {
    await prisma.exercise.create({ data: exercise })
  }

  console.log(`🛒 Seeding ${ingredients.length} Ingredients...`)
  for (const ingredient of ingredients) {
    await prisma.ingredient.create({ data: ingredient })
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
        equipment: ["dumbbell", "pullup_bar"],
        weeklyBudget: 60,
        foodPreferences: ["omnivore"],
      }
    })
    console.log(`👤 Created default profile: Admin`)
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
