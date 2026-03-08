"use client";

import { useState, useEffect } from "react";
import { Clock, History, X, ChevronRight } from "lucide-react";

interface HistoryItem {
  item_id: string;
  filename: string;
  description: string;
  tags: string[];
  summary: string | null;
  details: string | null;
  intensive: string | null;
  audio_url: string | null;
  created_at: string;
}

interface HistoryViewProps {
  onSelectHistoryItem: (item: HistoryItem) => void;
}

export default function HistoryView({ onSelectHistoryItem }: HistoryViewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetch("http://localhost:8000/history")
        .then(res => res.json())
        .then(data => setHistory(data))
        .catch(err => console.error("Failed to fetch history", err))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed top-6 right-6 flex items-center gap-2 bg-zinc-900 border border-zinc-800 text-zinc-300 px-4 py-2 rounded-full hover:bg-zinc-800 hover:text-white transition-all shadow-md"
      >
        <History className="w-4 h-4" />
        <span className="text-sm font-medium">History</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-500">
        <div className="px-6 py-5 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <Clock className="text-indigo-400 w-5 h-5" />
            <h2 className="text-xl font-bold text-zinc-100">Past Scans</h2>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {isLoading ? (
            <div className="text-center py-12 text-zinc-500">Loading history...</div>
          ) : history.length === 0 ? (
            <div className="text-center py-12 text-zinc-500">
              No previous scans found.
            </div>
          ) : (
            <div className="space-y-3">
              {history.map(item => (
                <div 
                  key={item.item_id} 
                  onClick={() => {
                    onSelectHistoryItem(item);
                    setIsOpen(false);
                  }}
                  className="p-4 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-indigo-500/50 hover:bg-zinc-900 cursor-pointer transition-all group flex items-center justify-between"
                >
                  <div className="pr-4">
                    <div className="flex items-center gap-2 mb-2">
                        {item.tags?.slice(0, 3).map(tag => (
                            <span key={tag} className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300">
                                {tag}
                            </span>
                        ))}
                    </div>
                    <p className="text-zinc-300 text-sm line-clamp-2">"{item.description}"</p>
                    <p className="text-zinc-600 text-xs mt-2">
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <ChevronRight className="text-zinc-600 group-hover:text-indigo-400 w-5 h-5 flex-shrink-0 transition-colors" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
