import React, { useCallback } from 'react';
import { useGenerationStore } from '../store/generationStore';
import { UploadCloud, Image as ImageIcon, Settings2, SlidersHorizontal, Mic, FileText, Wand2, User, Users, Film } from 'lucide-react';
import { cn } from '../lib/utils';

export function Sidebar() {
  const { config, setConfig, step, progress, generateAvatar } = useGenerationStore();

  const wordCount = Math.floor(config.duration * 2.5);
  const isGenerating = step !== 'idle' && step !== 'completed' && step !== 'error';

  return (
    <aside className="w-[420px] shrink-0 h-full border-r border-border/40 p-6 flex flex-col justify-between overflow-y-auto no-scrollbar bg-card/10 z-20">
      <div className="flex flex-col gap-8 flex-1">
      
      {/* FFmpeg Info Banner */}
      <div className="flex flex-col gap-3 p-4 rounded-xl bg-primary/5 border border-primary/20">
        <div className="flex items-center gap-2 text-primary">
          <Film className="w-4 h-4" />
          <span className="text-sm font-semibold">FFmpeg Local Mode</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Generates avatar video locally using Kokoro TTS and pre-recorded video loop.
          No image upload needed - just enter your topic!
        </p>
      </div>

      <div className="h-px w-full bg-border/40 my-2" />

      {/* Voice Gender */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold flex items-center gap-2 text-foreground/90">
          <Users className="w-4 h-4 text-primary" />
          Speaker Gender
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(['female', 'male'] as const).map((g) => (
            <button
              key={g}
              disabled={isGenerating}
              onClick={() => setConfig({ voiceGender: g })}
              className={cn(
                "h-10 rounded-lg border text-sm font-medium capitalize flex items-center justify-center gap-2 transition-all disabled:opacity-50",
                config.voiceGender === g
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-input text-muted-foreground hover:border-primary/50"
              )}
            >
              <User className="w-3.5 h-3.5" />
              {g === 'female' ? '♀ Female' : '♂ Male'}
            </button>
          ))}
        </div>
      </div>

      {/* Voice Tone */}
      <div className="flex flex-col gap-3">
        <label className="text-sm font-semibold flex items-center gap-2 text-foreground/90">
          <Mic className="w-4 h-4 text-primary" />
          Voice Persona
        </label>
        <select
          value={config.tone}
          disabled={isGenerating}
          onChange={(e) => setConfig({ tone: e.target.value as any })}
          className="w-full h-10 px-3 rounded-lg bg-input border border-border focus:ring-2 focus:ring-primary/50 outline-none transition-all text-sm disabled:opacity-50"
        >
          <option value="Professional">Professional & Clear</option>
          <option value="Casual">Casual & Friendly</option>
          <option value="Excited">Energetic & Excited</option>
          <option value="Formal">Formal & Serious</option>
        </select>
      </div>

      {/* Duration Slider */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold flex items-center gap-2 text-foreground/90">
            <SlidersHorizontal className="w-4 h-4 text-primary" />
            Duration
          </label>
          <span className="text-xs font-mono bg-secondary px-2 py-1 rounded text-primary">{config.duration}s</span>
        </div>
        <input
          type="range"
          min="10"
          max="60"
          step="5"
          value={config.duration}
          disabled={isGenerating}
          onChange={(e) => setConfig({ duration: parseInt(e.target.value) })}
          className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-secondary accent-primary disabled:opacity-50"
        />
        <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
          <FileText className="w-3 h-3" />
          Est. script length: <span className="font-semibold text-foreground/80">~{wordCount} words</span>
        </p>
      </div>

      {/* Topic Prompt */}
      <div className="flex flex-col gap-3 flex-grow">
        <label className="text-sm font-semibold flex items-center gap-2 text-foreground/90">
          <Wand2 className="w-4 h-4 text-primary" />
          Script Concept
        </label>
        <textarea
          value={config.topic}
          disabled={isGenerating}
          onChange={(e) => setConfig({ topic: e.target.value })}
          placeholder="e.g. Explain quantum computing like I'm 5 years old..."
          className="w-full h-full min-h-[140px] p-4 rounded-xl bg-input border border-border focus:ring-2 focus:ring-primary/50 outline-none transition-all resize-none text-sm placeholder:text-muted-foreground disabled:opacity-50"
        />
      </div>
      </div>

      {/* Generate Button */}
      <div className="mt-8 shrink-0">
        <button
          onClick={generateAvatar}
          disabled={isGenerating || !config.topic.trim()}
          className={cn(
            "w-full h-12 rounded-xl mt-2 font-semibold flex items-center justify-center gap-2 transition-all",
            isGenerating
              ? "bg-secondary text-muted-foreground cursor-not-allowed border border-border"
              : (!config.topic.trim())
                ? "bg-secondary/50 text-muted-foreground/50 cursor-not-allowed"
                : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(var(--primary),0.3)] hover:shadow-[0_0_30px_rgba(var(--primary),0.5)]"
          )}
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
              Processing... {progress}%
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              Generate Avatar
            </>
          )}
        </button>
      </div>

    </aside>
  );
}
