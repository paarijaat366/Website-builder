import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { isHuman } from "../../../lib/turnstile";

const changes = z.object({
  template: z.enum(["classic", "elegant", "bold"]).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  heroTitle: z.string().max(100).optional(),
  heroText: z.string().max(300).optional(),
  unsupported: z.string().max(300).optional(),
});

export async function POST(request: Request) {
  const { note, token } = await request.json();
  if (!(await isHuman(token))) {
    return Response.json({ error: "Verification failed" }, { status: 403 });
  }
  if (typeof note !== "string" || !note.trim() || note.length > 500) {
    return Response.json({ error: "Write up to 500 characters" }, { status: 400 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const res = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: note,
      config: {
        systemInstruction: "Turn a website change request into settings. Colors are #RRGGBB. Return only what was asked for. Put anything these settings cannot do in 'unsupported'.",
        responseMimeType: "application/json",
        responseJsonSchema: z.toJSONSchema(changes),
      },
    });
    return Response.json(changes.parse(JSON.parse(res.text ?? "")));
  } catch (error) {
    console.error("AI error:", error);
    return Response.json({ error: "Could not apply that" }, { status: 500 });
  }
}