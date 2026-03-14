import { Film, User, Zap } from 'lucide-react';

export function Navbar() {
  return (
    <nav className="w-full h-16 shrink-0 glass z-50 flex items-center justify-between px-6 border-b border-border/40">
      <div className="flex items-center gap-2">
        <div className="bg-primary/20 p-2 rounded-lg">
          <Film className="w-5 h-5 text-primary" />
        </div>
        <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
          AvatarFlow
        </span>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
          <span className="text-xs font-semibold text-emerald-400 tracking-wider">GPU ONLINE</span>
        </div>
        
        <button className="h-9 w-9 rounded-full bg-secondary/80 border border-white/10 flex items-center justify-center hover:bg-secondary transition-colors">
          <User className="w-4 h-4 text-white/70" />
        </button>
      </div>
    </nav>
  );
}
