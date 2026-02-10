
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";

export class GeminiService {
  
  async chat(message: string, history: {role: 'user'|'model', parts: {text: string}[]}[] = []) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: "You are NetAuto AI, an expert Network Engineer. Answer technical questions about networking, security, and infrastructure automation. Use your thinking capacity for complex design problems.",
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    const result = await chat.sendMessage({ message });
    return result;
  }

  async analyzeNetworkImage(base64Image: string, prompt: string) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [
        {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
            { text: prompt }
          ]
        }
      ],
      config: {
        thinkingConfig: { thinkingBudget: 16000 }
      }
    });
    return response.text;
  }

  async generateNetworkVisualization(prompt: string, size: '1K' | '2K' | '4K' = '1K') {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: `High-quality technical network diagram or data center visualization: ${prompt}` }]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
          imageSize: size
        }
      }
    });

    let imageUrl = '';
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return imageUrl;
  }

  async findDataCenters(location: string) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Use gemini-2.5-flash for Maps tool as required
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Find data centers, ISP branches, or network equipment stores in or near: ${location}`,
      config: {
        tools: [{ googleMaps: {} }]
      }
    });

    return {
      text: response.text,
      grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  }

  async generateNetworkConfig(intent: string, devices: { vendor: string, model: string, name: string }[]) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Act as a Senior Network Architect. 
      Generate vendor-specific configuration commands based on the following intent: "${intent}".
      Target Devices: ${JSON.stringify(devices)}
      
      For each device, provide exact configuration blocks.
      Return JSON format.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 24000 },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              configs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    deviceName: { type: Type.STRING },
                    vendor: { type: Type.STRING },
                    commands: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                  },
                  required: ["deviceName", "vendor", "commands"]
                }
              }
            },
            required: ["configs"]
          }
        }
      });

      return JSON.parse(response.text || '{"configs": []}');
    } catch (error) {
      console.error("Gemini Error:", error);
      throw error;
    }
  }

  async troubleshootError(errorLog: string, deviceVendor: string) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Quickly analyze this network error on a ${deviceVendor} device: "${errorLog}". Use flash-lite for fastest response.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fix: { type: Type.STRING },
              reasoning: { type: Type.STRING }
            },
            required: ["fix", "reasoning"]
          }
        }
      });
      return JSON.parse(response.text || '{}');
    } catch (error) {
      return { fix: null, reasoning: "Could not analyze error." };
    }
  }
}

export const gemini = new GeminiService();
