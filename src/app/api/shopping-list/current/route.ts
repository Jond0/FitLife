import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const profileId = searchParams.get("profileId")

    if (!profileId) {
      return NextResponse.json({ error: "Missing profileId" }, { status: 400 })
    }

    // Usually we would determine current week logic here
    // For simplicity, we just fetch the latest shopping list for this profile
    const shoppingList = await prisma.shoppingList.findFirst({
      where: {
        profileId
      },
      orderBy: {
        weekStart: 'desc'
      },
      include: {
        items: {
          orderBy: {
            category: 'asc'
          }
        }
      }
    })

    if (!shoppingList) {
      return NextResponse.json({ error: "No shopping list found" }, { status: 404 })
    }

    return NextResponse.json(shoppingList)
  } catch (error) {
    console.error("Error fetching shopping list:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
