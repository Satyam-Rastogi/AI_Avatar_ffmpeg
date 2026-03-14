import React from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { CenterStage } from './components/CenterStage';
import { HistoryGallery } from './components/HistoryGallery';

export default function App() {
  return (
    <div className="h-screen w-screen flex flex-col font-sans transition-colors duration-300 relative overflow-hidden bg-background">
      
      {/* Global Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-secondary/40 via-background to-background -z-20 pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay -z-20 pointer-events-none" />

      {/* Navbar fixed height */}
      <Navbar />
      
      {/* Main Content Area dynamically takes remaining height */}
      <main className="flex-1 flex overflow-hidden z-10 w-full">
        {/* Sidebar fixed width */}
        <Sidebar />
        
        {/* Center Canvas area */}
        <div className="flex-1 flex flex-col relative overflow-hidden h-full">
          <CenterStage />
          <HistoryGallery />
        </div>
      </main>

    </div>
  );
}
