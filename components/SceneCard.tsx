import React, { useState, useEffect } from 'react';
import { Scene, ImageSize, AspectRatio } from '../types';
import { generateSceneImage, editSceneImage } from '../services/geminiService';
import { Button } from './Button';

interface SceneCardProps {
  scene: Scene;
  imageSize: ImageSize;
}

export const SceneCard: React.FC<SceneCardProps> = ({ scene, imageSize }) => {
  const [imageData, setImageData] = useState<string | null>(scene.imageUrl || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.Ratio16_9);
  const [countdown, setCountdown] = useState(15);

  const generate = async () => {
    setLoading(true);
    setError(null);
    setCountdown(15);
    
    // Countdown timer
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    try {
      const data = await generateSceneImage(scene.visualDescription, imageSize, aspectRatio);
      setImageData(data);
    } catch (err) {
      setError("Generation failed.");
      console.error(err);
    } finally {
      clearInterval(timer);
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!imageData || !editPrompt) return;
    setEditLoading(true);
    try {
      const editedData = await editSceneImage(imageData, editPrompt);
      setImageData(editedData);
      setIsEditing(false);
      setEditPrompt('');
    } catch (err) {
      setError("Edit failed.");
      console.error(err);
    } finally {
      setEditLoading(false);
    }
  };

  const handleDownload = () => {
    if (!imageData) return;
    const link = document.createElement('a');
    link.href = imageData;
    link.download = `storyforge-scene-${scene.sceneNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (!imageData && !loading && !error) {
      generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getAspectRatioStyle = () => {
    const [w, h] = aspectRatio.split(':').map(Number);
    return { aspectRatio: `${w}/${h}` };
  };

  return (
    <div className="glass-card rounded-xl overflow-hidden flex flex-col h-full transition-all duration-300 ease-out group hover:-translate-y-1 hover:shadow-glow-hover border border-premium-border/50">
      {/* Header Bar */}
      <div className="px-5 py-3 border-b border-premium-border flex justify-between items-center bg-[#161826] transition-colors">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-premium-accent/10 text-premium-accent text-xs font-bold ring-1 ring-premium-accent/20">
            {scene.sceneNumber}
          </span>
          <span className="text-sm font-semibold text-gray-300 group-hover:text-white transition-colors font-public-sans">Scene</span>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
            className="bg-[#23263a] border border-premium-border text-[10px] text-gray-400 rounded-md px-2 py-1 focus:outline-none focus:border-premium-accent cursor-pointer hover:text-white transition-colors uppercase font-bold tracking-wider text-center"
            disabled={loading}
          >
            {Object.values(AspectRatio).map((ratio) => (
              <option key={ratio} value={ratio}>{ratio}</option>
            ))}
          </select>
          <span className={`w-2 h-2 rounded-full transition-all duration-300 ${loading ? 'bg-yellow-400 animate-pulse shadow-[0_0_8px_rgba(250,204,21,0.6)]' : 'bg-[#71DD37] shadow-[0_0_8px_rgba(113,221,55,0.4)]'}`}></span>
        </div>
      </div>

      {/* Image Container */}
      <div 
        className="relative bg-[#0b0c15] w-full overflow-hidden"
        style={getAspectRatioStyle()}
      >
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-premium-muted gap-4 bg-[#0b0c15] z-10">
             <div className="relative w-20 h-20 flex items-center justify-center">
               <svg className="animate-spin w-full h-full text-premium-accent/20 absolute" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none"></circle>
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
               </svg>
               <div className="absolute inset-0 rounded-full border border-premium-accent/10 animate-pulse"></div>
               <span className="font-mono text-2xl font-bold text-premium-accentLight tracking-tighter tabular-nums">
                 {countdown}<span className="text-xs align-top opacity-60">s</span>
               </span>
             </div>
             
            <div className="flex flex-col items-center gap-1">
              <span className="text-xs uppercase tracking-[0.2em] font-medium text-premium-accentLight animate-pulse">Forging Scene</span>
              <span className="text-[10px] text-gray-600 bg-white/5 px-2 py-0.5 rounded-full">HQ • {imageSize}</span>
            </div>
          </div>
        ) : imageData ? (
          <>
            <img 
              src={imageData} 
              alt={`Scene ${scene.sceneNumber}`} 
              className="w-full h-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-110 will-change-transform" 
            />
            {/* Glass Overlay Actions */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 backdrop-blur-[2px] p-6">
              <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 flex gap-3">
                <Button onClick={() => setIsEditing(true)} size="sm" variant="primary">Edit</Button>
                <Button onClick={generate} size="sm" variant="secondary">Regenerate</Button>
              </div>
              <Button 
                onClick={handleDownload} 
                size="sm" 
                variant="ghost" 
                className="text-white hover:bg-white/20 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-75"
              >
                <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Save Image
              </Button>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0b0c15]">
            <span className="mb-4 text-red-400 text-sm bg-red-900/10 border border-red-500/20 px-3 py-2 rounded-md">{error}</span>
            <Button onClick={generate} variant="secondary" size="sm">Try Again</Button>
          </div>
        )}
      </div>

      {/* Content Body */}
      <div className="p-5 flex flex-col flex-1 gap-4 relative overflow-hidden">
        <div className="bg-[#23263a] p-4 rounded-md border border-premium-border relative group/text hover:bg-[#2b2f44] transition-colors duration-300 z-10">
          <div className="absolute left-0 top-3 bottom-3 w-1 bg-premium-accent rounded-r-full group-hover/text:bg-premium-accentLight transition-colors"></div>
          <p className="text-[10px] text-premium-muted uppercase tracking-widest font-bold mb-2 ml-2">Visual Composition</p>
          <p className="text-sm text-gray-300 leading-relaxed ml-2 line-clamp-4 group-hover/text:line-clamp-none transition-all duration-500 font-public-sans">
            {scene.visualDescription}
          </p>
        </div>
        
        <div className="bg-[#23263a] p-4 rounded-md border border-premium-border relative hover:bg-[#2b2f44] transition-colors duration-300 z-10">
          <div className="absolute left-0 top-3 bottom-3 w-1 bg-[#8592FF] rounded-r-full"></div>
           <p className="text-[10px] text-[#8592FF] uppercase tracking-widest font-bold mb-2 ml-2">Animation Prompt</p>
          <p className="text-sm text-gray-400 ml-2 italic">
            "{scene.animationPrompt}"
          </p>
        </div>
      </div>

      {/* Edit Modal Overlay */}
      {isEditing && (
        <div className="absolute inset-0 z-20 bg-[#161826]/95 backdrop-blur-md p-6 flex flex-col items-center justify-center animate-fade-in-up">
          <h4 className="text-white font-bold mb-4 text-lg">Refine Scene</h4>
          <textarea 
            className="w-full bg-[#23263a] border border-premium-border rounded-md p-4 text-white mb-4 text-sm focus:ring-2 focus:ring-premium-accent focus:outline-none resize-none shadow-inner"
            rows={4}
            placeholder="Describe changes (e.g., 'Make it cyberpunk style', 'Add rain')..."
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
          />
          <div className="flex gap-3 w-full">
            <Button onClick={() => setIsEditing(false)} variant="ghost" className="flex-1">Cancel</Button>
            <Button onClick={handleEdit} isLoading={editLoading} variant="primary" className="flex-1">Apply</Button>
          </div>
        </div>
      )}
    </div>
  );
};