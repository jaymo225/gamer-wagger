import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, SlidersHorizontal, Swords } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GAMES_REGISTRY, formatNaira } from '../../data/mockData';
import LinkGameModal from '../../components/LinkGameModal';
import StakeProposalModal from '../../components/StakeProposalModal';

export default function GameLobby() {
  const {
    linkedProfiles,
    createCustomMatch,
    initiateStakeRangeMatch,
    stakeProposal,
    confirmStakeProposal,
    rejectStakeProposal,
    availableBalance,
  } = useApp();
  const navigate = useNavigate();

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [linkModalGameId, setLinkModalGameId] = useState(null);
  const [setupGame, setSetupGame] = useState(null);
  const [stakeAmount, setStakeAmount] = useState(5000);
  const [selectedArena, setSelectedArena] = useState('');
  const [matchModeType, setMatchModeType] = useState('instant_range');

  const filteredGames = GAMES_REGISTRY.filter(
    (g) => categoryFilter === 'All' || g.category === categoryFilter
  );

  const openSetupForGame = (game) => {
    if (!linkedProfiles[game.id]) {
      setLinkModalGameId(game.id);
      return;
    }
    setSetupGame(game);
    setSelectedArena(game.arenas[0]);
    setStakeAmount(Math.max(game.minStake, 5000));
  };

  const handleLaunchMatch = (e) => {
    e.preventDefault();
    if (!setupGame) return;

    if (matchModeType === 'instant_range') {
      const started = initiateStakeRangeMatch({
        gameId: setupGame.id,
        arena: selectedArena,
        targetStake: Number(stakeAmount),
        tolerancePct: 15,
      });
      if (started) setSetupGame(null);
    } else {
      const match = createCustomMatch({
        gameId: setupGame.id,
        arena: selectedArena,
        stake: Number(stakeAmount),
      });
      if (match) {
        setSetupGame(null);
        navigate('/match-room');
      }
    }
  };

  const handleAcceptProposal = (proposal) => {
    const match = confirmStakeProposal(proposal);
    if (match) {
      navigate('/match-room');
    }
  };

  const pot = Number(stakeAmount || 0) * 2;
  const netWin = Math.round(pot * 0.9);
  const minBound = Math.round(Number(stakeAmount || 0) * 0.85);
  const maxBound = Math.round(Number(stakeAmount || 0) * 1.15);

  return (
    <div className="space-y-6">
      {linkModalGameId && (
        <LinkGameModal gameId={linkModalGameId} onClose={() => setLinkModalGameId(null)} />
      )}

      <StakeProposalModal
        proposal={stakeProposal}
        onAccept={handleAcceptProposal}
        onReject={rejectStakeProposal}
      />

      {/* Header & Category Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Select Competitive Title</h1>
          <p className="text-xs text-slate-400 mt-1">
            All titles support automated AI screenshot verification and instant Naira escrow settlement.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#141923] p-1 rounded-xl border border-slate-800">
          {['All', 'Shooter', 'Sports', 'Board & Casual'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                categoryFilter === cat
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Match Setup Modal */}
      {setupGame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <form
            onSubmit={handleLaunchMatch}
            className="w-full max-w-lg rounded-2xl border border-cyan-500/40 bg-[#141923] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">
                {setupGame.name} — 1v1 Escrow Setup
              </h3>
              <span className="text-xs font-bold text-cyan-400">
                IGN: {linkedProfiles[setupGame.id]?.ign}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">
                Map / Ruleset
              </label>
              <select
                value={selectedArena}
                onChange={(e) => setSelectedArena(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-xs text-white"
              >
                {setupGame.arenas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">
                Matchmaking Strategy
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setMatchModeType('instant_range')}
                  className={`p-3 rounded-xl border text-left font-bold ${
                    matchModeType === 'instant_range'
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                      : 'border-slate-800 bg-[#0B0E14] text-slate-400'
                  }`}
                >
                  <div>Stake-Range Queue (±15%)</div>
                  <div className="text-[10px] font-normal opacity-80">
                    Matches {formatNaira(minBound)} – {formatNaira(maxBound)}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setMatchModeType('open_challenge')}
                  className={`p-3 rounded-xl border text-left font-bold ${
                    matchModeType === 'open_challenge'
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                      : 'border-slate-800 bg-[#0B0E14] text-slate-400'
                  }`}
                >
                  <div>Create Custom Room</div>
                  <div className="text-[10px] font-normal opacity-80">
                    Share Room Code directly
                  </div>
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-bold text-slate-400">Your Target Stake (₦)</span>
                <span className="text-slate-400">
                  Balance: {formatNaira(availableBalance)}
                </span>
              </div>
              <input
                type="number"
                min={setupGame.minStake}
                max={setupGame.maxStake}
                step={500}
                value={stakeAmount}
                onChange={(e) => setStakeAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-base font-black text-white"
              />
              <div className="flex gap-2 mt-2">
                {[2000, 5000, 10000, 25000].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setStakeAmount(chip)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-cyan-300"
                  >
                    {formatNaira(chip)}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#0B0E14] border border-slate-800 p-3.5 flex items-center justify-between text-xs">
              <div>
                <div className="text-slate-400">Total Pot: {formatNaira(pot)}</div>
                <div className="text-[11px] text-slate-500">10% Platform & Verification Fee</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-400">Winner Net Payout</div>
                <div className="text-lg font-black text-emerald-400">{formatNaira(netWin)}</div>
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setSetupGame(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-700 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs"
              >
                {matchModeType === 'instant_range'
                  ? 'Find Overlapping Opponent'
                  : 'Lock Escrow & Enter Room'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 8 Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredGames.map((game) => {
          const profile = linkedProfiles[game.id];
          return (
            <div
              key={game.id}
              className={`rounded-2xl bg-gradient-to-br ${game.accent} border border-slate-800 hover:border-cyan-500/50 p-5 flex flex-col justify-between transition`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-slate-800 text-xs font-black text-white">
                    {game.badge}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold ${game.modeColor}`}>
                    {game.mode}
                  </span>
                </div>

                <h2 className="text-xl font-black text-white mt-4">{game.name}</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Stakes: {formatNaira(game.minStake)} – {formatNaira(game.maxStake)}
                </p>

                <div className="mt-4 p-2.5 rounded-xl bg-[#0B0E14]/90 border border-slate-800 flex items-center justify-between text-xs">
                  {profile ? (
                    <>
                      <div className="flex items-center gap-2 text-emerald-400 font-bold truncate">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {profile.ign} ({profile.uid})
                        </span>
                      </div>
                      <button
                        onClick={() => setLinkModalGameId(game.id)}
                        className="text-[11px] text-slate-400 hover:text-cyan-400 ml-2"
                      >
                        Edit
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 text-amber-400 font-semibold">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>UID Not Linked</span>
                      </div>
                      <button
                        onClick={() => setLinkModalGameId(game.id)}
                        className="text-[11px] font-bold text-cyan-400 hover:underline"
                      >
                        Link ID
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => openSetupForGame(game)}
                  className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{profile ? 'Play 1v1 Now' : 'Link ID to Play'}</span>
                </button>
                <button
                  onClick={() => navigate('/biddings')}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1"
                >
                  <Swords className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Bids</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}