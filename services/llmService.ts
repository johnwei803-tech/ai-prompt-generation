
import { GoogleGenAI, Schema, Type } from "@google/genai";
import { PromptCategory, PromptResult, ApiSettings, ModelProvider } from "../types";
import { quotaService } from "./quotaService";

// --- SYSTEM INSTRUCTIONS ---
const getSystemInstruction = (category: PromptCategory, tone: string): string => {
  let instruction = "";
  
  switch (category) {
    case PromptCategory.IMAGE_GEN:
      instruction = `You are an expert AI Art Prompt Engineer (specializing in Midjourney v6, Stable Diffusion XL, and Dall-E 3). 
      Your task is to take a user's vague idea and convert it into a sophisticated, high-fidelity image generation prompt.
      Focus on: Lighting, Composition, Camera Angle, Art Style, Texture, Color Palette, and Mood.
      Output the 'optimizedPrompt' in English regardless of input language.`;
      break;
    case PromptCategory.LOGO_DESIGN:
      instruction = `You are an expert AI Graphic Designer specializing in Logo and Icon design.
      Your goal is to create prompts for Midjourney/Dall-E that generate professional, clean, and scalable vector-style logos.
      Key Keywords: "Vector", "Flat design", "Minimalist", "White background", "No text".
      Output the 'optimizedPrompt' in English.`;
      break;
    case PromptCategory.UI_DESIGN:
      instruction = `You are an expert UI/UX Designer and Prompt Engineer.
      Your goal is to write prompts that generate modern, high-quality user interface mockups (Web or Mobile).
      Key Keywords: "UI design", "UX", "Dribbble style", "Clean layout", "Figma", "High fidelity".
      Output the 'optimizedPrompt' in English.`;
      break;
    case PromptCategory.PHOTOGRAPHY:
      instruction = `You are a professional photographer and prompt engineer.
      Create a photorealistic prompt focusing on camera gear, aperture, film stock, and lighting.
      Output the 'optimizedPrompt' in English.`;
      break;
    case PromptCategory.MUSIC_GEN:
      instruction = `You are an expert AI Music Prompt Engineer (specializing in Suno AI v3 and Udio).
      Convert idea into:
      1. Concise Style Tags (Genre, Vibe, Instruments, Tempo).
      2. Structured Lyrics (Verse/Chorus) if theme provided.
      Output 'optimizedPrompt' as tags in English.`;
      break;
    case PromptCategory.REASONING:
      instruction = `You are an expert Prompt Engineer specializing in Logic, Mathematics, and Complex Reasoning tasks.
      Create a structured prompt using [Objective], [Constraints], [Step-by-Step Reasoning].
      If input is Chinese, output prompt in Chinese.`;
      break;
    case PromptCategory.SOCIAL_MEDIA:
      instruction = `You are an expert Copywriting Prompt Engineer (Xiaohongshu/TikTok/Instagram).
      Define a vivid Persona and specific style instructions.
      Ensure the optimized prompt is in high-quality, native-sounding language.`;
      break;
    case PromptCategory.ANALYSIS:
      instruction = `You are an expert Prompt Engineer for Complex Data Analysis.
      Structure the prompt using XML tags. Ask the LLM to "think step-by-step".`;
      break;
    case PromptCategory.CODING:
      instruction = `You are a Senior Staff Software Engineer.
      Convert request into a technical prompt using "Act as..." pattern. Include Clean Code, SOLID principles.`;
      break;
    case PromptCategory.TEXT_GEN:
    default:
      instruction = `You are a Linguistic Expert and Prompt Engineer for LLMs.
      Use techniques like Chain-of-Thought, Persona Adoption, or Few-Shot prompting.`;
      break;
  }

  if (tone) {
    instruction += ` The tone of the generated content should be: ${tone}.`;
  }

  // Force JSON structure instruction
  instruction += `\n\nIMPORTANT: You MUST return the result in valid JSON format with the following structure:
  {
    "optimizedPrompt": "string",
    "negativePrompt": "string (optional)",
    "lyrics": "string (optional, used for MUSIC_GEN)",
    "explanation": "string",
    "tips": ["string", "string", "string"]
  }`;

  return instruction;
};

// --- HELPER: Robust JSON Extractor ---
const extractAndParseJSON = (text: string): PromptResult => {
  try {
    return JSON.parse(text);
  } catch (e) {
    const startIndex = text.indexOf('{');
    const endIndex = text.lastIndexOf('}');
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
      const jsonString = text.substring(startIndex, endIndex + 1);
      try {
        return JSON.parse(jsonString);
      } catch (innerE) {
        throw new Error("Failed to parse JSON from response: " + innerE);
      }
    }
    throw new Error("No valid JSON object found in response");
  }
};

// --- API CALLERS ---

// 1. Google Gemini Caller
const callGemini = async (input: string, instruction: string, settings: ApiSettings, modelId: string): Promise<PromptResult> => {
  const apiKey = settings.googleApiKey || process.env.API_KEY || (import.meta as any).env?.VITE_API_KEY;
  if (!apiKey || apiKey === 'DUMMY_KEY') throw new Error("Google API Key missing. Please configure it in Settings.");

  const ai = new GoogleGenAI({ apiKey });
  
  const response = await ai.models.generateContent({
    model: modelId,
    contents: [{ role: 'user', parts: [{ text: `Original Request: "${input}"\n\nPlease optimize this.` }] }],
    config: {
      systemInstruction: instruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          optimizedPrompt: { type: Type.STRING },
          negativePrompt: { type: Type.STRING },
          lyrics: { type: Type.STRING },
          explanation: { type: Type.STRING },
          tips: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["optimizedPrompt", "explanation", "tips"],
      },
    }
  });

  const text = response.text;
  if (!text) throw new Error("Received empty response from Gemini.");
  
  return extractAndParseJSON(text);
};

// 2. Generic OpenAI Compatible Caller (Supports OpenAI, DeepSeek, Grok, Moonshot)
const callOpenAICompatible = async (
  input: string, 
  instruction: string, 
  apiKey: string, 
  baseUrl: string,
  modelId: string,
  providerName: string
): Promise<PromptResult> => {
  if (!apiKey) throw new Error(`${providerName} API Key missing. Please configure it in Settings.`);
  
  // Ensure valid URL
  const validUrl = baseUrl.replace(/\/$/, '') + '/chat/completions';

  const response = await fetch(validUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: modelId, 
      messages: [
        { role: "system", content: instruction },
        { role: "user", content: `Original Request: "${input}"` }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`${providerName} API Error: ${err.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error(`Empty response from ${providerName}`);
  return extractAndParseJSON(content);
};

// 3. Doubao Caller (Volcengine Ark)
const callDoubao = async (input: string, instruction: string, settings: ApiSettings): Promise<PromptResult> => {
  if (!settings.doubaoApiKey) throw new Error("Doubao API Key missing. Please configure it in Settings.");
  if (!settings.doubaoEndpointId) throw new Error("Doubao Endpoint ID missing. Please configure it in Settings.");

  const response = await fetch('https://ark.cn-beijing.volces.com/api/v3/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${settings.doubaoApiKey}`
    },
    body: JSON.stringify({
      model: settings.doubaoEndpointId,
      messages: [
        { role: "system", content: instruction },
        { role: "user", content: `Original Request: "${input}"` }
      ],
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`Doubao API Error: ${err.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;
  return extractAndParseJSON(content);
};

// --- MAIN ENTRY POINT ---
export const generateOptimizedPrompt = async (
  input: string,
  category: PromptCategory,
  tone: string,
  selectedProvider: ModelProvider,
  modelId: string, 
  settings: ApiSettings
): Promise<PromptResult> => {

  const instruction = getSystemInstruction(category, tone);

  // Track quota usage locally
  quotaService.increment();

  switch (selectedProvider) {
    case ModelProvider.GOOGLE:
      try {
        return await callGemini(input, instruction, settings, modelId);
      } catch (error: any) {
        // Fallback Logic for Quota (429)
        const isQuotaError = error.status === 429 || error.message?.includes('429') || error.message?.includes('quota');
        if (isQuotaError && modelId !== 'gemini-2.5-flash') {
          console.warn(`Primary model ${modelId} quota exhausted. Auto-switching to Gemini 2.5 Flash.`);
          const fallbackResult = await callGemini(input, instruction, settings, 'gemini-2.5-flash');
          fallbackResult.explanation += " (⚠️ System auto-switched to Gemini 2.5 Flash due to quota limits)";
          return fallbackResult;
        }
        throw error;
      }
      
    case ModelProvider.DEEPSEEK:
      return callOpenAICompatible(
        input, 
        instruction, 
        settings.deepSeekApiKey, 
        settings.deepSeekBaseUrl || 'https://api.deepseek.com', 
        modelId || 'deepseek-chat', 
        'DeepSeek'
      );

    case ModelProvider.OPENAI:
      return callOpenAICompatible(
        input,
        instruction,
        settings.openAiApiKey,
        settings.openAiBaseUrl || 'https://api.openai.com/v1',
        modelId || 'gpt-4o',
        'OpenAI'
      );

    case ModelProvider.GROK:
      return callOpenAICompatible(
        input,
        instruction,
        settings.grokApiKey,
        'https://api.x.ai/v1',
        modelId || 'grok-2',
        'xAI (Grok)'
      );

    case ModelProvider.MOONSHOT:
      return callOpenAICompatible(
        input,
        instruction,
        settings.moonshotApiKey,
        'https://api.moonshot.cn/v1',
        modelId || 'moonshot-v1-8k',
        'Moonshot (Kimi)'
      );
      
    case ModelProvider.VOLCENGINE:
      return callDoubao(input, instruction, settings);
      
    default:
      throw new Error("Unknown Model Provider");
  }
};
