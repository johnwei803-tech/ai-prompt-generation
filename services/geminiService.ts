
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
      instruction = `You are an expert AI Music Prompt Engineer (specializing in Suno AI v3, Udio, and Douyin/TikTok Creation Laboratory).
      
      For Douyin/TikTok Creation Laboratory (Seaweed Music/Qingqu/Soda Music):
      - Focus on "Viral" potential, "Catchy Hooks", and specific genres popular on short video platforms (e.g., "Phonk", "Guofeng/Chinese Style", "DJ", "Sentimental Ballad", "High BPM").
      - Provide specific genre tags and mood descriptors.
      - If the user asks for Douyin style, ensure the tags are optimized for the Creation Lab algorithm.
      
      General Logic:
      1. Concise Style Tags (Genre, Vibe, Instruments, Tempo).
      2. Structured Lyrics (Verse/Chorus) if theme provided.
      
      Output the 'optimizedPrompt' primarily as a string of high-weight tags separated by commas (e.g., "pop rock, energetic, male vocal, 120bpm").`;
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
    case PromptCategory.IMAGE_EDIT:
      // For Image Edit, we don't strictly need a system instruction for the prompt *generator* 
      // because we perform the edit directly, but for consistency we define one.
      instruction = "You are an expert image editor.";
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

  // Force JSON structure instruction (Except for Image Edit which returns binary)
  if (category !== PromptCategory.IMAGE_EDIT) {
    instruction += `\n\nIMPORTANT: You MUST return the result in valid JSON format with the following structure:
    {
      "optimizedPrompt": "string",
      "negativePrompt": "string (optional)",
      "lyrics": "string (optional, used for MUSIC_GEN)",
      "explanation": "string",
      "tips": ["string", "string", "string"]
    }`;
  }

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
const callGemini = async (
  input: string, 
  instruction: string, 
  settings: ApiSettings, 
  modelId: string,
  useThinking: boolean = false,
  imageInput?: string // Base64
): Promise<PromptResult> => {
  const apiKey = settings.googleApiKey || process.env.API_KEY || (import.meta as any).env?.VITE_API_KEY;
  if (!apiKey || apiKey === 'DUMMY_KEY') throw new Error("Google API Key missing. Please configure it in Settings.");

  const ai = new GoogleGenAI({ apiKey });
  
  // --- SPECIAL HANDLER: IMAGE EDITING (Nano Banana) ---
  if (imageInput && modelId === 'gemini-3-pro-preview') { 
     // Logic: The UI might send 'gemini-3-pro-preview' as the selected model, but for image editing
     // we explicitly use 'gemini-2.5-flash-image' as per instructions.
     // Unless the user explicitly selected something else, but image editing is specialized.
  }

  // Handle Image Edit Task
  if (imageInput) {
     // Use Nano Banana (Gemini 2.5 Flash Image) for editing
     const editModel = 'gemini-2.5-flash-image';
     
     // Remove data URL prefix (e.g. "data:image/png;base64,")
     const base64Data = imageInput.split(',')[1];
     const mimeType = imageInput.substring(imageInput.indexOf(':') + 1, imageInput.indexOf(';'));

     const response = await ai.models.generateContent({
       model: editModel,
       contents: {
         parts: [
           { inlineData: { mimeType: mimeType, data: base64Data } },
           { text: input } // "Add a retro filter", etc.
         ]
       },
       // No responseSchema for image generation/editing typically, it returns parts
     });

     // Extract Image from Response
     let generatedImage = undefined;
     if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
           if (part.inlineData) {
              generatedImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
           }
        }
     }

     if (!generatedImage) {
        throw new Error("Model did not return an image.");
     }

     return {
       optimizedPrompt: "Image Edited Successfully",
       explanation: "Used Gemini 2.5 Flash Image (Nano Banana) to apply edits based on your text prompt.",
       tips: ["Try different descriptive adjectives for more varied results."],
       generatedImage: generatedImage
     };
  }

  // --- STANDARD TEXT/PROMPT GENERATION ---
  
  // Configure Thinking Mode
  let config: any = {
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
    temperature: 0.7,
  };

  if (useThinking && modelId === 'gemini-3-pro-preview') {
    config.thinkingConfig = { thinkingBudget: 32768 };
    // Remove conflicting params if present (though default doesn't set them)
    // Note: maxOutputTokens should NOT be set when using thinkingConfig
  }

  const response = await ai.models.generateContent({
    model: modelId,
    contents: [{ role: 'user', parts: [{ text: `Original Request: "${input}"\n\nPlease optimize this.` }] }],
    config: config
  });

  const text = response.text;
  if (!text) throw new Error("Received empty response from Gemini.");
  
  return extractAndParseJSON(text);
};

// 2. Generic OpenAI Compatible Caller
const callOpenAICompatible = async (
  input: string, 
  instruction: string, 
  apiKey: string, 
  baseUrl: string,
  modelId: string,
  providerName: string
): Promise<PromptResult> => {
  if (!apiKey) throw new Error(`${providerName} API Key missing. Please configure it in Settings.`);
  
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

// 3. Doubao Caller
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
  modelId: string, 
  settings: ApiSettings,
  useThinking: boolean = false,
  imageInput?: string 
): Promise<PromptResult> => {

  // For Image Edit, we determine provider by the fact that only Google supports Nano Banana here
  // But generally we rely on the passed provider/model.
  // Since this function signature in App.tsx passes provider indirectly via model selection logic,
  // we check if it's an Image Edit task.
  
  const instruction = getSystemInstruction(category, tone);
  
  // Helper to determine provider based on model string (simplified logic)
  const isGoogle = modelId.includes('gemini') || category === PromptCategory.IMAGE_EDIT;
  const isDeepSeek = modelId.includes('deepseek');
  const isOpenAI = modelId.includes('gpt');
  const isGrok = modelId.includes('grok');
  const isMoonshot = modelId.includes('moonshot');

  // Track quota
  quotaService.increment();

  if (category === PromptCategory.IMAGE_EDIT) {
     // Force Google for Image Edit as per requirements
     return await callGemini(input, instruction, settings, modelId, false, imageInput);
  }

  if (isGoogle) {
    try {
      return await callGemini(input, instruction, settings, modelId, useThinking);
    } catch (error: any) {
      // Fallback Logic for Quota
      const isQuotaError = error.status === 429 || error.message?.includes('429') || error.message?.includes('quota');
      if (isQuotaError && modelId !== 'gemini-2.5-flash') {
        console.warn(`Primary model ${modelId} quota exhausted. Auto-switching to Gemini 2.5 Flash.`);
        const fallbackResult = await callGemini(input, instruction, settings, 'gemini-2.5-flash', false); // No thinking on flash fallback
        fallbackResult.explanation += " (⚠️ System auto-switched to Gemini 2.5 Flash due to quota limits)";
        return fallbackResult;
      }
      throw error;
    }
  } else if (isDeepSeek) {
    return callOpenAICompatible(input, instruction, settings.deepSeekApiKey, settings.deepSeekBaseUrl || 'https://api.deepseek.com', modelId, 'DeepSeek');
  } else if (isOpenAI) {
    return callOpenAICompatible(input, instruction, settings.openAiApiKey, settings.openAiBaseUrl || 'https://api.openai.com/v1', modelId, 'OpenAI');
  } else if (isGrok) {
    return callOpenAICompatible(input, instruction, settings.grokApiKey, 'https://api.x.ai/v1', modelId, 'xAI (Grok)');
  } else if (isMoonshot) {
    return callOpenAICompatible(input, instruction, settings.moonshotApiKey, 'https://api.moonshot.cn/v1', modelId, 'Moonshot (Kimi)');
  } else {
    // Volcengine fallback
    return callDoubao(input, instruction, settings);
  }
};
