"use client";

import { useState } from "react";
import { Loader2, Play } from "lucide-react";

interface DepthSelectorProps {
  itemId: string;
  onAudioGenerated: (audioUrl: string, text: string) => void;
}

export default function DepthSelector({ itemId, onAudioGenerated }: DepthSelectorProps) {
  const [selectedDepth, setSelectedDepth] = useState<string>("Summary");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:8000/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          item_id: itemId,
          depth: selectedDepth,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate audio explanation.");
      }

      const data = await response.json();
      onAudioGenerated(data.audio_url, data.text);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col items-center mt-8 p-6 bg-zinc-900 border border-zinc-800 rounded-2xl w-full">
      <h3 className="text-xl font-semibold mb-6 text-zinc-100">Choose Explanation Depth</h3>
      
      <div className="flex bg-zinc-950 p-1 rounded-full mb-8 border border-zinc-800 w-full max-w-md">
        {["Summary", "Details", "Intensive"].map((depth) => (
          <button
            key={depth}
            onClick={() => setSelectedDepth(depth)}
            disabled={isGenerating}
            className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-all ${
              selectedDepth === depth
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
            }`}
          >
            {depth}
          </button>
        ))}
      </div>

      {error && <div className="text-red-400 mb-4">{error}</div>}

      <button
        onClick={handleGenerate}
        disabled={isGenerating}
        className="flex items-center gap-2 rounded-full bg-indigo-600 px-8 py-3 text-white font-semibold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-500/30 disabled:opacity-50"
      >
        {isGenerating ? <Loader2 className="animate-spin w-5 h-5" /> : <Play className="w-5 h-5" />}
        {isGenerating ? "Generating Audio..." : "Play Explanation"}
      </button>
    </div>
  );
}
