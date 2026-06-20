import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { energyLevel, painArea, availableTime } = body;
    
    let adaptedMessage = "Séance adaptée avec succès.";
    let title = "Séance Normale";
    let intensity = "Modérée";
    let durationMin = availableTime || 45; // default
    
    // Base query for exercises
    let exercises = await prisma.exercise.findMany();
    let selectedExercises: any[] = [];

    const getRandom = (arr: any[], count: number) => [...arr].sort(() => 0.5 - Math.random()).slice(0, count);

    // Règles
    if (painArea === "genou") {
      title = "Séance Adaptée (Douleur Genou)";
      intensity = "Faible/Modérée";
      adaptedMessage = "Douleur genou : focus mobilité et haut du corps, sans impacts.";
      // Haut du corps + mobilité
      selectedExercises = [
        ...getRandom(exercises.filter(e => e.category === "Renforcement Haut"), 4),
        ...getRandom(exercises.filter(e => e.category === "Mobilité" && !e.name.toLowerCase().includes("lunge")), 2)
      ];
    } 
    else if (painArea === "dos") {
      title = "Séance Adaptée (Douleur Dos)";
      intensity = "Faible";
      adaptedMessage = "Douleur dos : on évite les flexions lourdes, renfo léger.";
      // Gainage + Mobilité douce + Renfo Haut (pas de deadlifts)
      selectedExercises = [
        ...getRandom(exercises.filter(e => e.category === "Gainage"), 2),
        ...getRandom(exercises.filter(e => e.category === "Mobilité"), 2),
        ...getRandom(exercises.filter(e => e.category === "Renforcement Haut"), 2)
      ];
    }
    else if (painArea === "epaule") {
      title = "Séance Adaptée (Douleur Épaule)";
      intensity = "Modérée";
      adaptedMessage = "Douleur épaule : on limite les mouvements overhead et push lourds.";
      // Renforcement Bas + Gainage
      selectedExercises = [
        ...getRandom(exercises.filter(e => e.category === "Renforcement Bas"), 4),
        ...getRandom(exercises.filter(e => e.category === "Gainage"), 2)
      ];
    }
    else if (energyLevel <= 2) {
      title = "Récupération Active";
      intensity = "Très Faible";
      durationMin = Math.min(durationMin, 30);
      adaptedMessage = "Fatigue élevée : séance légère de récupération active et mobilité.";
      // Mobilité + Gainage léger (4-5 exos)
      selectedExercises = [
        ...getRandom(exercises.filter(e => e.category === "Mobilité"), 3),
        ...getRandom(exercises.filter(e => e.category === "Gainage"), 1)
      ];
    }
    else if (energyLevel >= 4) {
      title = "Séance Intensifiée (HIIT & Force)";
      intensity = "Haute";
      adaptedMessage = "En pleine forme ! Séance intensifiée prévue.";
      // HIIT + Renfo (6-8 exos)
      selectedExercises = [
        ...getRandom(exercises.filter(e => e.category === "Renforcement Haut"), 2),
        ...getRandom(exercises.filter(e => e.category === "Renforcement Bas"), 2),
        ...getRandom(exercises.filter(e => e.category === "Cardio/HIIT"), 2),
        ...getRandom(exercises.filter(e => e.category === "Gainage"), 1)
      ];
    }
    else {
      title = "Full Body - Force & Hypertrophie";
      intensity = "Modérée";
      // Renfo classique (5-7 exos)
      selectedExercises = [
        ...getRandom(exercises.filter(e => e.category === "Renforcement Haut"), 3),
        ...getRandom(exercises.filter(e => e.category === "Renforcement Bas"), 2),
        ...getRandom(exercises.filter(e => e.category === "Gainage"), 1)
      ];
    }

    // Adaptation du volume selon availableTime
    if (availableTime) {
      if (availableTime <= 20) {
        selectedExercises = selectedExercises.slice(0, 4); // max 4 exos pour 20 min
        selectedExercises.forEach(e => e.reps = "2 séries");
      } else if (availableTime <= 30) {
        selectedExercises = selectedExercises.slice(0, 5);
        selectedExercises.forEach(e => e.reps = "3 séries");
      } else {
        selectedExercises.forEach(e => e.reps = "4 séries");
      }
    }

    return NextResponse.json({
      success: true,
      title,
      durationMin,
      intensity,
      exercises: selectedExercises,
      message: adaptedMessage
    });
  } catch (error) {
    console.error("Error adapting session:", error);
    return NextResponse.json({ success: false, error: "Failed to adapt session" }, { status: 500 });
  }
}
