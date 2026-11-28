import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GAMES_REGISTRY, formatNaira } from '../../data/mockData';
import LinkGameModal from '../../components/LinkGameModal';

export default function WagerBiddings() {
  const { openWagers, linkedProfiles, acceptOpenWager } = useApp();
  const navigate = useNavigate();

  const [gameFilter, setGameFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [linkModalGameId, setLinkModalGameId] = useState(null);

  const filtered = openWagers.filter((w) => {
    if (gameFilter !== 'All' && w.gameId !== gameFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        w.gameName.toLowerCase().includes(q) ||
        w.creator.toLowerCase().includes(q) ||
        w.arena.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleJoin = (wager) => {
    if (!linkedProfiles[wager.gameId]) {
      setLinkModalGameId(wager.gameId);
      return;
    }
    const match = acceptOpenWager(wager);
    if (match) {
      navigate('/match-room');
    }
  };

  return (
    <div className="space-y-6">
      {linkModalGameId && (
        <LinkGameModal gameId={linkModalGameId} onClose={() => setLinkModalGameId(null)} />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Open Wager Biddings</h1>
          <p className="text-xs text-slate-400 mt-1">
            Accept an open challenger room or overlap stake range. Winner takes 90% of the total pot.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search player or game..."
            className="w-full rounded-xl border border-slate-700 bg-[#141923] pl-9 pr-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      {/* Game Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setGameFilter('All')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
            gameFilter === 'All'
              ? 'bg-cyan-500 text-slate-950'
              : 'bg-[#141923] text-slate-400 border border-slate-800'
          }`}
        >
          All Titles ({openWagers.length})
        </button>
        {GAMES_REGISTRY.map((g) => (
          <button
            key={g.id}
            onClick={() => setGameFilter(g.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
              gameFilter === g.id
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-[#141923] text-slate-400 border border-slate-800'
            }`}
          >
            {g.name}
          </button>
        ))}
      </div>

      {/* Wager Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((w) => {
          const isLinked = Boolean(linkedProfiles[w.gameId]);
          const netPayout = Math.round(w.stake * 2 * 0.9);

          return (
            <div
              key={w.id}
              className="rounded-2xl border border-slate-800 bg-[#141923] p-5 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 transition"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-cyan-400 uppercase">
                    {w.gameName}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Fair Play {w.fairPlayScore}%
                  </span>
                </div>

                <div className="text-sm font-bold text-white mt-1">{w.arena}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Host: <strong className="text-slate-200">{w.creator}</strong> (IGN: {w.creatorIgn})
                </div>

                <div className="mt-4 rounded-xl bg-[#0B0E14] border border-slate-800 p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-400">Entry Stake</div>
                    <div className="text-lg font-black text-white">{formatNaira(w.stake)}</div>
                    <div className="text-[10px] text-slate-500">
                      Range: {formatNaira(w.minRange)} – {formatNaira(w.maxRange)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Winner Takes (90%)</div>
                    <div className="text-lg font-black text-emerald-400">
                      {formatNaira(netPayout)}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleJoin(w)}
                className={`w-full py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition ${
                  isLinked
                    ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
                }`}
              >
                {isLinked ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Lock {formatNaira(w.stake)} & Enter Room</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4" />
                    <span>Link {w.gameName} UID First</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}