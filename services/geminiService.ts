
import { GoogleGenAI, Type } from "@google/genai";
import { WeeklyMenu, ShoppingItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartShoppingList = async (menu: WeeklyMenu): Promise<ShoppingItem[]> => {
  const menuSummary = menu.map(day => 
    `${day.name}: Café: ${day.meals.breakfast.text}, Almoço: ${day.meals.lunch.text}, Jantar: ${day.meals.dinner.text}`
  ).join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Com base neste cardápio semanal, gere uma lista de compras organizada por categorias (Proteínas, Legumes & Frutas, Grãos & Cereais, Laticínios, Padaria, Outros). Considere apenas ingredientes básicos necessários para preparar os pratos citados.\n\nCardápio:\n${menuSummary}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING },
            },
            required: ["name", "category"]
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || '[]');
    return parsed.map((item: any, index: number) => ({
      id: `ai-${index}-${Date.now()}`,
      name: item.name,
      category: item.category,
      checked: false,
      manual: false
    }));
  } catch (error) {
    console.error("Erro ao gerar lista via AI:", error);
    return [];
  }
};
