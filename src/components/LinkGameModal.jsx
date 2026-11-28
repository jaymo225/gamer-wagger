import React, { useState } from 'react';
import { X, ShieldCheck, Gamepad2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAMES_REGISTRY } from '../data/mockData';

export default function LinkGameModal({ gameId, onClose }) {
  const { linkedProfiles, saveGameProfile } = useApp();
  const game = GAMES_REGISTRY.find((g) => g.id === gameId) || GAMES_REGISTRY[0];
  const existing = linkedProfiles[game.id] || { ign: '', uid: '' };

  const [ign, setIgn] = useState(existing.ign);
  const [uid, setUid] = useState(existing.uid);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (saveGameProfile(game.id, ign, uid)) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#141923] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Link {game.name} Identity
              </h3>
              <p className="text-xs text-slate-400">
                Required before staking or joining {game.name} rooms
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Exact In-Game Name (IGN)
            </label>
            <input
              type="text"
              value={ign}
              onChange={(e) => setIgn(e.target.value)}
              placeholder={`Your display name inside ${game.name}`}
              className="w-full rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              {game.uidLabel}
            </label>
            <input
              type="text"
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder={game.uidPlaceholder}
              className="w-full rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-sm font-mono text-cyan-300 focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>1-to-1 Anti-Smurf Lock:</strong> Each permanent UID can only be bound to one GamerWager account. Playing with a mismatched IGN/UID results in an automatic forfeit.
            </span>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-800/70 py-2.5 text-xs font-bold text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-cyan-500 hover:bg-cyan-400 py-2.5 text-xs font-extrabold text-slate-950"
            >
              Save & Bind UID
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}