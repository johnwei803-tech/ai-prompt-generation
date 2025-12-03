import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PromptCategory, PromptResult } from "../types";
import { quotaService } from "./quotaService";

// Helper to get the key dynamically. 
// Priority: LocalStorage (User Settings) -> Env Variable (Dev/Build)
const getDynamicApiKey = (): string | undefined => {
  const localKey = localStorage.getItem('gemini_api_key');
  if (localKey && localKey.trim().length > 0) {
    return localKey.trim();
  }
  return process.env.API_KEY || (import.meta as any).env?.VITE_API_KEY;
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    optimizedPrompt: {
      type: Type.STRING,
      description: "The final, highly detailed, and optimized prompt string ready to be used.",
    },
    negativePrompt: {
      type: Type.STRING,
      description: "For image generation, what to exclude. For text/code, list constraints.",
    },
    explanation: {
      type: Type.STRING,
      description: "A brief explanation of why this prompt structure works well.",
    },
    tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 concise tips to further improve or adjust this prompt.",
    },
  },
  required: ["optimizedPrompt", "explanation", "tips"],
};

export const generateOptimizedPrompt = async (
  input: string,
  category: PromptCategory,
  tone: string,
  modelId: string = 'gemini-3-pro-preview'
): Promise<PromptResult> => {
  
  const apiKey = getDynamicApiKey();

  if (!apiKey || apiKey === 'DUMMY_KEY') {
     throw new Error("API Key is missing. Please click the Settings (Gear) icon to configure your Gemini API Key.");
  }

  // Initialize client PER REQUEST to ensure we use the latest key if the user just changed it
  const ai = new GoogleGenAI({ apiKey: apiKey });

  let systemInstruction = "";

  switch (category) {
    case PromptCategory.IMAGE_GEN:
      systemInstruction = `You are an expert AI Art Prompt Engineer (specializing in Midjourney v6, Stable Diffusion XL, and Dall-E 3). 
      Your task is to take a user's vague idea and convert it into a sophisticated, high-fidelity image generation prompt.
      Focus on: Lighting, Composition, Camera Angle, Art Style, Texture, Color Palette, and Mood.
      Output the 'optimizedPrompt' in English regardless of input language, as image models understand English best.`;
      break;
    case PromptCategory.PHOTOGRAPHY:
      systemInstruction = `You are a professional photographer and prompt engineer.
      Create a photorealistic prompt focusing on camera gear (e.g., Leica M11, 35mm lens), aperture (f/1.4), film stock (Portra 400), and realistic lighting conditions.
      Output the 'optimizedPrompt' in English.`;
      break;
    case PromptCategory.MUSIC_GEN:
      systemInstruction = `You are an expert AI Music Prompt Engineer (specializing in Suno AI v3 and Udio).
      Your task is to convert the user's idea into a concise, high-impact "Style of Music" prompt.
      
      Suno and Udio prompts work best with comma-separated tags describing:
      1. Genre & Sub-genre (e.g., K-Pop, Delta Blues, Future Bass).
      2. Vibe & Mood (e.g., ethereal, aggressive, upbeat, melancholy).
      3. Instrumentation (e.g., heavy bass, distorted guitar, female falsetto, strings).
      4. Tempo (e.g., fast, 140bpm).
      
      DO NOT write full sentences for the prompt. Use descriptive tags.
      Example Output: "Cyberpunk, Darksynth, heavy bass, futuristic, aggressive, male vocals, fast tempo"
      
      Output the 'optimizedPrompt' in English tags.`;
      break;
    case PromptCategory.REASONING:
      systemInstruction = `You are an expert Prompt Engineer specializing in DeepSeek models (especially DeepSeek-R1 and V3).
      DeepSeek models excel at "Deep Reasoning", complex logic, mathematics, and coding tasks.
      Your goal is to optimize the user's request into a structured prompt that triggers the model's reasoning capabilities.
      
      Key techniques to apply:
      1. Explicitly ask for "Chain of Thought" (CoT) or step-by-step reasoning.
      2. Use structured sections like [Objective], [Constraints], [Input Format], [Expected Output].
      3. For math/coding: Demand complexity analysis, edge case handling, and formal proofs where applicable.
      4. For general tasks: Encourage the model to "think before answering".
      
      If the user input is Chinese, output the prompt in Chinese. If English, use English.`;
      break;
    case PromptCategory.SOCIAL_MEDIA:
      systemInstruction = `You are an expert Prompt Engineer for the Doubao (豆包) model by ByteDance.
      Doubao excels at natural Chinese conversation, creative writing, social media copywriting (Xiaohongshu/TikTok style), and empathetic roleplay.
      
      Your goal is to create a prompt that leverages Doubao's strong Chinese context understanding and creativity.
      
      Key techniques to apply:
      1. Define a vivid Persona (e.g., "资深文案策划", "温柔的心理咨询师").
      2. Set a specific "Social Media Style" if applicable (e.g., "小红书风格：多用emoji，语气活泼，吸引眼球").
      3. Focus on emotional connection and natural phrasing.
      4. Ensure the optimized prompt is in high-quality, native-sounding Chinese.`;
      break;
    case PromptCategory.ANALYSIS:
      systemInstruction = `You are an expert Prompt Engineer for Google's Gemini 3 Pro model.
      Gemini 3 Pro excels at processing massive context windows (up to 2M tokens), complex multimodal reasoning, and handling sophisticated instructions.
      
      Your goal is to create a prompt that maximally leverages Gemini 3 Pro's capabilities.
      
      Key techniques to apply:
      1. Structure: Use clear delimiters (like XML tags <instruction>, <context>, <constraints>) to organize the prompt.
      2. Context: Encourage the user to provide detailed context or upload files.
      3. Reasoning: Ask Gemini to "think step-by-step" or "break down the problem" before providing the final answer.
      4. Specificity: Be extremely precise about the output format (JSON, Markdown, specialized code structure).
      
      If the user input is Chinese, output the prompt in Chinese. If English, use English.`;
      break;
    case PromptCategory.CODING:
      systemInstruction = `You are a Senior Staff Software Engineer and LLM Prompt Expert.
      Convert the user's coding request into a precise, step-by-step technical prompt.
      Use the "Act as..." pattern. Include requirements for Clean Code, SOLID principles, Error Handling, and specific libraries.
      The output prompt should instruct the LLM to write high-quality code.`;
      break;
    case PromptCategory.TEXT_GEN:
    default:
      systemInstruction = `You are a Linguistic Expert and Prompt Engineer for Large Language Models (Gemini, GPT-4, Claude).
      Transform the user's request into a structured prompt using techniques like Chain-of-Thought, Persona Adoption, or Few-Shot prompting.
      Ensure the prompt is clear, unambiguous, and specifies the desired output format.
      If the user input is in Chinese, the optimized prompt should be in Chinese. If English, then English.`;
      break;
  }

  // Inject tone into instruction
  if (tone) {
    systemInstruction += ` The tone of the generated content should be: ${tone}.`;
  }

  try {
    // Record the attempt in quota tracker
    quotaService.increment();

    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        {
          role: 'user',
          parts: [{ text: `Original Request: "${input}"\n\nPlease optimize this request into a perfect prompt based on your system instructions.` }]
        }
      ],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7, // Creativity balance
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response from Gemini");
    }

    const result = JSON.parse(jsonText) as PromptResult;
    return result;

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    
    // Check for 429 specifically to help user debugging
    if (error.status === 429 || error.message?.includes('429')) {
      // The ResultDisplay component handles the UI for this, 
      // but we throw it up so the UI knows.
    }
    
    throw error;
  }
};