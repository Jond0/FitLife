import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const WORKOUT_COOL_URL = "https://raw.githubusercontent.com/Snouzy/workout-cool/main/src/data/exercises.json"
// fallback url
const FREE_EXERCISE_DB_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json"

async function main() {
  console.log("🔄 Starting exercise sync...")

  try {
    // 1. Fetch data
    console.log(`Fetching from ${WORKOUT_COOL_URL}...`)
    let response = await fetch(WORKOUT_COOL_URL)
    
    let exercises: any[] = []
    let sourceName = "workout.cool"

    if (response.ok) {
      exercises = await response.json()
    } else {
      console.warn("⚠️ Could not fetch workout.cool. Trying fallback free-exercise-db...")
      response = await fetch(FREE_EXERCISE_DB_URL)
      if (response.ok) {
        exercises = await response.json()
        sourceName = "free-exercise-db"
      } else {
        throw new Error("Failed to fetch from both sources.")
      }
    }

    console.log(`✅ Fetched ${exercises.length} exercises from ${sourceName}.`)

    // 2. Check if we already have a large number of exercises
    const existingCount = await prisma.exercise.count()
    if (existingCount > 50) {
      console.log(`⚠️ Database already contains ${existingCount} exercises. Skipping sync to avoid duplication.`)
      return
    }

    console.log(`📥 Importing exercises into database...`)

    let imported = 0
    // 3. Map and Insert
    for (const ex of exercises) {
      // Mapping logic to fit both possible structures
      const mappedExercise = {
        name: ex.name || ex.title || "Unknown Exercise",
        category: ex.category || ex.target || "General",
        difficulty: ex.difficulty || ex.level || "Beginner",
        equipment: Array.isArray(ex.equipment) ? ex.equipment : (ex.equipment ? [ex.equipment] : []),
        bodyAreas: Array.isArray(ex.primaryMuscles) ? ex.primaryMuscles : [],
        instructions: Array.isArray(ex.instructions) ? ex.instructions.join("\n") : (ex.instructions || ""),
        videoUrl: ex.videoUrl || null, 
        images: Array.isArray(ex.images) 
          ? ex.images.map((img: string) => 
              sourceName === "free-exercise-db" && !img.startsWith("http")
                ? `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${img}`
                : img
            ) 
          : [],
        source: sourceName
      }

      await prisma.exercise.create({
        data: mappedExercise
      })
      
      imported++
      if (imported % 100 === 0) {
        console.log(`⏳ Imported ${imported}/${exercises.length} exercises...`)
      }
    }

    console.log(`🎉 Successfully imported ${imported} exercises!`)
  } catch (error) {
    console.error("❌ Error syncing exercises:", error)
    process.exit(1)
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect()
  })
