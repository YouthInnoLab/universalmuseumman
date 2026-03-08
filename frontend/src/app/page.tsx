"use client";

import { useState } from "react";
import ImageUploader from "@/components/ImageUploader";
import DepthSelector from "@/components/DepthSelector";
import AudioPlayer from "@/components/AudioPlayer";

import HistoryView from "@/components/HistoryView";

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<{
    id: string;
    tags: string[];
    description: string;
  } | null>(null);

  const [audioData, setAudioData] = useState<{
    url: string;
    text: string;
  } | null>(null);

  const handleImageAnalyzed = (result: any) => {
    setAnalysisResult(result);
    setAudioData(null); // Reset audio if new image
  };

  const handleAudioGenerated = (url: string, text: string) => {
    setAudioData({ url, text });
  };

  const handleHistorySelection = (item: any) => {
    setAnalysisResult({
        id: item.item_id,
        tags: item.tags,
        description: item.description,
    });
    
    // Auto-load audio if it exists in history
    if (item.audio_url) {
        // Find which depth this audio corresponds to by checking texts
        // Assuming latest depth matches audio, or default to summary if we don't know
        let text = item.summary || item.details || item.intensive || "Explanation";
        setAudioData({ url: item.audio_url, text });
    } else {
        setAudioData(null);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center py-24 px-6 bg-zinc-950 text-white selection:bg-indigo-500/30">
      <HistoryView onSelectHistoryItem={handleHistorySelection} />
      
      <div className="z-10 w-full max-w-3xl items-center font-sans text-center flex flex-col pt-12">
        <h1 className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600 mb-6 tracking-tight">
          Universal Museum Assistant
        </h1>
        <p className="mt-4 text-xl text-zinc-400 max-w-xl mx-auto leading-relaxed">
          Discover the hidden stories behind every artifact. Upload an image or take a photo to start exploring.
        </p>

        {!analysisResult ? (
          <ImageUploader onImageAnalyzed={handleImageAnalyzed} />
        ) : (
          <div className="mt-12 p-8 rounded-2xl bg-zinc-900/50 border border-zinc-800 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-2xl font-bold mb-4 text-zinc-100">Artifact Analyzed</h2>
            <div className="flex flex-wrap gap-2 justify-center mb-6">
              {analysisResult.tags.map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-sm font-medium">
                  #{tag}
                </span>
              ))}
            </div>
            <p className="text-zinc-300 italic mb-8">"{analysisResult.description}"</p>
            
            <div className="border-t border-zinc-800 pt-8 w-full mt-4">
              {!audioData ? (
                <DepthSelector 
                  itemId={analysisResult.id} 
                  onAudioGenerated={handleAudioGenerated} 
                />
              ) : (
                <AudioPlayer 
                  audioUrl={audioData.url} 
                  transcript={audioData.text} 
                />
              )}
              
              <button 
                onClick={() => setAnalysisResult(null)}
                className="mt-12 text-zinc-500 hover:text-zinc-300 text-sm font-medium transition-colors"
              >
                Scan Another Artifact
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
