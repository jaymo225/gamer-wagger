import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Swords, ShieldCheck, Award, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GAMES_REGISTRY, TOP_PLAYERS, formatNaira } from '../../data/mockData';

export default function Dashboard() {
  const { user, linkedProfiles, openWagers } = useApp();
  const navigate = useNavigate();

  const linkedCount = Object.keys(linkedProfiles).length;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-gradient-to-r from-[#141923] via-[#192234] to-[#141923] p-6">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            1v1 Skill Escrow Arena
          </span>
          <h1 className="text-2xl font-black text-white mt-2">
            WELCOME BACK, <span className="text-cyan-400">{user.username.toUpperCase()}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Stake Naira on PUBG Mobile, Free Fire, CODM, eFootball, Ludo & Snooker with automated AI result verification.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/lobby')}
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center gap-2 transition"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>Create 1v1 Match</span>
          </button>
          <button
            onClick={() => navigate('/biddings')}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs sm:text-sm border border-slate-700 flex items-center gap-2 transition"
          >
            <Swords className="w-4 h-4 text-cyan-400" />
            <span>Open Biddings ({openWagers.length})</span>
          </button>
        </div>
      </div>

      {/* Performance + Game ID Verification Status */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-2xl border border-slate-800 bg-[#141923] p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full border-4 border-cyan-400 flex flex-col items-center justify-center bg-[#0B0E14]">
              <span className="text-lg font-black text-white">{user.rating}</span>
              <span className="text-[9px] font-bold text-cyan-400">MMR</span>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase">Competitive Standing</div>
              <div className="text-lg font-black text-purple-400">{user.tier} TIER</div>
              <div className="flex items-center gap-2 mt-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold">
                  Fair Play: {user.fairPlayScore}/100
                </span>
                <span className="text-slate-400">90% Winner Payout</span>
              </div>
            </div>
          </div>
          <Award className="w-10 h-10 text-purple-400 hidden sm:block" />
        </div>

        {/* Linked Game UIDs Health Card */}
        <div className="xl:col-span-6 rounded-2xl border border-slate-800 bg-[#141923] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                Linked Game Identities ({linkedCount}/{GAMES_REGISTRY.length})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Your platform name translates automatically to your bound IGN & UID in-match.
              </p>
            </div>
            <button
              onClick={() => navigate('/profile')}
              className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1"
            >
              <span>Manage IDs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
            {GAMES_REGISTRY.slice(0, 4).map((g) => {
              const linked = linkedProfiles[g.id];
              return (
                <div
                  key={g.id}
                  onClick={() => navigate('/profile')}
                  className="cursor-pointer p-2.5 rounded-xl bg-[#0B0E14] border border-slate-800 hover:border-cyan-500/40"
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-white">
                    <span className="truncate">{g.name}</span>
                    {linked ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate mt-1">
                    {linked ? linked.ign : 'Not Linked'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Wagers Preview + Top Leaderboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 rounded-2xl border border-slate-800 bg-[#141923] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Ready-to-Join Wagers
            </h2>
            <button
              onClick={() => navigate('/biddings')}
              className="text-xs font-bold text-cyan-400 hover:underline"
            >
              View All →
            </button>
          </div>

          {openWagers.slice(0, 3).map((w) => (
            <div
              key={w.id}
              className="flex items-center justify-between p-3.5 rounded-xl bg-[#0B0E14] border border-slate-800"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-cyan-400">{w.gameName}</span>
                  <span className="text-[11px] text-slate-400">• vs {w.creator}</span>
                </div>
                <div className="text-xs text-slate-300 mt-0.5">{w.arena}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-black text-emerald-400">
                  Win {formatNaira(w.stake * 2 * 0.9)}
                </div>
                <div className="text-[10px] text-slate-400">Stake: {formatNaira(w.stake)}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="xl:col-span-6 rounded-2xl border border-slate-800 bg-[#141923] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Top Nigerian Competitors
            </h2>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="divide-y divide-slate-800/70 text-xs">
            {TOP_PLAYERS.map((p) => (
              <div key={p.rank} className="py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="font-black text-cyan-400 w-5">#{p.rank}</span>
                  <div>
                    <div className="font-bold text-white">{p.name}</div>
                    <div className="text-[10px] text-slate-400">{p.mainGame}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-emerald-400">{p.rating} MMR</div>
                  <div className="text-[10px] text-slate-400">{p.record}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}