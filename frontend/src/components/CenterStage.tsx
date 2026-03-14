import { useGenerationStore } from '../store/generationStore';
import { Play, Download, Copy, AlertCircle, RefreshCw, Film } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

export function CenterStage() {
  const { step, progress, result, errorMessage, reset } = useGenerationStore();

  const handleCopyLink = () => {
    if (result.videoUrl) {
      navigator.clipboard.writeText(result.videoUrl);
    }
  };

  return (
    <section className="flex-1 flex flex-col items-center justify-center relative w-full p-8 overflow-hidden z-20">

      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <AnimatePresence mode="wait">

        {/* IDLE STATE */}
        {step === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex flex-col items-center justify-center text-center max-w-md p-10 rounded-3xl glass-card"
          >
            <div className="w-20 h-20 rounded-2xl bg-secondary flex items-center justify-center mb-6 shadow-xl border border-border">
              <Film className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-2">AI Avatar Video Generator</h2>
            <p className="text-muted-foreground">
              Enter your script concept and we'll generate a talking avatar video locally using
              Kokoro TTS and a pre-recorded video loop.
            </p>
          </motion.div>
        )}

        {/* ERROR STATE */}
        {step === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center text-center max-w-md p-10 rounded-3xl glass-card border-destructive/30"
          >
            <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mb-6">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
            <h2 className="text-xl font-bold mb-2 text-destructive">Generation Failed</h2>
            <p className="text-muted-foreground mb-6 text-sm">{errorMessage || 'An unknown error occurred.'}</p>
            <button
              onClick={reset}
              className="px-6 py-2.5 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center gap-2 font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reset & Try Again
            </button>
          </motion.div>
        )}

        {/* PROCESSING LOADER */}
        {(step === 'synthesizing' || step === 'animating') && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="w-full max-w-2xl p-10 rounded-3xl glass-card flex flex-col items-center relative overflow-hidden"
          >
            {/* Ambient loading glow inside card */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-gradient" />

            <div className="relative w-32 h-32 mb-10">
              <div className="absolute inset-0 rounded-full border-[3px] border-secondary" />

              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="64" cy="64" r="62"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="text-primary transition-all duration-500 ease-out"
                  strokeDasharray={`${progress * 3.89} 400`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-white">{progress}%</span>
              </div>
            </div>

            <h3 className="text-xl font-semibold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              {step === 'synthesizing' && "Generating audio with Kokoro TTS..."}
              {step === 'animating' && "Looping video and mixing audio..."}
            </h3>

            {/* Stage Indicators */}
            <div className="w-full grid grid-cols-2 gap-2">
              <StageIndicator active={step === 'synthesizing' || progress > 20} label="Audio" />
              <StageIndicator active={step === 'animating' || progress > 60} label="Video" />
            </div>

          </motion.div>
        )}

        {/* COMPLETED STATE / PLAYER */}
        {step === 'completed' && (
          <motion.div
            key="completed"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-4xl flex flex-col items-center gap-6"
          >
            <div className="w-full aspect-video bg-black/50 rounded-2xl overflow-hidden border border-border shadow-2xl relative group">
              {result.videoUrl ? (
                <video
                  src={result.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center flex-col gap-4 text-muted-foreground bg-secondary/20">
                  <Play className="w-12 h-12 opacity-50" />
                  <p>Video ready!</p>
                </div>
              )}
            </div>

            <div className="w-full flex items-start justify-between gap-6 p-6 glass-card rounded-2xl">
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  Generated Script
                  <span className="text-xs px-2 py-0.5 rounded bg-primary/20 text-primary">Groq</span>
                </h3>
                <p className="text-sm text-muted-foreground italic leading-relaxed h-24 overflow-y-auto no-scrollbar border-l-2 border-primary/50 pl-4">
                  "{result.script || "Generating script context..."}"
                </p>
              </div>

              <div className="flex flex-col gap-3 min-w-[200px]">
                <a
                  href={result.videoUrl || "#"}
                  download="avatar_generation.mp4"
                  className={cn(
                    "flex items-center justify-center gap-2 w-full h-10 rounded-lg font-medium transition-all shadow-lg",
                    result.videoUrl ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-primary/25" : "bg-primary/50 cursor-not-allowed text-white/50"
                  )}
                >
                  <Download className="w-4 h-4" /> Download MP4
                </a>
                <button
                  onClick={handleCopyLink}
                  disabled={!result.videoUrl}
                  className="flex items-center justify-center gap-2 w-full h-10 rounded-lg bg-secondary hover:bg-secondary/80 text-white font-medium transition-all border border-border disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Copy className="w-4 h-4" /> Copy Link
                </button>
                <button
                  onClick={reset}
                  className="flex items-center justify-center gap-2 w-full h-10 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-white transition-colors mt-2 text-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Start New
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function StageIndicator({ active, label }: { active: boolean, label: string }) {
  return (
    <div className="flex flex-col gap-2 relative">
      <div className={cn(
        "h-1.5 w-full rounded-full transition-colors duration-500",
        active ? "bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)]" : "bg-secondary"
      )} />
      <span className={cn(
        "text-[10px] uppercase font-bold tracking-wider text-center transition-colors",
        active ? "text-primary" : "text-muted-foreground/50"
      )}>{label}</span>
    </div>
  );
}
