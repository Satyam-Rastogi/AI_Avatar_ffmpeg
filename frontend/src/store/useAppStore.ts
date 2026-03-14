import { create } from 'zustand';

export type GenerationStatus = 'idle' | 'generating' | 'done';
export type Theme = 'light' | 'dark';

export interface HistoryItem {
  id: string;
  thumbnail: string;
  concept: string;
  duration: number;
  date: string;
}

interface AppState {
  theme: Theme;
  avatarImage: string | null;
  model: string;
  voiceTone: string;
  duration: number;
  concept: string;
  status: GenerationStatus;
  progressStage: number;
  generatedVideoUrl: string | null;
  history: HistoryItem[];

  toggleTheme: () => void;
  setAvatarImage: (image: string | null) => void;
  setModel: (model: string) => void;
  setVoiceTone: (tone: string) => void;
  setDuration: (duration: number) => void;
  setConcept: (concept: string) => void;
  
  startGeneration: () => void;
  resetGeneration: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: 'dark',
  avatarImage: null,
  model: 'LivePortrait v2',
  voiceTone: 'Professional',
  duration: 15,
  concept: '',
  status: 'idle',
  progressStage: 0,
  generatedVideoUrl: null,
  history: [
    {
      id: '1',
      thumbnail: 'https://picsum.photos/seed/avatar1/400/300',
      concept: 'Welcome message for the new product launch.',
      duration: 20,
      date: '2 hours ago'
    },
    {
      id: '2',
      thumbnail: 'https://picsum.photos/seed/avatar2/400/300',
      concept: 'Explaining the benefits of AI in healthcare.',
      duration: 45,
      date: '1 day ago'
    },
    {
      id: '3',
      thumbnail: 'https://picsum.photos/seed/avatar3/400/300',
      concept: 'Casual greeting for social media followers.',
      duration: 15,
      date: '2 days ago'
    }
  ],

  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  setAvatarImage: (image) => set({ avatarImage: image }),
  setModel: (model) => set({ model }),
  setVoiceTone: (voiceTone) => set({ voiceTone }),
  setDuration: (duration) => set({ duration }),
  setConcept: (concept) => set({ concept }),

  startGeneration: () => {
    set({ status: 'generating', progressStage: 0, generatedVideoUrl: null });
    
    const stages = [
      "Drafting Script with Llama 3...",
      "Waking up Colab GPU...",
      "Synthesizing Audio...",
      "Animating Avatar (Frames X/Y)..."
    ];

    let currentStage = 0;
    const interval = setInterval(() => {
      currentStage++;
      if (currentStage < stages.length) {
        set({ progressStage: currentStage });
      } else {
        clearInterval(interval);
        const newHistoryItem: HistoryItem = {
          id: Date.now().toString(),
          thumbnail: get().avatarImage || 'https://picsum.photos/seed/newavatar/400/300',
          concept: get().concept || 'Generated Video',
          duration: get().duration,
          date: 'Just now'
        };
        set((state) => ({ 
          status: 'done', 
          generatedVideoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
          history: [newHistoryItem, ...state.history]
        }));
      }
    }, 2000);
  },

  resetGeneration: () => set({ status: 'idle', progressStage: 0, generatedVideoUrl: null })
}));
