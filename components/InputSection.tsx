import React, { useState, useRef } from 'react';
import { Button } from './Button';
import { MediaInput } from '../types';
import { fileToBase64 } from '../services/utils';

interface InputSectionProps {
  onSubmit: (idea: string, script: string, media: MediaInput) => void;
  isProcessing: boolean;
}

const TEMPLATES = [
  {
    title: "Noir Detective",
    idea: "A gritty 1940s detective story set in a rainy, neon-lit cyberpunk city.",
    script: "EXT. NEON STREET - NIGHT\nRAIN falls heavily. DETECTIVE Kincaid lights a cigarette, the flame illuminating his cybernetic eye.\n\nINT. OFFICE - NIGHT\nKincaid enters. A hologram of a femme fatale flickers on his desk."
  },
  {
    title: "Cosmic Voyage",
    idea: "A quiet, philosophical journey of a lone astronaut discovering an ancient alien structure.",
    script: "EXT. SPACE - SILENCE\nThe ship 'Vanguard' drifts past a purple nebula.\n\nINT. COCKPIT\nCOMMANDER ELARA watches the sensors spike. A massive geometric shape emerges from the void."
  },
  {
    title: "Fantasy Battle",
    idea: "An epic confrontation between a fire mage and an ice golem in a frozen tundra.",
    script: "EXT. FROZEN WASTELAND - DAY\nWinds howl. The FIRE MAGE stands defiant, staff glowing with heat.\n\nThe ground shakes. The ICE GOLEM rises from the glacier, roaring with the sound of cracking ice."
  }
];

export const InputSection: React.FC<InputSectionProps> = ({ onSubmit, isProcessing }) => {
  const [idea, setIdea] = useState('');
  const [script, setScript] = useState('');
  const [media, setMedia] = useState<MediaInput>({ file: null, base64: null, mimeType: null });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      try {
        const base64 = await fileToBase64(file);
        setMedia({
          file,
          base64,
          mimeType: file.type
        });
      } catch (err) {
        console.error("Error converting file", err);
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files);
    }
  };

  const handleClearMedia = () => {
    setMedia({ file: null, base64: null, mimeType: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(idea, script, media);
  };

  const applyTemplate = (t: typeof TEMPLATES[0]) => {
    setIdea(t.idea);
    setScript(t.script);
  };

  // Updated rounded-xl to rounded-md, borders
  const inputClasses = "w-full bg-[#23263a] border border-premium-border rounded-md px-4 py-3 text-premium-text placeholder-premium-muted focus:ring-2 focus:ring-premium-accent focus:border-transparent transition-all outline-none shadow-sm";
  const labelClasses = "block text-xs font-bold text-premium-muted uppercase tracking-wider mb-2 ml-1";

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-xl p-8 md:p-10 shadow-card max-w-5xl mx-auto mb-16 relative overflow-hidden group border border-premium-border/50">
      {/* Decorative gradient blob inside card */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-premium-accent/10 rounded-full blur-3xl pointer-events-none group-hover:bg-premium-accent/15 transition-all duration-700"></div>

      <div className="space-y-8 relative z-10">
        
        {/* Templates Section */}
        <div className="mb-6">
           <label className={labelClasses}>Quick Start Templates</label>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             {TEMPLATES.map((t, idx) => (
               <button
                 key={idx}
                 type="button"
                 onClick={() => applyTemplate(t)}
                 className="text-left p-5 rounded-md border border-premium-border bg-[#23263a] hover:bg-[#2b2f44] hover:border-premium-accent/50 transition-all duration-300 group/card shadow-sm"
               >
                 <h4 className="text-white font-semibold text-sm mb-1 group-hover/card:text-premium-accentLight font-public-sans">{t.title}</h4>
                 <p className="text-xs text-premium-muted line-clamp-2">{t.idea}</p>
               </button>
             ))}
           </div>
        </div>

        <div>
          <label className={labelClasses}>Your Concept</label>
          <input 
            type="text" 
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            className={`${inputClasses} text-lg`}
            placeholder="E.g., A noir detective story set on Mars..."
          />
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="flex flex-col h-full">
            <label className={labelClasses}>Script Details</label>
            <textarea 
              value={script}
              onChange={(e) => setScript(e.target.value)}
              className={`${inputClasses} flex-1 min-h-[160px] resize-none leading-relaxed`}
              placeholder="INT. SPACE STATION - NIGHT&#10;The commander looks out the viewport..."
            />
          </div>
          
          <div className="flex flex-col">
            <label className={labelClasses}>Reference Material</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`flex-1 border-2 border-dashed rounded-md min-h-[160px] flex flex-col items-center justify-center cursor-pointer transition-all duration-300 relative overflow-hidden ${
                dragActive 
                  ? 'border-premium-accent bg-premium-accent/10' 
                  : media.file 
                    ? 'border-premium-accent/50 bg-[#23263a]' 
                    : 'border-premium-border hover:border-premium-muted bg-[#23263a] hover:bg-[#2b2f44]'
              }`}
            >
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={(e) => handleFileChange(e.target.files)}
                accept="image/*,video/*"
                className="hidden" 
              />
              
              {media.file ? (
                <div className="text-center p-6 w-full relative z-10">
                  <div className="w-12 h-12 rounded-full bg-premium-accent/20 flex items-center justify-center mx-auto mb-3">
                    {media.mimeType?.startsWith('image/') ? (
                      <svg className="w-6 h-6 text-premium-accentLight" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-premium-accentLight" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    )}
                  </div>
                  <p className="text-sm font-medium text-white truncate px-4 max-w-[200px] mx-auto">{media.file.name}</p>
                  <button 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); handleClearMedia(); }}
                    className="mt-3 text-xs text-red-400 hover:text-red-300 font-semibold uppercase tracking-wide px-3 py-1 rounded-full hover:bg-red-900/20 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="text-center p-6 transition-transform duration-300 group-hover:scale-105">
                  <div className="w-12 h-12 rounded-full bg-[#2b2f44] flex items-center justify-center mx-auto mb-3 border border-[#383b4e]">
                    <svg className="w-5 h-5 text-premium-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p className="text-sm text-premium-text font-medium">Click to upload</p>
                  <p className="text-xs text-premium-muted mt-1">or drag and drop</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-premium-border">
          <Button type="submit" isLoading={isProcessing} size="lg" className="w-full md:w-auto min-w-[200px]">
            {isProcessing ? 'Forging Story...' : 'Generate Storyboard'}
          </Button>
        </div>
      </div>
    </form>
  );
};