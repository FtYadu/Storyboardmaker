import React, { useEffect, useState } from 'react';
import { Button } from './Button';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [loading, setLoading] = useState(true);
  const [hasKey, setHasKey] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkKey = async () => {
    try {
      setLoading(true);
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
        if (selected) {
          onKeySelected();
        }
      } else {
        setHasKey(false);
      }
    } catch (err) {
      console.error("Error checking API key", err);
      setError("Failed to verify API Key status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    setError(null);
    try {
      if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
        setHasKey(true);
        onKeySelected();
      } else {
        setError("API Key selection is not supported in this environment.");
      }
    } catch (err: any) {
        if (err.message && err.message.includes("Requested entity was not found")) {
            setHasKey(false);
            setError("Project not found. Please try selecting again.");
        } else {
             console.error(err);
             setHasKey(true);
             onKeySelected();
        }
    }
  };

  if (loading) return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505] text-white">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-t-2 border-premium-accent rounded-full animate-spin"></div>
            <div className="animate-pulse text-sm text-premium-muted uppercase tracking-widest">Initializing Secure Environment</div>
          </div>
      </div>
  );

  if (hasKey) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#050505] p-6 text-center relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
          <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-premium-accent/5 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-purple-900/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="glass-card max-w-md w-full p-10 rounded-3xl relative z-10 flex flex-col items-center">
        <div className="w-20 h-20 bg-[#1E2128] rounded-2xl flex items-center justify-center mb-8 shadow-inner border border-white/5">
          <svg className="w-10 h-10 text-premium-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-3">StoryForge AI</h1>
        <p className="text-premium-muted mb-8 leading-relaxed">
          Unlock the full power of Gemini 3 Pro generative capabilities. A funded Google Cloud Project is required for high-fidelity rendering.
        </p>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-xl mb-6 text-sm w-full">
            {error}
          </div>
        )}

        <Button onClick={handleSelectKey} className="w-full justify-center" size="lg">
          Connect Cloud Project
        </Button>

        <p className="mt-8 text-xs text-premium-muted">
          Need help? <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-premium-accentLight hover:text-white transition-colors underline">View billing documentation</a>
        </p>
      </div>
    </div>
  );
};