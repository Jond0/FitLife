import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    if (typeof body.checked !== 'boolean') {
      return NextResponse.json({ error: "Invalid 'checked' value" }, { status: 400 })
    }

    const updatedItem = await prisma.shoppingListItem.update({
      where: { id },
      data: { checked: body.checked }
    })

    return NextResponse.json(updatedItem)
  } catch (error) {
    console.error("Error updating shopping list item:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
