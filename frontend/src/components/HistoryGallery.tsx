import { Play } from 'lucide-react';

const MOCK_HISTORY = [
  { id: 1, topic: "Quantum Computing", tone: "Professional", duration: "30s", date: "2 mins ago" },
  { id: 2, topic: "Space Exploration", tone: "Excited", duration: "45s", date: "1 hour ago" },
  { id: 3, topic: "Quarterly Earnings", tone: "Formal", duration: "60s", date: "3 hours ago" },
  { id: 4, topic: "Product Launch", tone: "Casual", duration: "15s", date: "Yesterday" },
  { id: 5, topic: "Onboarding Welcome", tone: "Casual", duration: "30s", date: "Yesterday" }
];

export function HistoryGallery() {
  return (
    <div className="w-full shrink-0 h-48 border-t border-border/40 bg-card/20 p-6 flex flex-col gap-4 z-10 w-full overflow-hidden">
      <h3 className="text-sm font-semibold text-foreground/90 uppercase tracking-wider">Recent Generations</h3>
      
      <div className="flex-1 flex items-center gap-4 overflow-x-auto no-scrollbar pb-2">
        {MOCK_HISTORY.map((item) => (
          <div 
            key={item.id}
            className="group relative min-w-[240px] h-full rounded-xl bg-secondary/30 border border-white/5 overflow-hidden hover:border-primary/50 transition-colors cursor-pointer"
          >
            {/* Mock Thumbnail Background */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />
            <div className="absolute inset-0 bg-secondary/80 mix-blend-overlay group-hover:scale-110 transition-transform duration-500" />
            
            <div className="absolute inset-0 z-20 p-4 flex flex-col justify-end">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/20 px-2 py-0.5 rounded">
                  {item.tone}
                </span>
                <span className="text-xs text-white/60 font-mono">{item.duration}</span>
              </div>
              <h4 className="text-sm font-medium text-white line-clamp-1">{item.topic}</h4>
              <p className="text-[10px] text-white/40 mt-1">{item.date}</p>
            </div>

            {/* Play Button Overlay */}
            <div className="absolute inset-0 z-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground transform scale-75 group-hover:scale-100 transition-all">
                <Play className="w-4 h-4 ml-1" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
