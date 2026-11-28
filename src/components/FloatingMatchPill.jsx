import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Radio, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNaira } from '../data/mockData';

export default function FloatingMatchPill() {
  const { activeMatch } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  if (!activeMatch || location.pathname === '/match-room') return null;

  const isLive = ['LOBBY_READY', 'IN_PROGRESS', 'VERIFYING', 'DISPUTED'].includes(
    activeMatch.status
  );
  if (!isLive) return null;

  return (
    <div className="bg-gradient-to-r from-cyan-600/20 via-blue-900/30 to-purple-600/20 border-b border-cyan-500/40 px-4 py-2">
      <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            {activeMatch.status.replace('_', ' ')}
          </span>
          <span className="font-bold text-white">{activeMatch.gameName}</span>
          <span className="text-slate-300 hidden sm:inline">
            vs {activeMatch.player2.username} ({activeMatch.player2.ign})
          </span>
          <span className="font-bold text-emerald-400">
            Pot: {formatNaira(activeMatch.totalPot)}
          </span>
        </div>

        <button
          onClick={() => navigate('/match-room')}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold transition"
        >
          <span>Return to Match Room</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}