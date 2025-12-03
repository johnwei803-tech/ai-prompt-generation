
import React, { useState, useEffect } from 'react';
import { X, Save, ExternalLink, Eye, EyeOff, Brain, MessageCircle, Sparkles, Server, Zap, Cpu, Rocket } from 'lucide-react';
import { ApiSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: ApiSettings) => void;
}

type Tab = 'google' | 'deepseek' | 'doubao' | 'openai' | 'grok' | 'moonshot';

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave }) => {
  const [activeTab, setActiveTab] = useState<Tab>('google');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  // Form State
  const [settings, setSettings] = useState<ApiSettings>({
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

  useEffect(() => {
    if (isOpen) {
      const stored = localStorage.getItem('promptmaster_api_settings');
      if (stored) {
        setSettings({
          ...settings, // ensure defaults for new fields
          ...JSON.parse(stored)
        });
      } else {
        // Fallback for migration from v1 (single key)
        const oldKey = localStorage.getItem('gemini_api_key');
        if (oldKey) {
          setSettings(prev => ({ ...prev, googleApiKey: oldKey }));
        }
      }
      setSaved(false);
    }
  }, [isOpen]);

  const handleChange = (field: keyof ApiSettings, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    localStorage.setItem('promptmaster_api_settings', JSON.stringify(settings));
    // Also update legacy key for backward compatibility if needed, or clear it
    localStorage.setItem('gemini_api_key', settings.googleApiKey); 
    
    onSave(settings);
    setSaved(true);
    
    setTimeout(() => {
      setSaved(false);
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity"
        onClick={onClose}
      ></div>

      <div className="relative w-full max-w-4xl bg-[#0f172a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-fade-in-up max-h-[90vh]">
        
        {/* Sidebar / Tabs */}
        <div className="w-full md:w-56 bg-[#050505] border-b md:border-b-0 md:border-r border-white/5 p-4 flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible">
          <div className="hidden md:block mb-4 px-2">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Providers</h2>
          </div>
          
          <button
            onClick={() => setActiveTab('google')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0 ${
              activeTab === 'google' 
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Sparkles className="w-4 h-4" /> Gemini
          </button>

          <button
            onClick={() => setActiveTab('openai')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0 ${
              activeTab === 'openai' 
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Zap className="w-4 h-4" /> OpenAI
          </button>

          <button
            onClick={() => setActiveTab('deepseek')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0 ${
              activeTab === 'deepseek' 
              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Brain className="w-4 h-4" /> DeepSeek
          </button>

          <button
            onClick={() => setActiveTab('grok')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0 ${
              activeTab === 'grok' 
              ? 'bg-slate-700/40 text-slate-200 border border-slate-600/40' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Cpu className="w-4 h-4" /> xAI (Grok)
          </button>

          <button
            onClick={() => setActiveTab('moonshot')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0 ${
              activeTab === 'moonshot' 
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Rocket className="w-4 h-4" /> Kimi (Moonshot)
          </button>

          <button
            onClick={() => setActiveTab('doubao')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0 ${
              activeTab === 'doubao' 
              ? 'bg-teal-500/20 text-teal-300 border border-teal-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Server className="w-4 h-4" /> Doubao (火山)
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 relative flex flex-col min-h-[400px]">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
            {activeTab === 'google' && (
              <div className="space-y-5 animate-fade-in">
                <div>
                  <h3 className="text-lg font-semibold text-white">Google Gemini</h3>
                  <p className="text-xs text-slate-400 mt-1">Required for Gemini 3 Pro, Image Gen, and General tasks.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">API Key</label>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={settings.googleApiKey}
                      onChange={(e) => handleChange('googleApiKey', e.target.value)}
                      placeholder="AIzaSy..."
                      className="w-full bg-[#050505] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                    <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-3 text-slate-500 hover:text-slate-300">
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-xs text-indigo-400 hover:underline flex items-center gap-1">
                    Get Gemini API Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {activeTab === 'openai' && (
              <div className="space-y-5 animate-fade-in">
                <div>
                  <h3 className="text-lg font-semibold text-white">OpenAI (ChatGPT)</h3>
                  <p className="text-xs text-slate-400 mt-1">Standard OpenAI API integration.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">API Key</label>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={settings.openAiApiKey}
                      onChange={(e) => handleChange('openAiApiKey', e.target.value)}
                      placeholder="sk-..."
                      className="w-full bg-[#050505] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    />
                    <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-3 text-slate-500 hover:text-slate-300">
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Base URL (Optional)</label>
                  <input
                    type="text"
                    value={settings.openAiBaseUrl}
                    onChange={(e) => handleChange('openAiBaseUrl', e.target.value)}
                    placeholder="https://api.openai.com/v1"
                    className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
              </div>
            )}

            {activeTab === 'deepseek' && (
              <div className="space-y-5 animate-fade-in">
                 <div>
                  <h3 className="text-lg font-semibold text-white">DeepSeek</h3>
                  <p className="text-xs text-slate-400 mt-1">Required for DeepSeek R1/V3 logic reasoning tasks.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">API Key</label>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={settings.deepSeekApiKey}
                      onChange={(e) => handleChange('deepSeekApiKey', e.target.value)}
                      placeholder="sk-..."
                      className="w-full bg-[#050505] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                    <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-3 text-slate-500 hover:text-slate-300">
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                   <a href="https://platform.deepseek.com/api_keys" target="_blank" className="text-xs text-blue-400 hover:underline flex items-center gap-1">
                    Get DeepSeek API Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Base URL (Optional)</label>
                  <input
                    type="text"
                    value={settings.deepSeekBaseUrl}
                    onChange={(e) => handleChange('deepSeekBaseUrl', e.target.value)}
                    placeholder="https://api.deepseek.com"
                    className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>
            )}

            {activeTab === 'grok' && (
              <div className="space-y-5 animate-fade-in">
                 <div>
                  <h3 className="text-lg font-semibold text-white">xAI (Grok)</h3>
                  <p className="text-xs text-slate-400 mt-1">High-performance generic models from xAI.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">API Key</label>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={settings.grokApiKey}
                      onChange={(e) => handleChange('grokApiKey', e.target.value)}
                      placeholder="xai-..."
                      className="w-full bg-[#050505] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-500/50"
                    />
                    <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-3 text-slate-500 hover:text-slate-300">
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                   <a href="https://console.x.ai/" target="_blank" className="text-xs text-slate-400 hover:underline flex items-center gap-1">
                    Get xAI API Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {activeTab === 'moonshot' && (
              <div className="space-y-5 animate-fade-in">
                 <div>
                  <h3 className="text-lg font-semibold text-white">Moonshot (Kimi)</h3>
                  <p className="text-xs text-slate-400 mt-1">Long-context Chinese models.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">API Key</label>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={settings.moonshotApiKey}
                      onChange={(e) => handleChange('moonshotApiKey', e.target.value)}
                      placeholder="sk-..."
                      className="w-full bg-[#050505] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                    <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-3 text-slate-500 hover:text-slate-300">
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                   <a href="https://platform.moonshot.cn/" target="_blank" className="text-xs text-purple-400 hover:underline flex items-center gap-1">
                    Get Moonshot API Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {activeTab === 'doubao' && (
              <div className="space-y-5 animate-fade-in">
                 <div>
                  <h3 className="text-lg font-semibold text-white">Doubao (火山引擎)</h3>
                  <p className="text-xs text-slate-400 mt-1">Required for Doubao creative writing.</p>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">API Key</label>
                  <div className="relative">
                    <input
                      type={showKey ? "text" : "password"}
                      value={settings.doubaoApiKey}
                      onChange={(e) => handleChange('doubaoApiKey', e.target.value)}
                      placeholder="sk-..."
                      className="w-full bg-[#050505] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                    />
                     <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-3 text-slate-500 hover:text-slate-300">
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                   <a href="https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey" target="_blank" className="text-xs text-teal-400 hover:underline flex items-center gap-1">
                    Get Volcengine API Key <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase">Endpoint ID (Model ID)</label>
                  <input
                    type="text"
                    value={settings.doubaoEndpointId}
                    onChange={(e) => handleChange('doubaoEndpointId', e.target.value)}
                    placeholder="ep-20240604123456-abcde"
                    className="w-full bg-[#050505] border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50 font-mono"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className={`px-8 py-2.5 rounded-xl text-white text-sm font-medium transition-all shadow-lg flex items-center gap-2 ${
                saved 
                  ? 'bg-green-500 border border-green-400' 
                  : 'bg-indigo-600 border border-indigo-500 hover:bg-indigo-500'
              }`}
            >
              {saved ? (
                <>Saved!</>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Settings
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
