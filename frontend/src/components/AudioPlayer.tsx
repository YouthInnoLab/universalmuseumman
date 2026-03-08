"use client";

import { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, SkipBack, RotateCcw } from "lucide-react";

interface AudioPlayerProps {
  audioUrl: string;
  transcript: string;
}

export default function AudioPlayer({ audioUrl, transcript }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  // When audioUrl changes, reset and auto-play
  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.load();
        setIsPlaying(true);
        audioRef.current.play().catch(e => {
            console.log("Auto-play prevented", e);
            setIsPlaying(false);
        });
    }
  }, [audioUrl]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const percentage = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(isNaN(percentage) ? 0 : percentage);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setProgress(100);
  };

  const handleReset = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      if (!isPlaying) togglePlay();
    }
  };

  // Resolve backend URL
  const fullAudioUrl = audioUrl.startsWith('http') ? audioUrl : `http://localhost:8000${audioUrl}`;

  return (
    <div className="w-full mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <audio 
        ref={audioRef} 
        src={fullAudioUrl} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      {/* Player UI */}
      <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/20 rounded-2xl p-6 shadow-xl shadow-indigo-900/20 mb-8 backdrop-blur-md">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Volume2 className="text-indigo-400 w-5 h-5" />
            <span className="text-indigo-100 font-medium">Museum Audio Guide</span>
          </div>
          <button onClick={handleReset} className="text-zinc-400 hover:text-white p-2">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex items-center justify-center gap-6 mb-6">
          <button 
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 hover:bg-indigo-400 hover:scale-105 transition-all"
          >
            {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-400 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Transcript */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 text-left max-h-96 overflow-y-auto custom-scrollbar">
        <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4">Transcript</h4>
        <p className="text-zinc-300 leading-relaxed indent-4">
          {transcript}
        </p>
      </div>
    </div>
  );
}
