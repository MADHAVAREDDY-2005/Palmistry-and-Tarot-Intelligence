import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

// We use the new @google/genai SDK
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req) {
  try {
    const body = await req.json();
    const { action, prompt, imageBase64 } = body;

    let response;

    if (action === "tarot") {
        response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        cards: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    orientation: { type: Type.STRING },
                                    meaning: { type: Type.STRING },
                                }
                            }
                        },
                        overall_interpretation: { type: Type.STRING },
                        advice: { type: Type.STRING }
                    }
                }
            }
        });
    } else if (action === "palmistry" && imageBase64) {
        // Strip out the data URL prefix if present
        const base64Data = imageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
        
        response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [
                {
                    inlineData: {
                        data: base64Data,
                        mimeType: "image/jpeg",
                    }
                },
                prompt
            ],
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        life_line: { type: Type.STRING },
                        head_line: { type: Type.STRING },
                        heart_line: { type: Type.STRING },
                        fate_line: { type: Type.STRING },
                        overall_reading: { type: Type.STRING }
                    }
                }
            }
        });
    } else {
        response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
            }
        });
    }

    const data = JSON.parse(response.text);
    return NextResponse.json(data);

  } catch (error) {
    console.error("Gemini API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
