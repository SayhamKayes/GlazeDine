import { GoogleGenAI } from '@google/genai';
import { getDatabase } from '../core/database';
import { restaurantEnv } from '../restaurant_env/env';

export interface AssistantReply {
  reply: string;
  recommendedDishIds: string[];
}

export async function askCulinaryAssistant(
  message: string
): Promise<AssistantReply> {
  const apiKey = process.env.GEMINI_API_KEY || restaurantEnv.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings -> Secrets to enable the culinary assistant.'
    );
  }

  const db = getDatabase();
  const availableDishes = db.products.filter((p) => p.available);
  const menuContext = availableDishes
    .map(
      (p) =>
        `- [${p.id}] ${p.title} ${p.subtitle} ($${p.price.toFixed(2)}, ${p.category}, rating ${p.rating.toFixed(1)}, chef ${p.chef}): ${p.description} Ingredients: ${p.ingredients.join(', ')}.`
    )
    .join('\n');

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Guest question: ${message}`,
          },
        ],
      },
    ],
    config: {
      systemInstruction: `You are the culinary concierge for ${db.settings.brandName} (${db.settings.tagline}).
Answer concisely in 2-4 warm, refined sentences in the same language as the guest (English or Bengali).
Only recommend dishes that exist on our current live menu below. If referencing a dish, mention its exact name and price.
Hours: ${db.settings.openingHours}. Delivery fee: $${db.settings.deliveryFee} (free over $${db.settings.freeDeliveryThreshold}).

LIVE MENU:
${menuContext}`,
    },
  });

  const text = (response.text || '').trim();
  if (!text) {
    throw new Error('The culinary assistant returned an empty response.');
  }

  const lowered = text.toLowerCase();
  const recommendedDishIds = availableDishes
    .filter(
      (d) =>
        lowered.includes(d.subtitle.toLowerCase()) ||
        lowered.includes(`${d.title} ${d.subtitle}`.toLowerCase()) ||
        lowered.includes(d.label.toLowerCase())
    )
    .map((d) => d.id)
    .slice(0, 3);

  return {
    reply: text,
    recommendedDishIds,
  };
}
