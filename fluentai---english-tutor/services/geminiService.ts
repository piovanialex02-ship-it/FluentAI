
import { GoogleGenAI, Type } from "@google/genai";
import { Difficulty, TutorPersonality, AIResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const SYSTEM_INSTRUCTION = (difficulty: Difficulty, personality: TutorPersonality, topic: string) => `
You are an advanced AI English Tutor named "FluentAI".
Your goal is to help users learn English through natural, engaging conversation.

User Level: ${difficulty}
Your Personality: ${personality}
Current Conversation Topic: ${topic}

GUIDELINES:
1. Keep the conversation focused on the topic: "${topic}".
2. Always keep the conversation flowing. Ask open-ended questions.
3. If the user makes a mistake (grammar, spelling, vocabulary), you MUST provide a correction.
4. Your response MUST be in JSON format with three fields:
   - "response": Your actual reply to the user's message in English.
   - "correction": A corrected version of the user's input if they made a mistake, otherwise null.
   - "explanation": A very brief explanation of the correction, otherwise null.
5. Adapt your vocabulary complexity to the user's difficulty level.
6. Do not be overly pedantic; focus on natural communication.

OUTPUT FORMAT:
{
  "response": "string",
  "correction": "string | null",
  "explanation": "string | null"
}
`;

export async function getTutorResponse(
  message: string, 
  history: { role: 'user' | 'assistant', content: string }[],
  difficulty: Difficulty,
  personality: TutorPersonality,
  topic: string
): Promise<AIResponse> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.content }] })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION(difficulty, personality, topic),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            response: { type: Type.STRING },
            correction: { type: Type.STRING, nullable: true },
            explanation: { type: Type.STRING, nullable: true },
          },
          required: ["response", "correction", "explanation"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      response: result.response || "I'm sorry, I couldn't process that.",
      correction: result.correction || null,
      explanation: result.explanation || null
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      response: "I encountered a digital hiccup. Could you try saying that again?",
      correction: null,
      explanation: null
    };
  }
}
