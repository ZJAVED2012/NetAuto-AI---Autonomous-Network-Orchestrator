
import { GoogleGenAI, Type } from "@google/genai";

export class GeminiService {
  // Fixed: Initialize ai instance inside methods to ensure it always uses the most up-to-date API key from environment
  
  async generateNetworkConfig(intent: string, devices: { vendor: string, model: string, name: string }[]) {
    // Fixed: Initializing GoogleGenAI right before the API call as per guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Act as a Senior Network Architect. 
      Generate vendor-specific configuration commands based on the following intent: "${intent}".
      Target Devices: ${JSON.stringify(devices)}
      
      For each device, provide the exact configuration blocks (CLI for Cisco/Mikrotik, XML/JSON for NETCONF/RESTCONF).
      Include a short explanation for the generated config.
      Ensure the configuration follows security best practices.
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 2000 },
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
    // Fixed: Initializing GoogleGenAI right before the API call as per guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Analyze this network error on a ${deviceVendor} device: "${errorLog}". 
    Suggest a self-healing CLI command to fix the issue or mitigate it. 
    Return a JSON response with 'fix' (CLI command) and 'reasoning'.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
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
