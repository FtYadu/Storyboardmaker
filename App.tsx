import React, { useState } from 'react';
import { ApiKeySelector } from './components/ApiKeySelector';
import { InputSection } from './components/InputSection';
import { SceneCard } from './components/SceneCard';
import { ChatBot } from './components/ChatBot';
import { Button } from './components/Button';
import { StoryboardPlan, MediaInput, ImageSize } from './types';
import { generateStoryboardPlan, generateSuggestions } from './services/geminiService';
import { exportToPDF, exportToZIP } from './services/exportService';

const App: React.FC = () => {
  const [hasAccess, setHasAccess] = useState(false);
  const [storyboard, setStoryboard] = useState<StoryboardPlan | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageSize, setImageSize] = useState<ImageSize>(ImageSize.Size1K);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleGenerate = async (idea: string, script: string, media: MediaInput) => {
    if (!idea && !script && !media.base64) {
      alert("Please provide at least an idea, script, or media file.");
      return;
    }

    setIsProcessing(true);
    setStoryboard(null);
    setSuggestions([]);

    try {
      const plan = await generateStoryboardPlan(
        idea, 
        script, 
        media.base64, 
        media.mimeType
      );
      setStoryboard(plan);
      
      // Trigger suggestion generation in background
      setIsGeneratingSuggestions(true);
      generateSuggestions(plan)
        .then(setSuggestions)
        .catch(console.error)
        .finally(() => setIsGeneratingSuggestions(false));

    } catch (error) {
      console.error("Failed to generate plan", error);
      alert("Failed to generate storyboard plan. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportPDF = async () => {
    if (!storyboard) return;
    setIsExporting(true);
    try {
      await exportToPDF(storyboard);
    } catch (err) {
      console.error(err);
      alert("Failed to export PDF");
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportZIP = async () => {
    if (!storyboard) return;
    setIsExporting(true);
    try {
      await exportToZIP(storyboard);
    } catch (err) {
      console.error(err);
      alert("Failed to export ZIP");
    } finally {
      setIsExporting(false);
    }
  };

  if (!hasAccess) {
    return <ApiKeySelector onKeySelected={() => setHasAccess(true)} />;
  }

  return (
    <div className="min-h-screen bg-premium-bg text-premium-text flex flex-col relative overflow-x-hidden selection:bg-premium-accent selection:text-white font-sans">
      {/* Ambient Background Glows */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-premium-accent/10 rounded-full blur-[150px] pointer-events-none mix-blend-screen animate-pulse-slow"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none mix-blend-screen animate-pulse-slow"></div>

      {/* Header */}
      <header className="glass sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-default">
            <div className="w-10 h-10 bg-premium-accent rounded-md flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform duration-300">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <span className="font-bold text-2xl tracking-tight text-white group-hover:text-premium-accentLight transition-colors">StoryForge</span>
          </div>
          
          <div className="flex items-center gap-6">
             {/* Settings for Image Size */}
            <div className="hidden md:flex items-center bg-[#161826] rounded-md p-1 border border-premium-border shadow-inner">
              {Object.values(ImageSize).map((size) => (
                <button
                  key={size}
                  onClick={() => setImageSize(size)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-sm transition-all duration-300 uppercase tracking-wide ${
                    imageSize === size 
                      ? 'bg-[#383b4e] text-white shadow-sm' 
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-16 w-full relative z-10">
        <div className="text-center mb-16 animate-fade-in-up">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight font-public-sans">
            Design <span className="text-premium-accent">Narratives</span><br/>
            Visualize <span className="text-[#8592FF]">Dreams</span>
          </h1>
          <p className="text-lg md:text-xl text-premium-muted max-w-3xl mx-auto font-normal leading-relaxed">
            Harness Gemini 2.5 Flash & 3 Pro to instantly generate cinematic storyboards and animation directives from your raw ideas.
          </p>
        </div>

        <InputSection onSubmit={handleGenerate} isProcessing={isProcessing} />

        {storyboard && (
          <div className="animate-fade-in-up">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-premium-border gap-4">
              <h2 className="text-3xl font-bold text-white flex items-center gap-3 font-public-sans">
                <div className="w-1 h-8 bg-premium-accent rounded-full"></div>
                {storyboard.title || "Generated Sequence"}
              </h2>
              
              <div className="flex items-center gap-3">
                <Button onClick={handleExportPDF} size="sm" variant="secondary" isLoading={isExporting}>
                   <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                   </svg>
                   Export PDF
                </Button>
                <Button onClick={handleExportZIP} size="sm" variant="secondary" isLoading={isExporting}>
                   <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                   </svg>
                   Download Assets
                </Button>
                <div className="flex items-center gap-2 text-sm text-gray-400 bg-[#161826] px-4 py-2 rounded-md border border-premium-border shadow-sm">
                  <span className="w-2 h-2 bg-[#71DD37] rounded-full animate-pulse"></span>
                  {storyboard.scenes.length} Scenes
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
              {storyboard.scenes.map((scene, idx) => (
                <div key={idx} className="min-h-[520px]" style={{animationDelay: `${idx * 100}ms`}}>
                  <SceneCard scene={scene} imageSize={imageSize} />
                </div>
              ))}
            </div>

            {/* Suggestions Section */}
            {(suggestions.length > 0 || isGeneratingSuggestions) && (
              <div className="mt-8 border-t border-premium-border pt-10 pb-20 animate-fade-in-up">
                <div className="flex items-center gap-2 mb-6">
                  <span className="text-premium-accentLight text-sm font-bold uppercase tracking-wider">What's Next</span>
                  {isGeneratingSuggestions && <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {suggestions.map((suggestion, idx) => (
                    <div 
                      key={idx} 
                      className="bg-[#161826] border border-premium-border p-6 rounded-lg hover:border-premium-accent/50 transition-all duration-300 group cursor-pointer hover:-translate-y-1 shadow-card"
                      onClick={() => alert(`Feature coming soon: ${suggestion}`)}
                    >
                      <div className="w-8 h-8 rounded-md bg-premium-accent/10 flex items-center justify-center mb-4 group-hover:bg-premium-accent/20 transition-colors">
                        <svg className="w-4 h-4 text-premium-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <p className="text-gray-200 font-medium text-sm leading-relaxed">{suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <ChatBot />
    </div>
  );
};

export default App;