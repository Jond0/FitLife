import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { energyLevel, painArea } = body;
    
    // Logique d'adaptation simplifiée
    let adaptedMessage = "Séance adaptée pour optimiser votre récupération.";
    let category = "Musculation";
    
    if (energyLevel < 3) {
      category = "Mobilité";
      adaptedMessage = "Séance allégée : focus sur la mobilité car votre énergie est basse.";
    }
    
    if (painArea && painArea !== "aucune") {
      category = "Mobilité";
      adaptedMessage = `Séance adaptée : précautions prises pour votre douleur (${painArea}). Évitez les charges lourdes.`;
    }

    return NextResponse.json({
      success: true,
      category,
      message: adaptedMessage
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to adapt session" }, { status: 500 });
  }
}
