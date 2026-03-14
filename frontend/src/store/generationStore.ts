import { create } from 'zustand';

// Backend API URL - can be overridden via window.ENV_BACKEND_URL
const BACKEND_URL = (typeof window !== 'undefined' && (window as any).ENV_BACKEND_URL) 
  || 'http://localhost:8000';

export type GenerationStep = 'idle' | 'synthesizing' | 'animating' | 'completed' | 'error';
export type ModelType = 'liveportrait-v2' | 'fast-sync';
export type ToneType = 'Professional' | 'Casual' | 'Excited' | 'Formal';
export type VoiceGender = 'female' | 'male';

export interface GenerationConfig {
  topic: string;
  model: ModelType;
  tone: ToneType;
  duration: number;
  voiceGender: VoiceGender;
  image: File | null;
  imagePreviewUrl: string | null;
}

export interface GenerationResult {
  videoUrl: string | null;
  script: string | null;
}

interface GenerationState {
  step: GenerationStep;
  progress: number;
  config: GenerationConfig;
  result: GenerationResult;
  jobId: string | null;
  errorMessage: string | null;
  pollIntervalId: number | null;

  setConfig: (config: Partial<GenerationConfig>) => void;
  setStep: (step: GenerationStep, progress?: number) => void;
  setResult: (result: Partial<GenerationResult>) => void;
  setJobId: (jobId: string | null) => void;
  setError: (message: string) => void;
  reset: () => void;
  generateAvatar: () => Promise<void>;
  pollStatus: (jobId: string) => Promise<void>;
}

const initialConfig: GenerationConfig = {
  topic: '',
  model: 'liveportrait-v2',
  tone: 'Professional',
  duration: 30,
  voiceGender: 'female',
  image: null,
  imagePreviewUrl: null,
};

export const useGenerationStore = create<GenerationState>((set, get) => ({
  step: 'idle',
  progress: 0,
  config: initialConfig,
  result: { videoUrl: null, script: null },
  jobId: null,
  errorMessage: null,
  pollIntervalId: null,

  setConfig: (newConfig) => set((state) => ({ config: { ...state.config, ...newConfig } })),
  setStep: (step, progress) => set((state) => ({ step, progress: progress ?? state.progress })),
  setResult: (newResult) => set((state) => ({ result: { ...state.result, ...newResult } })),
  setJobId: (jobId) => set({ jobId }),
  setError: (errorMessage) => {
    const { pollIntervalId } = get();
    if (pollIntervalId) window.clearInterval(pollIntervalId);
    set({ step: 'error', errorMessage, progress: 0, pollIntervalId: null });
  },

  reset: () => {
    const { pollIntervalId } = get();
    if (pollIntervalId) window.clearInterval(pollIntervalId);
    set({
      step: 'idle',
      progress: 0,
      config: initialConfig,
      result: { videoUrl: null, script: null },
      jobId: null,
      errorMessage: null,
      pollIntervalId: null
    });
  },

  generateAvatar: async () => {
    const state = get();
    if (!state.config.topic.trim()) return;

    set({ step: 'synthesizing', progress: 10, errorMessage: null });

    try {
      const formData = new FormData();
      formData.append('script', state.config.topic);
      formData.append('voice_gender', state.config.voiceGender);
      formData.append('tone', state.config.tone);
      formData.append('duration', state.config.duration.toString());

      console.log('[Store] Sending request to backend...', BACKEND_URL);
      
      const processRes = await fetch(`${BACKEND_URL}/process-video`, {
        method: 'POST',
        body: formData
      });

      if (!processRes.ok) {
        const errorText = await processRes.text();
        throw new Error(`Backend error: ${errorText}`);
      }
      
      const { jobId } = await processRes.json();
      console.log('[Store] Got jobId:', jobId);
      set({ jobId, step: 'animating', progress: 50 });

      get().pollStatus(jobId);

    } catch (err: any) {
      console.error('[Store] Error:', err);
      get().setError(err.message || "An unknown error occurred");
    }
  },

  pollStatus: async (jobId: string) => {
    const interval = window.setInterval(async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/status/${jobId}`);
        if (!res.ok) throw new Error("Failed to fetch job status");

        const data = await res.json();
        console.log('[Store] Poll status:', data);

        if (data.status === 'error') {
          get().setError(data.error);
        } else if (data.status === 'completed') {
          window.clearInterval(get().pollIntervalId!);
          set({
            step: 'completed',
            progress: 100,
            result: { ...get().result, videoUrl: `${BACKEND_URL}${data.videoUrl}` },
            pollIntervalId: null
          });
        } else {
          set({ step: data.status as GenerationStep, progress: data.progress });
        }
      } catch (err) {
        console.warn("Polling interrupted:", err);
      }
    }, 2000);

    set({ pollIntervalId: interval });
  }
}));
