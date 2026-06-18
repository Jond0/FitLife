import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const { profileId, weekStart } = await request.json()

    if (!profileId || !weekStart) {
      return NextResponse.json({ error: "Missing profileId or weekStart" }, { status: 400 })
    }

    const date = new Date(weekStart)

    const profile = await prisma.profile.findUnique({
      where: { id: profileId }
    })

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    // Get the latest meal plan for this profile
    const mealPlan = await prisma.mealPlan.findFirst({
      where: {
        profileId
      },
      orderBy: {
        weekStart: 'desc'
      },
      include: {
        items: {
          include: {
            recipe: {
              include: {
                ingredients: {
                  include: {
                    ingredient: true
                  }
                }
              }
            }
          }
        }
      }
    })

    if (!mealPlan) {
      return NextResponse.json({ error: "No meal plan found for this week" }, { status: 404 })
    }

    // Delete existing shopping list for this week to regenerate
    await prisma.shoppingList.deleteMany({
      where: {
        profileId,
        weekStart: date
      }
    })

    // Map ingredients
    const ingredientsMap = new Map<string, { name: string, quantity: number, unit: string, cost: number, category: string, recipes: Set<string> }>()

    for (const item of mealPlan.items) {
      const servings = item.servings
      const baseServings = item.recipe.servings || 1
      const ratio = servings / baseServings
      const recipeName = item.recipe.title // Assumant que le nom est dans title

      for (const recipeIng of item.recipe.ingredients) {
        const ing = recipeIng.ingredient
        const neededQty = recipeIng.quantity * ratio
        
        if (ingredientsMap.has(ing.id)) {
          const existing = ingredientsMap.get(ing.id)!
          existing.quantity += neededQty
          existing.cost += neededQty * ing.estimatedUnitPrice
          existing.recipes.add(recipeName)
        } else {
          ingredientsMap.set(ing.id, {
            name: ing.name,
            quantity: neededQty,
            unit: ing.unit,
            cost: neededQty * ing.estimatedUnitPrice,
            category: ing.category,
            recipes: new Set([recipeName])
          })
        }
      }
    }

    let totalEstimatedCost = 0
    const shoppingListItems = Array.from(ingredientsMap.values()).map(item => {
      totalEstimatedCost += item.cost
      return {
        ingredientName: item.name,
        quantity: Number(item.quantity.toFixed(2)),
        unit: item.unit,
        estimatedCost: Number(item.cost.toFixed(2)),
        category: item.category,
        checked: false,
        recipeNames: Array.from(item.recipes)
      }
    })

    const budgetDelta = Number((totalEstimatedCost - profile.weeklyBudget).toFixed(2))
    const overBudget = budgetDelta > 0

    const shoppingList = await prisma.shoppingList.create({
      data: {
        profileId,
        weekStart: date,
        totalEstimatedCost: Number(totalEstimatedCost.toFixed(2)),
        budgetDelta,
        overBudget,
        items: {
          create: shoppingListItems
        }
      },
      include: {
        items: true
      }
    })

    return NextResponse.json(shoppingList)
  } catch (error) {
    console.error("Error generating shopping list:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
