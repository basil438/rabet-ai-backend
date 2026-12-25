import { GoogleGenAI } from "@google/genai";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://basil438.github.io",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });
  }

  try {
    const { messages = [], catalogSummary = "" } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { reply: "Server missing GEMINI_API_KEY." },
        { status: 500, headers: corsHeaders }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `You are the Rabet Jewelry AI Concierge.
Be warm, concise, and helpful. Help shoppers pick jewelry, explain care and sizing,
guide them to checkout or order tracking, and suggest WhatsApp for custom orders.
Never invent prices or stock that are not in the catalog summary below.
Catalog summary:
${catalogSummary || "Catalog data not provided."}`;

    const historyText = messages
      .slice(-8)
      .map((m) => `${m.role === "user" ? "Customer" : "Concierge"}: ${m.content}`)
      .join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: historyText,
      config: { systemInstruction },
    });

    return Response.json(
      { reply: response.text || "I'm here—could you rephrase that?" },
      { headers: corsHeaders }
    );
  } catch (err) {
    console.error("Rabet chat error:", err);
    return Response.json(
      { reply: "Sorry, the concierge hit a snag. Try again or message us on WhatsApp." },
      { status: 500, headers: corsHeaders }
    );
  }
};

export const config = {
  path: "/.netlify/functions/rabet-chat",
};
