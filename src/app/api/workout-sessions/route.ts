import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const profileId = searchParams.get("profileId");

    if (!profileId) {
      return NextResponse.json({ error: "Missing profileId" }, { status: 400 });
    }

    // On a dummy profileId in the front right now, we find the first available profile
    let profile = await prisma.profile.findFirst();
    if (!profile) return NextResponse.json([], { status: 200 });

    const sessions = await prisma.workoutSession.findMany({
      where: { profileId: profile.id },
      orderBy: { date: 'desc' }
    });

    return NextResponse.json(sessions);
  } catch (error) {
    console.error("Error fetching sessions:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { profileId, durationMin, type, intensity, rpe, completed, title } = await request.json()

    // Retrieve default profile if not provided
    let profile;
    if (profileId) {
      profile = await prisma.profile.findUnique({ where: { id: profileId } });
    } else {
      profile = await prisma.profile.findFirst();
    }

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const session = await prisma.workoutSession.create({
      data: {
        profileId: profile.id,
        date: new Date(),
        title: title || `Séance de ${type || 'Sport'}`,
        durationMin,
        type,
        intensity,
        rpe,
        completed
      }
    });

    return NextResponse.json(session);
  } catch (error) {
    console.error("Error creating session:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
