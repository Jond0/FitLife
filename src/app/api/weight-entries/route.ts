import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const profileId = searchParams.get("profileId")

    if (!profileId) {
      return NextResponse.json({ error: "Missing profileId" }, { status: 400 })
    }

    const entries = await prisma.weightEntry.findMany({
      where: { profileId },
      orderBy: { date: 'asc' }
    })

    return NextResponse.json(entries)
  } catch (error) {
    console.error("Error fetching weight entries:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { profileId, weightKg, date } = await request.json()

    if (!profileId || !weightKg) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const entry = await prisma.weightEntry.create({
      data: {
        profileId,
        weightKg: Number(weightKg),
        date: date ? new Date(date) : new Date()
      }
    })

    return NextResponse.json(entry)
  } catch (error) {
    console.error("Error creating weight entry:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
