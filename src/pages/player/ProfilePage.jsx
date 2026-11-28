import React, { useState } from 'react';
import { CheckCircle2, Plus, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GAMES_REGISTRY } from '../../data/mockData';
import LinkGameModal from '../../components/LinkGameModal';

export default function ProfilePage() {
  const { user, linkedProfiles } = useApp();
  const [editingGameId, setEditingGameId] = useState(null);

  return (
    <div className="space-y-6">
      {editingGameId && (
        <LinkGameModal gameId={editingGameId} onClose={() => setEditingGameId(null)} />
      )}

      {/* Player Account Header */}
      <div className="rounded-2xl border border-slate-800 bg-[#141923] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-xl font-black text-white">
            AW
          </div>
          <div>
            <h1 className="text-xl font-black text-white">{user.username}</h1>
            <p className="text-xs text-slate-400">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/30 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Fair Play Score: {user.fairPlayScore}/100
          </span>
        </div>
      </div>

      {/* Per-Game Linked IGN + Permanent UIDs */}
      <div className="rounded-2xl border border-slate-800 bg-[#141923] p-6 space-y-4">
        <div>
          <h2 className="text-base font-black text-white">
            Per-Game Identity & UID Bindings
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Your GamerWager username ({user.username}) can differ from your in-game accounts. Link your exact IGN and numeric UID for each title below so our AI Vision verifier and opponents can verify you automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GAMES_REGISTRY.map((game) => {
            const bound = linkedProfiles[game.id];
            return (
              <div
                key={game.id}
                className="rounded-xl border border-slate-800 bg-[#0B0E14] p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white">{game.name}</span>
                    {bound && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Bound
                      </span>
                    )}
                  </div>

                  {bound ? (
                    <div className="text-xs text-slate-300 mt-1.5 space-y-0.5">
                      <div>
                        IGN: <strong className="text-cyan-300">{bound.ign}</strong>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        UID: {bound.uid}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 mt-1">
                      No in-game profile linked yet
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setEditingGameId(game.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 transition ${
                    bound
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{bound ? 'Update' : 'Link UID'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}