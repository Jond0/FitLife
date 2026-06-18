"use server";

export async function fetchMealieRecipes() {
  const mealieUrl = process.env.MEALIE_URL || "http://localhost:9000";
  
  try {
    const res = await fetch(`${mealieUrl}/api/recipes`, {
      next: { revalidate: 60 },
    });
    
    if (!res.ok) {
      return { success: false, error: "Failed to fetch" };
    }
    
    const data = await res.json();
    return { success: true, items: data.items || data || [] };
  } catch (error) {
    return { success: false, error: "Network error" };
  }
}
