
import React from 'react';
import Minesweeper from './components/Minesweeper';

const App: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-[#0f172a] flex flex-col items-center justify-center relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-900/20 blur-[120px] rounded-full"></div>
      <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-purple-900/20 blur-[120px] rounded-full"></div>
      
      {/* Title */}
      <div className="z-10 mb-8 text-center">
        <h1 className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-400 via-indigo-400 to-purple-500 tracking-tightest">
          MINESWEEPER
        </h1>
        <p className="text-slate-500 font-medium tracking-widest text-xs sm:text-sm mt-2 opacity-80 uppercase">
          A Modern Take on the Classic Desktop Puzzle
        </p>
      </div>

      {/* Game Component */}
      <div className="z-10 transform scale-90 sm:scale-100 origin-center transition-all">
        <Minesweeper />
      </div>

      {/* Footer Info */}
      <footer className="mt-12 text-slate-600 text-[10px] sm:text-xs z-10 flex items-center gap-4 opacity-50 hover:opacity-100 transition-opacity">
        <span>&copy; 2024 Retro Minesweeper Pro</span>
        <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
        <span>Built with React & Tailwind</span>
      </footer>
    </div>
  );
};

export default App;
