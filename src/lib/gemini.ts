import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface CloudAnalysis {
  genus: string;
  genusEn: string;
  species?: string;
  speciesEn?: string;
  variety?: string;
  description: string;
  weatherPrediction: string;
  funFact: string;
  altitudeLayer: 'Low' | 'Middle' | 'High' | 'Vertical';
  estimatedAltitudeRange: string;
  weatherAlert?: string;
}

export async function analyzeCloud(base64Image: string, lang: 'zh' | 'en' = 'zh'): Promise<CloudAnalysis> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `You are a professional aviation weather observer. Analyze this cloud photo and provide a professional assessment based on aviation weather observation standards.
  
  1. Identify the cloud genus (Ten genera: Cirrus, Cirrocumulus, Cirrostratus, Altocumulus, Altostratus, Nimbostratus, Stratocumulus, Stratus, Cumulus, Cumulonimbus).
  2. If visible, identify specific species or varieties (e.g., Lenticularis, Mammatus, Congestus, etc.).
  3. Provide a professional meteorological description, including potential impacts on flight safety (e.g., turbulence, icing, visibility).
  4. Provide a weather prediction based on this cloud formation.
  5. Provide a fun fact related to weather observation or aviation.
  6. Determine the altitude layer (Low, Middle, High, Vertical).
  7. Estimate the altitude range (e.g., 0-2,000m, 2,000-6,000m, above 6,000m).
  8. If this cloud formation is strongly associated with significant weather changes (e.g., imminent rain, thunderstorms, strong winds, clear skies), provide a short alert or tip.
  
  IMPORTANT: 
  - Provide "genus", "species", "description", "weatherPrediction", "funFact", "estimatedAltitudeRange", and "weatherAlert" in ${lang === 'zh' ? 'Traditional Chinese' : 'English'}.
  - ALWAYS provide "genusEn" and "speciesEn" in English regardless of the selected language.
  
  Return the result in JSON format matching this schema:
  {
    "genus": string (Genus name in ${lang === 'zh' ? 'Traditional Chinese' : 'English'}),
    "genusEn": string (Genus name in English),
    "species": string (Species/Variety name in ${lang === 'zh' ? 'Traditional Chinese' : 'English'}, optional),
    "speciesEn": string (Species/Variety name in English, optional),
    "variety": string (Other features, optional),
    "description": string (Professional description and flight safety impact),
    "weatherPrediction": string (Weather prediction),
    "funFact": string (Fun fact),
    "altitudeLayer": "Low" | "Middle" | "High" | "Vertical",
    "estimatedAltitudeRange": string (Estimated altitude range),
    "weatherAlert": string (Weather alert/tip, optional)
  }`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          genus: { type: Type.STRING },
          genusEn: { type: Type.STRING },
          species: { type: Type.STRING },
          speciesEn: { type: Type.STRING },
          variety: { type: Type.STRING },
          description: { type: Type.STRING },
          weatherPrediction: { type: Type.STRING },
          funFact: { type: Type.STRING },
          altitudeLayer: { 
            type: Type.STRING,
            enum: ["Low", "Middle", "High", "Vertical"]
          },
          estimatedAltitudeRange: { type: Type.STRING },
          weatherAlert: { type: Type.STRING },
        },
        required: ["genus", "genusEn", "description", "weatherPrediction", "funFact", "altitudeLayer", "estimatedAltitudeRange"],
      },
    },
  });

  return JSON.parse(response.text);
}
