import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ResultDisplay } from './components/ResultDisplay';
import { SettingsModal } from './components/SettingsModal';
import { PromptCategory, PromptResult, ApiSettings, ModelProvider } from './types';
import { generateOptimizedPrompt } from './services/llmService'; 
import { Image, Type as TypeIcon, Code, Camera, Music, Brain, MessageCircle, Sparkles, Server, Zap, Cpu, Rocket, PenTool, Layout } from 'lucide-react';

const CATEGORIES = [
  { id: PromptCategory.ANALYSIS, label: '复杂分析 (Analysis)', icon: Sparkles, description: '长文档分析、逻辑拆解、多维度总结' },
  { id: PromptCategory.REASONING, label: '深度推理 (Reasoning)', icon: Brain, description: '数学问题、复杂逻辑、算法设计' },
  { id: PromptCategory.SOCIAL_MEDIA, label: '社交媒体 (Social)', icon: MessageCircle, description: '小红书、抖音、朋友圈爆款文案' },
  { id: PromptCategory.IMAGE_GEN, label: 'AI 绘画 (Midjourney)', icon: Image, description: '光影、构图、艺术风格专业描述' },
  { id: PromptCategory.LOGO_DESIGN, label: 'Logo/图标 (Logo)', icon: PenTool, description: '矢量图、极简风格、品牌标识设计' },
  { id: PromptCategory.UI_DESIGN, label: 'UI/UX 设计 (Interface)', icon: Layout, description: 'App界面、网页设计、Figma风格' },
  { id: PromptCategory.MUSIC_GEN, label: 'AI 音乐 (Suno/Udio)', icon: Music, description: '流派、乐器、BPM、情绪标签生成' },
  { id: PromptCategory.TEXT_GEN, label: '通用写作 (General)', icon: TypeIcon, description: '润色、扩写、翻译、结构优化' },
  { id: PromptCategory.CODING, label: '代码工程 (Coding)', icon: Code, description: '技术栈规范、架构设计、代码生成' },
  { id: PromptCategory.PHOTOGRAPHY, label: '摄影写实 (Photo)', icon: Camera, description: '相机参数、胶片质感、布光方案' },
];

const PROVIDERS = [
  { id: ModelProvider.GOOGLE, label: 'Google Gemini', icon: Sparkles },
  { id: ModelProvider.OPENAI, label: 'OpenAI (ChatGPT)', icon: Zap },
  { id: ModelProvider.DEEPSEEK, label: 'DeepSeek', icon: Brain },
  { id: ModelProvider.GROK, label: 'xAI (Grok)', icon: Cpu },
  { id: ModelProvider.MOONSHOT, label: 'Moonshot (Kimi)', icon: Rocket },
  { id: ModelProvider.VOLCENGINE, label: '火山引擎 (豆包)', icon: Server },
];

// Define available models for each provider
const MODELS_BY_PROVIDER: Record<string, { id: string; label: string }[]> = {
  [ModelProvider.GOOGLE]: [
    { id: 'gemini-3-pro-preview', label: 'Gemini 3 Pro Preview' },
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
    { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' }
  ],
  [ModelProvider.OPENAI]: [
    { id: 'gpt-4o', label: 'GPT-4o' },
    { id: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
    { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' }
  ],
  [ModelProvider.DEEPSEEK]: [
    { id: 'deepseek-chat', label: 'DeepSeek V3 (Chat)' },
    { id: 'deepseek-reasoner', label: 'DeepSeek R1 (Reasoning)' }
  ],
  [ModelProvider.GROK]: [
    { id: 'grok-2-latest', label: 'Grok 2 (Latest)' },
    { id: 'grok-2', label: 'Grok 2 (Stable)' },
    { id: 'grok-beta', label: 'Grok Beta' }
  ],
  [ModelProvider.MOONSHOT]: [
    { id: 'moonshot-v1-8k', label: 'Moonshot V1 (8k)' },
    { id: 'moonshot-v1-32k', label: 'Moonshot V1 (32k)' },
    { id: 'moonshot-v1-128k', label: 'Moonshot V1 (128k)' }
  ],
  [ModelProvider.VOLCENGINE]: [
    { id: 'default', label: 'Default Endpoint (See Settings)' }
  ]
};

function App() {
  const [input, setInput] = useState('');
  const [category, setCategory] = useState<PromptCategory>(PromptCategory.ANALYSIS);
  
  // Provider State
  const [provider, setProvider] = useState<ModelProvider>(ModelProvider.GOOGLE);
  const [specificModel, setSpecificModel] = useState<string>('gemini-3-pro-preview');

  const [tone, setTone] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PromptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Settings
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [apiSettings, setApiSettings] = useState<ApiSettings>({
    googleApiKey: '',
    deepSeekApiKey: '',
    deepSeekBaseUrl: 'https://api.deepseek.com',
    doubaoApiKey: '',
    doubaoEndpointId: '',
    openAiApiKey: '',
    openAiBaseUrl: 'https://api.openai.com/v1',
    grokApiKey: '',
    moonshotApiKey: ''
  });

  // Load settings on mount
  useEffect(() => {
    const stored = localStorage.getItem('promptmaster_api_settings');
    if (stored) {
      setApiSettings(JSON.parse(stored));
    }
  }, []);

  // Update specific model when provider changes
  useEffect(() => {
    const models = MODELS_BY_PROVIDER[provider];
    if (models && models.length > 0) {
      setSpecificModel(models[0].id);
    }
  }, [provider]);

  const handleGenerate = async () => {
    if (!input.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await generateOptimizedPrompt(input, category, tone, provider, specificModel, apiSettings);
      setResult(res);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate prompt');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = (newSettings: ApiSettings) => {
    setApiSettings(newSettings);
    // Modal stays open as requested, just update state
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 selection:bg-indigo-500/30 font-sans">
      <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none z-0"></div>
      
      {/* Background Orbs */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header onSettingsClick={() => setIsSettingsOpen(true)} />

        <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col lg:flex-row gap-8">
          
          {/* LEFT COLUMN: Input & Config */}
          <div className="w-full lg:w-[420px] shrink-0 space-y-6 animate-fade-in-left">
            
            {/* 1. AI Engine Selector */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
               
               <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 block">AI Model Engine</label>
               
               <div className="space-y-3">
                 <div className="relative">
                   <select
                      value={provider}
                      onChange={(e) => setProvider(e.target.value as ModelProvider)}
                      className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-slate-200 font-medium cursor-pointer hover:border-white/20 transition-colors"
                   >
                     {PROVIDERS.map(p => (
                       <option key={p.id} value={p.id}>{p.label}</option>
                     ))}
                   </select>
                   <div className="absolute right-4 top-3.5 pointer-events-none text-slate-500">
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                   </div>
                 </div>

                 {/* Specific Model Selector */}
                 <div className="relative">
                   <select
                      value={specificModel}
                      onChange={(e) => setSpecificModel(e.target.value)}
                      className="w-full bg-[#0b0f19] border border-white/10 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-slate-300 text-sm cursor-pointer hover:border-white/20 transition-colors"
                   >
                     {MODELS_BY_PROVIDER[provider]?.map(m => (
                       <option key={m.id} value={m.id}>{m.label}</option>
                     ))}
                   </select>
                   <div className="absolute right-4 top-3.5 pointer-events-none text-slate-500">
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                   </div>
                 </div>
               </div>
            </div>

            {/* 2. Prompt Configuration */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-xl flex flex-col h-auto">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Application Scenario</label>
              
              <div className="grid grid-cols-1 gap-2 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center gap-4 p-3 rounded-2xl transition-all duration-300 text-left border ${
                      category === cat.id
                        ? 'bg-indigo-600 border-indigo-500 shadow-lg shadow-indigo-500/20'
                        : 'bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl ${category === cat.id ? 'bg-white/20' : 'bg-[#0b0f19] text-slate-400'}`}>
                      <cat.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className={`font-semibold text-sm ${category === cat.id ? 'text-white' : 'text-slate-300'}`}>{cat.label}</div>
                      <div className={`text-[10px] mt-0.5 ${category === cat.id ? 'text-indigo-200' : 'text-slate-500'}`}>{cat.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Input & Result */}
          <div className="flex-1 flex flex-col gap-6 animate-fade-in-right">
            
            {/* Input Area */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-1 shadow-2xl relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-3xl blur opacity-0 group-hover:opacity-20 transition duration-500"></div>
              
              <div className="relative bg-[#0b0f19] rounded-[22px] p-6">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    category === PromptCategory.MUSIC_GEN 
                    ? "Describe the song: 'Upbeat 80s synthpop about driving in the neon city at night, female vocals...'"
                    : category === PromptCategory.IMAGE_GEN
                    ? "Describe the image: 'A futuristic city floating in clouds, cyberpunk style, cinematic lighting...'"
                    : "Describe your idea in simple words..."
                  }
                  className="w-full h-32 bg-transparent border-none focus:ring-0 text-lg placeholder:text-slate-600 text-slate-200 resize-none"
                />
                
                <div className="flex flex-col md:flex-row md:items-center justify-between mt-4 pt-4 border-t border-white/5 gap-4">
                  <div className="flex-1">
                     <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">Style / Tone (Optional)</label>
                     <div className="relative group/tone">
                       <input
                        type="text"
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        placeholder="e.g. Professional, Humorous, Dark, Minimalist..."
                        className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500/50 transition-colors"
                      />
                      {/* Tone Suggestions */}
                      <div className="absolute top-full left-0 mt-2 p-2 bg-slate-900 border border-white/10 rounded-xl shadow-xl opacity-0 invisible group-focus-within/tone:opacity-100 group-focus-within/tone:visible transition-all z-20 w-full">
                        <div className="flex flex-wrap gap-2">
                          {['Professional', 'Humorous', 'Cinematic', 'Minimalist', 'Epic', 'Cyberpunk', 'Emotional'].map(t => (
                            <button key={t} onClick={() => setTone(t)} className="px-2 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-slate-400 hover:text-white transition-colors">
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                     </div>
                  </div>
                  
                  <button
                    onClick={handleGenerate}
                    disabled={loading || !input.trim()}
                    className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 min-w-[140px] justify-center"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" /> Generate
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Result Area */}
            <div className="flex-1 min-h-[400px]">
              <ResultDisplay 
                result={result} 
                loading={loading} 
                error={error} 
                category={category}
                provider={provider}
                input={input}
              />
            </div>

          </div>
        </main>

        <SettingsModal 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)}
          onSave={handleSaveSettings}
        />
      </div>
    </div>
  );
}

export default App;