import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Copy,
  Check,
  Clock,
  ShieldAlert,
  Upload,
  CheckCircle2,
  Send,
  ArrowLeft,
  Hourglass,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';

export default function ActiveMatchRoom() {
  const {
    activeMatch,
    setActiveMatch,
    publishRoomCredentials,
    markMatchInProgress,
    submitMatchProof,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  const [secondsLeft, setSecondsLeft] = useState(300);
  const [hostRoomId, setHostRoomId] = useState('');
  const [hostRoomPass, setHostRoomPass] = useState('');
  const [copiedField, setCopiedField] = useState(null);

  const [claimedOutcome, setClaimedOutcome] = useState('WON');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!activeMatch || activeMatch.status !== 'LOBBY_READY') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeMatch]);

  if (!activeMatch) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#141923] p-8 text-center space-y-4">
        <h2 className="text-lg font-extrabold text-white">No Active Match Room</h2>
        <p className="text-xs text-slate-400">
          Join an open wager or start a 1v1 match from the Game Lobby.
        </p>
        <button
          onClick={() => navigate('/lobby')}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs"
        >
          Go to Game Lobby
        </button>
      </div>
    );
  }

  const copyText = (val, label) => {
    navigator.clipboard?.writeText(val);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handlePublishRoom = (e) => {
    e.preventDefault();
    if (!hostRoomId.trim()) return;
    publishRoomCredentials(hostRoomId, hostRoomPass || 'NONE');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleProofSubmit = (e) => {
    e.preventDefault();
    if (!screenshotFile) {
      showToast('Please select your match result screenshot image first.', 'error');
      return;
    }
    submitMatchProof({
      claimedOutcome,
      screenshotFile,
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Escrow & Status Header */}
      <div className="rounded-2xl border border-slate-800 bg-[#141923] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {activeMatch.id}
            </span>
            <span className="text-xs font-bold text-slate-400">{activeMatch.arena}</span>
          </div>
          <h1 className="text-xl font-black text-white mt-1">{activeMatch.gameName} — 1v1 Room</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-[11px] text-slate-400">Escrow Pot (90% Winner)</div>
            <div className="text-lg font-black text-emerald-400">
              {formatNaira(activeMatch.winnerPayout)}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {formatNaira(activeMatch.totalPot)}
              </span>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs font-extrabold text-amber-300">
            {activeMatch.status.replaceAll('_', ' ')}
          </span>
        </div>
      </div>

      {/* Verified Identities Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-cyan-500/30 bg-[#141923] p-4">
          <div className="text-[10px] font-bold uppercase text-cyan-400">You (Verified Identity)</div>
          <div className="text-base font-black text-white mt-0.5">{activeMatch.player1.username}</div>
          <div className="mt-2 rounded-xl bg-[#0B0E14] p-3 text-xs space-y-1 border border-slate-800">
            <div>
              In-Game Name: <strong className="text-emerald-400">{activeMatch.player1.ign}</strong>
            </div>
            <div>
              Bound UID: <strong className="font-mono text-cyan-300">{activeMatch.player1.uid}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-purple-500/30 bg-[#141923] p-4">
          <div className="text-[10px] font-bold uppercase text-purple-400">
            Opponent (Only Accept This IGN/UID)
          </div>
          <div className="text-base font-black text-white mt-0.5">{activeMatch.player2.username}</div>
          <div className="mt-2 rounded-xl bg-[#0B0E14] p-3 text-xs space-y-1 border border-slate-800">
            <div>
              In-Game Name: <strong className="text-emerald-400">{activeMatch.player2.ign}</strong>
            </div>
            <div>
              Bound UID: <strong className="font-mono text-cyan-300">{activeMatch.player2.uid}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Stage 4: Room Credentials & 5-Min Countdown */}
      {activeMatch.status === 'LOBBY_READY' && (
        <div className="rounded-2xl border border-slate-800 bg-[#141923] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase text-white">
              Custom Room Credentials
            </h2>
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/30">
              <Clock className="w-4 h-4" />
              <span>
                Join Window: {mins}:{secs}
              </span>
            </div>
          </div>

          {activeMatch.youAreHost && !activeMatch.roomId ? (
            <form onSubmit={handlePublishRoom} className="space-y-3">
              <p className="text-xs text-slate-400">
                Create a private 1v1 room inside <strong>{activeMatch.gameName}</strong> and paste the Room ID & Password below for {activeMatch.player2.ign}.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={hostRoomId}
                  onChange={(e) => setHostRoomId(e.target.value)}
                  placeholder="Enter In-Game Room ID / Code"
                  className="rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-sm font-mono text-white"
                  required
                />
                <input
                  type="text"
                  value={hostRoomPass}
                  onChange={(e) => setHostRoomPass(e.target.value)}
                  placeholder="Room Password (if applicable)"
                  className="rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-sm font-mono text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Send Room Credentials & Start Timer</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#0B0E14] border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase">Room ID / Code</div>
                    <div className="text-lg font-mono font-black text-cyan-300">
                      {activeMatch.roomId}
                    </div>
                  </div>
                  <button
                    onClick={() => copyText(activeMatch.roomId, 'id')}
                    className="p-2 rounded-lg bg-slate-800 text-slate-200 hover:text-white"
                  >
                    {copiedField === 'id' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0B0E14] border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase">Password</div>
                    <div className="text-lg font-mono font-black text-white">
                      {activeMatch.roomPassword}
                    </div>
                  </div>
                  <button
                    onClick={() => copyText(activeMatch.roomPassword, 'pass')}
                    className="p-2 rounded-lg bg-slate-800 text-slate-200 hover:text-white"
                  >
                    {copiedField === 'pass' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                onClick={markMatchInProgress}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
              >
                I Have Joined the In-Game Lobby (Start Match)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 5: Post-Match Screenshot Upload (Routes to Admin Approval) */}
      {(activeMatch.status === 'IN_PROGRESS' || activeMatch.status === 'VERIFYING') && (
        <form
          onSubmit={handleProofSubmit}
          className="rounded-2xl border border-slate-800 bg-[#141923] p-6 space-y-4"
        >
          <div>
            <h2 className="text-sm font-extrabold uppercase text-white">
              Submit Post-Match Result Screenshot
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Upload your final scoreboard showing your bound IGN (<strong>{activeMatch.player1.ign}</strong>). Our AI pre-scans the image and sends it to the Admin team to verify and release your payout.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            {[
              { id: 'WON', label: 'I Won Match', activeClass: 'border-emerald-400 bg-emerald-500/15 text-emerald-300' },
              { id: 'LOST', label: 'I Lost Match', activeClass: 'border-slate-500 bg-slate-800 text-slate-200' },
              { id: 'DISPUTE', label: 'Report Dispute / No-Show', activeClass: 'border-rose-400 bg-rose-500/15 text-rose-300' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setClaimedOutcome(opt.id)}
                className={`p-3 rounded-xl border font-bold text-center transition ${
                  claimedOutcome === opt.id
                    ? opt.activeClass
                    : 'border-slate-800 bg-[#0B0E14] text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-700 hover:border-cyan-400 bg-[#0B0E14] p-5 text-center transition">
            {previewUrl ? (
              <div className="space-y-2">
                <img
                  src={previewUrl}
                  alt="Uploaded match proof"
                  className="max-h-48 mx-auto rounded-lg border border-slate-700 object-contain"
                />
                <div className="text-xs font-bold text-emerald-400">{screenshotFile?.name}</div>
                <div className="text-[11px] text-slate-400">Click to replace screenshot</div>
              </div>
            ) : (
              <>
                <Upload className="w-6 h-6 text-cyan-400 mx-auto mb-1.5" />
                <div className="text-xs font-bold text-white">
                  Click to Upload Victory / Scoreboard Screenshot (Required)
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  PNG or JPG showing final score and your IGN ({activeMatch.player1.ign})
                </div>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={activeMatch.status === 'VERIFYING' || !screenshotFile}
            className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs"
          >
            {activeMatch.status === 'VERIFYING'
              ? 'Pre-Scanning & Sending to Admin...'
              : 'Submit Screenshot for Admin Payout Approval'}
          </button>
        </form>
      )}

      {/* Pending Admin Approval / Settled / Disputed Summary */}
      {['PENDING_ADMIN_REVIEW', 'SETTLED', 'DISPUTED', 'REFUNDED'].includes(activeMatch.status) && (
        <div className="rounded-2xl border border-slate-800 bg-[#141923] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            {activeMatch.status === 'PENDING_ADMIN_REVIEW' ? (
              <Hourglass className="w-6 h-6 text-cyan-400 animate-pulse" />
            ) : activeMatch.status === 'DISPUTED' ? (
              <ShieldAlert className="w-6 h-6 text-amber-400" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            )}
            <h2 className="text-lg font-black text-white">
              {activeMatch.status === 'PENDING_ADMIN_REVIEW'
                ? 'Awaiting Admin Screenshot Verification'
                : `Match ${activeMatch.status}`}
            </h2>
          </div>

          <div className="rounded-xl bg-[#0B0E14] border border-slate-800 p-4 text-xs text-slate-300 leading-relaxed">
            {activeMatch.aiCheckLog}
          </div>

          {['SETTLED', 'REFUNDED'].includes(activeMatch.status) && (
            <button
              onClick={() => {
                setActiveMatch(null);
                navigate('/lobby');
              }}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Game Lobby</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}