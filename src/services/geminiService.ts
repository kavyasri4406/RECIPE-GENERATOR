import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface RecipePreferences {
  ingredients: string[];
  dietaryRestrictions: string[];
  mealType: string;
  cookingTime: string;
  skillLevel: string;
}

export async function generateRecipe(prefs: RecipePreferences) {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Generate a creative and delicious recipe based on the following preferences:
    - Ingredients available: ${prefs.ingredients.join(", ")}
    - Dietary restrictions: ${prefs.dietaryRestrictions.join(", ") || "None"}
    - Meal type: ${prefs.mealType}
    - Maximum cooking time: ${prefs.cookingTime}
    - Skill level: ${prefs.skillLevel}

    Please format the response in Markdown with the following sections:
    1. Recipe Title (as H1)
    2. Description (a brief, appetizing summary)
    3. Prep & Cook Time
    4. Difficulty Level
    5. Ingredients List (with measurements)
    6. Step-by-step Instructions
    7. Nutritional Highlights (approximate)
    8. Chef's Tips

    Make the tone encouraging and professional.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || "Sorry, I couldn't generate a recipe. Please try again.";
  } catch (error) {
    console.error("Error generating recipe:", error);
    throw new Error("Failed to generate recipe. Please check your connection or try different ingredients.");
  }
}
