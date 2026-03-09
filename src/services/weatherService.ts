import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  feelsLike: number;
  uvIndex: number;
  forecast: Array<{
    day: string;
    temp: number;
    condition: string;
  }>;
}

export async function getWeatherData(location: string): Promise<WeatherData> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Get the current weather and 5-day forecast for ${location}. Return the data in JSON format.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          location: { type: Type.STRING },
          temperature: { type: Type.NUMBER },
          condition: { type: Type.STRING, description: "One of: Clear, Cloudy, Rainy, Snowy, Stormy" },
          description: { type: Type.STRING },
          humidity: { type: Type.NUMBER },
          windSpeed: { type: Type.NUMBER },
          feelsLike: { type: Type.NUMBER },
          uvIndex: { type: Type.NUMBER },
          forecast: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                temp: { type: Type.NUMBER },
                condition: { type: Type.STRING }
              },
              required: ["day", "temp", "condition"]
            }
          }
        },
        required: ["location", "temperature", "condition", "description", "humidity", "windSpeed", "feelsLike", "uvIndex", "forecast"]
      }
    }
  });

  return JSON.parse(response.text);
}
