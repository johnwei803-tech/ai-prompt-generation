
export enum PromptCategory {
  IMAGE_GEN = 'IMAGE_GEN',
  TEXT_GEN = 'TEXT_GEN',
  CODING = 'CODING',
  PHOTOGRAPHY = 'PHOTOGRAPHY',
  MUSIC_GEN = 'MUSIC_GEN',
  REASONING = 'REASONING',    // Formerly DEEPSEEK (Logic/Math)
  SOCIAL_MEDIA = 'SOCIAL_MEDIA', // Formerly DOUBAO (Copywriting)
  ANALYSIS = 'ANALYSIS',       // Formerly GEMINI_PRO (Complex Analysis)
  LOGO_DESIGN = 'LOGO_DESIGN', // New: Logo & Icons
  UI_DESIGN = 'UI_DESIGN',      // New: UI/UX Interface
  IMAGE_EDIT = 'IMAGE_EDIT'    // New: Nano Banana Image Editing
}

export enum ModelProvider {
  GOOGLE = 'GOOGLE',
  DEEPSEEK = 'DEEPSEEK',
  VOLCENGINE = 'VOLCENGINE', // Doubao
  OPENAI = 'OPENAI',
  GROK = 'GROK',
  MOONSHOT = 'MOONSHOT'
}

export interface ApiSettings {
  // Google
  googleApiKey: string;
  
  // DeepSeek
  deepSeekApiKey: string;
  deepSeekBaseUrl: string; // default: https://api.deepseek.com
  
  // Volcengine (Doubao)
  doubaoApiKey: string;
  doubaoEndpointId: string; // e.g., ep-20240604...

  // OpenAI (ChatGPT)
  openAiApiKey: string;
  openAiBaseUrl: string; // Optional custom proxy

  // xAI (Grok)
  grokApiKey: string;

  // Moonshot (Kimi)
  moonshotApiKey: string;
}

export interface PromptResult {
  optimizedPrompt: string;
  negativePrompt?: string; // Primarily for Image Gen
  lyrics?: string;         // For Music Gen
  generatedImage?: string; // For Image Editing (Base64)
  explanation: string;
  tips: string[];
}

export interface QuotaStats {
  rpm: number; // Requests per minute
  rpd: number; // Requests per day
  lastRequestTime: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  input: string;
  result: PromptResult;
  category: PromptCategory;
  provider: ModelProvider;
  modelId: string;
  tone?: string;
  imageInput?: string; // Base64 of input image for editing
}