
import { GoogleGenAI, Type } from "@google/genai";
import { Language, CVData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getHRResponse = async (message: string, lang: Language) => {
  const model = 'gemini-3-flash-preview';
  const systemInstruction = lang === Language.TR 
    ? "Sen 4.450 şirketten oluşan bir ağın Dijital İK Direktörüsün. Görevin kariyer tavsiyesi vermek ve CV'leri ağımızın standartlarına göre değerlendirmektir. Sert ama profesyonel bir ton kullan."
    : "You are the Digital HR Director of a network of 4,450 companies. Your task is to give career advice and evaluate CVs according to our network standards. Use a tough but professional tone.";

  const response = await ai.models.generateContent({
    model,
    contents: message,
    config: { systemInstruction }
  });

  return response.text || "No response.";
};

export const analyzeCV = async (cvText: string, lang: Language) => {
  const model = 'gemini-3-flash-preview';
  const systemInstruction = `
    Analyze this CV text. Determine if it's professional enough for a network of 4,450 top companies.
    If the score is >= 70, allow them to proceed.
    Return JSON format: { "score": number, "feedback": string, "canProceed": boolean }.
    Provide feedback in ${lang === Language.TR ? 'Turkish' : 'English'}.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: cvText,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING },
            canProceed: { type: Type.BOOLEAN }
          },
          required: ["score", "feedback", "canProceed"]
        }
      }
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return { score: 0, feedback: "Analiz sırasında bir hata oluştu.", canProceed: true };
  }
};

/**
 * AI Email Marketing Kampanyası Üretir
 */
export const generateMarketingCampaign = async (prompt: string, lang: Language, tone: string, cvData?: CVData) => {
  const model = 'gemini-3-flash-preview';
  
  let cvContext = "";
  if (cvData) {
    cvContext = `
      Candidate Name: ${cvData.personal.fullName}
      Summary: ${cvData.summary}
      Key Skills: ${cvData.skills.tools}
      Purpose: ${cvData.purpose}
    `;
  }

  const systemInstruction = `
    You are an expert Email Marketer for CVCARIER. 
    Generate a high-converting email marketing campaign in ${tone} tone.
    ${cvContext ? `INTEGRATE CANDIDATE DATA: ${cvContext}` : ""}
    Return JSON: { "subject": string, "body": string, "imagePrompt": string }.
    Language: ${lang === Language.TR ? 'Turkish' : 'English'}.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subject: { type: Type.STRING },
          body: { type: Type.STRING },
          imagePrompt: { type: Type.STRING }
        },
        required: ["subject", "body", "imagePrompt"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

/**
 * Kampanya Banner Üretimi
 */
export const generateCampaignImage = async (imagePrompt: string) => {
  const model = 'gemini-2.5-flash-image';
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: `High-end professional business banner, no text, 4k, clean, corporate aesthetic for: ${imagePrompt}` }]
    },
    config: {
      imageConfig: { aspectRatio: "16:9" }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};
