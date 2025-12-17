import { GoogleGenAI, Type } from "@google/genai";
import { Scene, StoryboardPlan, ImageSize, AspectRatio } from "../types";
import { cleanJsonString } from "./utils";

// Initialize Gemini Helper
// We create a new instance per call to ensure we capture the selected API key if it changes
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a structured storyboard plan from an idea, script, and optional media.
 * Uses gemini-3-pro-preview with Thinking.
 */
export const generateStoryboardPlan = async (
  idea: string,
  script: string,
  mediaBase64: string | null,
  mediaMimeType: string | null
): Promise<StoryboardPlan> => {
  const ai = getAI();
  
  const prompt = `
    You are an expert storyboard artist and animation director.
    
    Task: Analyze the user's idea and script (and attached media if provided). 
    Break it down into a sequence of key visual scenes for a storyboard.
    
    For each scene, provide:
    1. "visualDescription": A highly detailed, descriptive prompt suitable for an AI image generator. Focus on composition, lighting, style, and subject.
    2. "animationPrompt": A specific prompt for an AI video generator to animate this still image (e.g., "Camera pans right", "Character blinks and smiles").
    
    Return the result in strictly valid JSON format.
  `;

  const parts: any[] = [{ text: prompt }];

  if (idea) parts.push({ text: `Idea: ${idea}` });
  if (script) parts.push({ text: `Script: ${script}` });
  
  if (mediaBase64 && mediaMimeType) {
    parts.push({
      inlineData: {
        data: mediaBase64,
        mimeType: mediaMimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: { parts },
    config: {
      thinkingConfig: { thinkingBudget: 32768 }, // Max thinking for complex breakdown
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "A creative title for the storyboard" },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sceneNumber: { type: Type.INTEGER },
                visualDescription: { type: Type.STRING },
                animationPrompt: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  const text = response.text || "{}";
  // Although we requested JSON, we use a safe parser
  try {
    return JSON.parse(text) as StoryboardPlan;
  } catch (e) {
    console.error("Failed to parse JSON", text);
    const cleaned = cleanJsonString(text);
    return JSON.parse(cleaned) as StoryboardPlan;
  }
};

/**
 * Generates an image for a specific scene.
 * Uses gemini-3-pro-image-preview.
 */
export const generateSceneImage = async (
  visualDescription: string,
  imageSize: ImageSize,
  aspectRatio: AspectRatio = AspectRatio.Ratio16_9
): Promise<string> => {
  const ai = getAI();
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [{ text: visualDescription }],
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio, // User selected aspect ratio
        imageSize: imageSize
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data received");
};

/**
 * Edits an existing image based on a prompt.
 * Uses gemini-2.5-flash-image.
 */
export const editSceneImage = async (
  imageBase64: string, // Full data URL
  editPrompt: string
): Promise<string> => {
  const ai = getAI();
  
  // Strip prefix for API
  const base64Data = imageBase64.split(',')[1];

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Data,
            mimeType: 'image/png',
          },
        },
        { text: editPrompt },
      ],
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No edited image data received");
};

/**
 * General Chat Bot Logic.
 * Uses gemini-3-pro-preview.
 */
export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    history: history,
  });

  const result = await chat.sendMessage({ message });
  return result.text;
};

/**
 * Generates suggestions for next steps based on the current storyboard.
 * Uses gemini-2.5-flash for speed.
 */
export const generateSuggestions = async (storyboard: StoryboardPlan): Promise<string[]> => {
  const ai = getAI();
  
  const prompt = `
    Based on the following storyboard titled "${storyboard.title}", suggest 3 creative follow-up tasks, refinements, or expansion ideas the user can do next.
    
    Scenes Context:
    ${storyboard.scenes.map(s => `- Scene ${s.sceneNumber}: ${s.visualDescription.substring(0, 50)}...`).join('\n')}
    
    Keep suggestions short, actionable, and inspiring (under 10 words each).
    Return strictly as a JSON array of strings.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: { parts: [{ text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  const text = response.text || "[]";
  try {
    return JSON.parse(text) as string[];
  } catch (e) {
    return ["Refine character details", "Expand the ending", "Generate alternative style"];
  }
};

/**
 * Analyzes an image or video to answer a question.
 * Uses gemini-3-pro-preview.
 */
export const analyzeMedia = async (
  mediaBase64: string,
  mediaMimeType: string,
  prompt: string
): Promise<string> => {
  const ai = getAI();
  
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: {
      parts: [
        {
          inlineData: {
            data: mediaBase64,
            mimeType: mediaMimeType
          }
        },
        { text: prompt }
      ]
    }
  });
  
  return response.text || "I couldn't analyze the media.";
};