
import React, { useState } from 'react';
import { Copy, Check, AlertCircle, Info, Lightbulb, Sparkles, Terminal, Hourglass, ExternalLink, Music, Download } from 'lucide-react';
import { PromptResult, PromptCategory, ModelProvider } from '../types';

interface ResultDisplayProps {
  result: PromptResult | null;
  loading: boolean;
  error: string | null;
  category: PromptCategory;
  provider: ModelProvider;
  input: string; // Needed for copying on failover
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, loading, error, category, provider, input }) => {
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedNeg, setCopiedNeg] = useState(false);
  const [copiedLyrics, setCopiedLyrics] = useState(false);
  const [copiedFailover, setCopiedFailover] = useState(false);

  const copyToClipboard = (text: string, type: 'main' | 'neg' | 'lyrics') => {
    navigator.clipboard.writeText(text);
    if (type === 'neg') {
      setCopiedNeg(true);
      setTimeout(() => setCopiedNeg(false), 2000);
    } else if (type === 'lyrics') {
      setCopiedLyrics(true);
      setTimeout(() => setCopiedLyrics(false), 2000);
    } else {
      setCopiedMain(true);
      setTimeout(() => setCopiedMain(false), 2000);
    }
  };

  const handleFailoverClick = () => {
    // Copy the original input to clipboard
    navigator.clipboard.writeText(input);
    setCopiedFailover(true);
    setTimeout(() => setCopiedFailover(false), 2000);

    // Open the official website based on provider
    let url = '';
    switch (provider) {
      case ModelProvider.GOOGLE:
        url = 'https://aistudio.google.com/';
        break;
      case ModelProvider.DEEPSEEK:
        url = 'https://chat.deepseek.com/';
        break;
      case ModelProvider.VOLCENGINE:
        url = 'https://www.doubao.com/';
        break;
      case ModelProvider.OPENAI:
        url = 'https://chatgpt.com/';
        break;
      case ModelProvider.GROK:
        url = 'https://x.com/i/grok';
        break;
      case ModelProvider.MOONSHOT:
        url = 'https://kimi.moonshot.cn/';
        break;
      default:
        url = 'https://google.com';
    }
    window.open(url, '_blank');
  };

  const isQuotaError = error && (error.includes('429') || error.includes('quota') || error.includes('RESOURCE_EXHAUSTED'));
  const isKeyError = error && (error.includes('Key missing') || error.includes('not valid'));

  if (loading) {
    return (
      <div className="w-full h-full min-h-[500px] rounded-3xl border border-white/5 bg-slate-900/40 backdrop-blur-xl flex flex-col items-center justify-center p-8 relative overflow-hidden">
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-transparent to-purple-500/5 animate-pulse"></div>
        
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 border-t-2 border-l-2 border-indigo-500 rounded-full animate-spin"></div>
            <div className="absolute inset-2 border-r-2 border-b-2 border-purple-500 rounded-full animate-spin-reverse"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <h3 className="text-xl font-medium text-white tracking-wide">AI 引擎正在思考</h3>
          <div className="flex flex-col gap-2 mt-4 text-center">
             <span className="text-sm text-slate-400 animate-fade-in-up" style={{animationDelay: '0s'}}>解析意图...</span>
             <span className="text-sm text-slate-500 animate-fade-in-up" style={{animationDelay: '1s'}}>构建思维链...</span>
             <span className="text-sm text-slate-600 animate-fade-in-up" style={{animationDelay: '2s'}}>优化输出格式...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className={`w-full p-8 rounded-2xl border backdrop-blur flex flex-col items-center text-center gap-4 ${isQuotaError ? 'border-amber-500/20 bg-amber-950/20 text-amber-200' : 'border-red-500/20 bg-red-950/20 text-red-200'}`}>
          <div className={`p-4 rounded-full mb-2 ${isQuotaError ? 'bg-amber-500/10' : 'bg-red-500/10'}`}>
            {isQuotaError ? <Hourglass className="w-8 h-8 animate-pulse" /> : <AlertCircle className="w-8 h-8" />}
          </div>
          <h3 className="font-semibold text-xl">{isQuotaError ? 'API 配额已耗尽' : isKeyError ? 'API 配置缺失' : '生成中断'}</h3>
          <p className="text-sm opacity-90 leading-relaxed max-w-md">
            {isQuotaError 
              ? "您使用的模型服务当前请求量过大。请稍作休息或切换其他 AI 引擎。" 
              : `错误信息: ${error}`
            }
          </p>
          
          {isKeyError && (
             <button className="mt-2 px-6 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 rounded-xl text-sm transition-colors">
               请点击右上角设置图标配置 Key
             </button>
          )}
        </div>

        {/* Failover Action */}
        <div className="bg-slate-900/60 rounded-2xl border border-white/10 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <h4 className="text-slate-200 font-medium mb-1">转至官方网页版继续</h4>
            <p className="text-xs text-slate-500">我们将自动复制您的原始输入，并打开 {provider} 官网。</p>
          </div>
          <button
            onClick={handleFailoverClick}
            className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white text-sm font-medium transition-all group whitespace-nowrap"
          >
            {copiedFailover ? <Check className="w-4 h-4 text-green-400" /> : <ExternalLink className="w-4 h-4" />}
            {copiedFailover ? '已复制并跳转' : '复制并打开官网'}
          </button>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="w-full h-full min-h-[500px] rounded-3xl border border-white/5 bg-slate-900/40 backdrop-blur-md flex flex-col items-center justify-center text-center p-12 relative overflow-hidden">
         <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-slate-900/0 to-transparent"></div>
        
        <div className="relative z-10 group">
          <div className="w-24 h-24 bg-gradient-to-tr from-slate-800 to-slate-900 rounded-3xl flex items-center justify-center mb-6 shadow-2xl border border-white/5 group-hover:border-indigo-500/30 group-hover:scale-105 transition-all duration-500">
            <Terminal className="w-10 h-10 text-slate-600 group-hover:text-indigo-400 transition-colors" />
          </div>
        </div>
        <h3 className="text-2xl font-semibold text-slate-200 mb-2">准备就绪</h3>
        <p className="text-slate-500 max-w-sm leading-relaxed">
          1. 选择上方的 AI 引擎 (Google/OpenAI/DeepSeek...)<br/>
          2. 选择左侧的应用场景<br/>
          3. 输入您的创意，开始构建
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Generated Image Display (For Image Edit) */}
      {result.generatedImage && (
        <div className="group relative bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/10 p-1 shadow-2xl overflow-hidden">
           <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-indigo-500/20 rounded-lg">
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </div>
              <h3 className="text-slate-200 font-medium text-sm">编辑结果 (Edited Result)</h3>
            </div>
            <a 
              href={result.generatedImage} 
              download="edited-image.png"
              className="flex items-center gap-2 px-4 py-1.5 bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20 text-xs font-medium rounded-full transition-all"
            >
              <Download className="w-3 h-3" /> 下载图片
            </a>
          </div>
          <div className="p-6 flex justify-center bg-black/30">
             <img src={result.generatedImage} alt="Edited Result" className="max-h-[500px] rounded-lg shadow-2xl" />
          </div>
        </div>
      )}

      {/* Main Prompt Card */}
      <div className="group relative bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/10 p-1 shadow-2xl">
        {/* Glass Header inside the card */}
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-500/20 rounded-lg">
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </div>
            <h3 className="text-slate-200 font-medium text-sm">优化结果</h3>
          </div>
          <button
            onClick={() => copyToClipboard(result.optimizedPrompt, 'main')}
            className={`flex items-center gap-2 px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-300 border ${
              copiedMain 
              ? 'bg-green-500/20 border-green-500/30 text-green-400' 
              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
            }`}
          >
            {copiedMain ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copiedMain ? '已复制' : '一键复制'}
          </button>
        </div>

        <div className="p-6">
          <div className="bg-[#0b0f19] rounded-xl p-5 border border-white/5 shadow-inner relative group/code">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-transparent opacity-50 rounded-t-xl"></div>
            <p className="text-slate-200 leading-relaxed font-mono text-sm whitespace-pre-wrap selection:bg-indigo-500/40">
              {result.optimizedPrompt}
            </p>
          </div>
        </div>
      </div>

      {/* Lyrics Card (Only for Music Gen) */}
      {result.lyrics && (
        <div className="group relative bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/10 p-1 shadow-2xl">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-pink-500/20 rounded-lg">
                <Music className="w-4 h-4 text-pink-400" />
              </div>
              <h3 className="text-slate-200 font-medium text-sm">生成歌词 (Lyrics)</h3>
            </div>
            <button
              onClick={() => copyToClipboard(result.lyrics!, 'lyrics')}
              className={`flex items-center gap-2 px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-300 border ${
                copiedLyrics 
                ? 'bg-green-500/20 border-green-500/30 text-green-400' 
                : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              {copiedLyrics ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copiedLyrics ? '已复制' : '复制歌词'}
            </button>
          </div>
          <div className="p-6">
             <div className="bg-[#0b0f19] rounded-xl p-5 border border-white/5 shadow-inner relative max-h-[400px] overflow-y-auto custom-scrollbar">
                <pre className="text-slate-300 leading-relaxed font-mono text-sm whitespace-pre-wrap font-serif italic opacity-90">
                  {result.lyrics}
                </pre>
             </div>
          </div>
        </div>
      )}

      {/* Negative Prompt (Only for Image/Photo) */}
      {(category === PromptCategory.IMAGE_GEN || category === PromptCategory.PHOTOGRAPHY) && result.negativePrompt && (
        <div className="bg-slate-900/40 backdrop-blur rounded-2xl border border-red-500/10 p-5 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500/30"></div>
          <div className="flex items-center justify-between mb-3 pl-2">
            <h3 className="text-red-300 font-medium text-sm flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              反向提示词 (Negative Prompt)
            </h3>
            <button
              onClick={() => copyToClipboard(result.negativePrompt!, 'neg')}
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1"
            >
              {copiedNeg ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copiedNeg ? '已复制' : '复制'}
            </button>
          </div>
          <p className="text-slate-400 text-sm font-mono bg-[#0b0f19] p-3 rounded-lg border border-white/5">
            {result.negativePrompt}
          </p>
        </div>
      )}

      {/* Analysis Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-slate-900/40 backdrop-blur rounded-2xl border border-white/5 p-6 hover:border-blue-500/20 transition-colors group">
          <h4 className="text-slate-200 font-medium mb-4 flex items-center gap-2">
            <div className="p-1.5 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
              <Info className="w-4 h-4 text-blue-400" />
            </div>
            优化原理解析
          </h4>
          <p className="text-slate-400 text-sm leading-7">
            {result.explanation}
          </p>
        </div>

        <div className="bg-slate-900/40 backdrop-blur rounded-2xl border border-white/5 p-6 hover:border-amber-500/20 transition-colors group">
          <h4 className="text-slate-200 font-medium mb-4 flex items-center gap-2">
             <div className="p-1.5 bg-amber-500/20 rounded-lg group-hover:bg-amber-500/30 transition-colors">
              <Lightbulb className="w-4 h-4 text-amber-400" />
            </div>
            进一步改进建议
          </h4>
          <ul className="space-y-3">
            {result.tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-slate-400">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500/50 shrink-0"></span>
                <span className="leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
