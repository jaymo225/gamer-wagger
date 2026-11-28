import React from 'react';
import { Trophy } from 'lucide-react';
import { TOP_PLAYERS } from '../../data/mockData';

export default function RankingsPage() {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#141923] p-6 space-y-4">
      <div className="flex items-center gap-2.5">
        <Trophy className="w-5 h-5 text-amber-400" />
        <h1 className="text-xl font-black text-white">Nigeria Competitive Leaderboard</h1>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 uppercase">
              <th className="py-3">Rank</th>
              <th className="py-3">Player</th>
              <th className="py-3">Primary Game</th>
              <th className="py-3">Record</th>
              <th className="py-3">Fair Play</th>
              <th className="py-3">MMR</th>
              <th className="py-3 text-right">Tier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {TOP_PLAYERS.map((p) => (
              <tr key={p.rank} className="hover:bg-slate-800/30">
                <td className="py-3.5 font-black text-cyan-400">#{p.rank}</td>
                <td className="py-3.5 font-bold text-white">{p.name}</td>
                <td className="py-3.5 text-slate-300">{p.mainGame}</td>
                <td className="py-3.5 text-slate-300">{p.record}</td>
                <td className="py-3.5 text-emerald-400 font-bold">{p.fairPlay}%</td>
                <td className="py-3.5 font-black text-white">{p.rating}</td>
                <td className="py-3.5 text-right">
                  <span className="px-2.5 py-1 rounded bg-purple-500/20 text-purple-300 font-extrabold text-[10px]">
                    {p.tier}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}