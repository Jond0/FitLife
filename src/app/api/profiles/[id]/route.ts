import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const profile = await prisma.profile.findUnique({
      where: { id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { 
      name, 
      weight, 
      height, 
      goal, 
      dietType, 
      targetWeight, 
      targetDate, 
      defaultSessionTime, 
      dietaryExclusions 
    } = body;

    const updatedProfile = await prisma.profile.update({
      where: { id },
      data: {
        name,
        weightKg: weight,
        heightCm: height,
        goal,
        targetWeight,
        targetDate,
        defaultSessionTime,
        dietaryExclusions
      },
    });

    return NextResponse.json(updatedProfile);
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
