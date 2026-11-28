import React, { useState, useEffect } from 'react';
import { Clock, ShieldCheck, Swords, XCircle } from 'lucide-react';
import { formatNaira } from '../data/mockData';

export default function StakeProposalModal({ proposal, onAccept, onReject }) {
  const [secondsLeft, setSecondsLeft] = useState(20);

  useEffect(() => {
    if (!proposal) return;
    setSecondsLeft(20);
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onReject('Stake proposal timed out (20s window expired).');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [proposal]);

  if (!proposal) return null;

  const totalPot = proposal.agreedStake * 2;
  const winnerNet = Math.round(totalPot * 0.9);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-cyan-500/50 bg-[#141923] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-cyan-400">
            <Swords className="w-5 h-5" />
            <h3 className="text-base font-black text-white">
              Match Found! Confirm Stake
            </h3>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-xs font-black text-amber-300">
            <Clock className="w-3.5 h-3.5" />
            <span>{secondsLeft}s</span>
          </div>
        </div>

        <div className="rounded-xl bg-[#0B0E14] border border-slate-800 p-4 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Game & Mode:</span>
            <span className="font-bold text-white">
              {proposal.gameName} • {proposal.arena}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Matched Opponent:</span>
            <span className="font-bold text-cyan-300">
              {proposal.opponentName} (IGN: {proposal.opponentIgn})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Fair Play Score:</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 98/100
            </span>
          </div>
        </div>

        {/* Midpoint Stake Resolution Box */}
        <div className="rounded-xl bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 border border-cyan-500/30 p-4 text-center space-y-1">
          <div className="text-[11px] text-slate-300">
            Agreed Midpoint Wager (Your Target: {formatNaira(proposal.yourTarget)})
          </div>
          <div className="text-2xl font-black text-white">
            {formatNaira(proposal.agreedStake)}
          </div>
          <div className="text-xs font-bold text-emerald-400 pt-1">
            Total Pot: {formatNaira(totalPot)} • Winner Receives: {formatNaira(winnerNet)} (90%)
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onReject('Stake proposal declined. Returned to lobby.')}
            className="flex-1 py-3 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-xs font-bold text-slate-300 flex items-center justify-center gap-1.5"
          >
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>Reject</span>
          </button>
          <button
            type="button"
            onClick={() => onAccept(proposal)}
            className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
          >
            Accept & Lock Escrow
          </button>
        </div>
      </div>
    </div>
  );
}