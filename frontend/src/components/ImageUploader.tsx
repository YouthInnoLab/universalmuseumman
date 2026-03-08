"use client";

import { useState, useRef } from "react";
import { Camera, Image as ImageIcon, Loader2 } from "lucide-react";

interface ImageUploaderProps {
  onImageAnalyzed: (result: {
    id: string;
    tags: string[];
    description: string;
  }) => void;
}

export default function ImageUploader({ onImageAnalyzed }: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", file);

    try {
        // Backend URL is assumed to be running on localhost:8000 for local dev
      const response = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to analyze image");
      }

      const data = await response.json();
      onImageAnalyzed(data);
    } catch (err: any) {
      setError(err.message || "An error occurred during upload");
    } finally {
      setIsUploading(false);
      // Reset inputs
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (cameraInputRef.current) cameraInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-6 mt-12">
      {error && <div className="text-red-400 mb-4">{error}</div>}
      
      <div className="flex gap-6 justify-center">
        {/* Camera Input (Mobile natively opens Camera) */}
        <div>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            ref={cameraInputRef}
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <button
            onClick={() => cameraInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 rounded-full bg-indigo-600 px-8 py-3 text-white font-semibold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-500/30 disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="animate-spin w-5 h-5" /> : <Camera className="w-5 h-5" />}
            Take a Picture
          </button>
        </div>

        {/* File Upload Input */}
        <div>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 rounded-full bg-zinc-800 border border-zinc-700 px-8 py-3 text-white font-semibold hover:bg-zinc-700 transition-all shadow-lg hover:shadow-zinc-800/50 disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="animate-spin w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
            Upload Image
          </button>
        </div>
      </div>
    </div>
  );
}
