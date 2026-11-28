import React, { useEffect, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle2,
  RotateCcw,
  LogOut,
  Image as ImageIcon,
  RefreshCw,
  Clock,
  CheckSquare,
  UserPlus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

function formatCountdown(seconds) {
  if (!seconds || seconds <= 0) return 'Window Closed (Safe to Settle)';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs < 10 ? '0' : ''}${secs}s left for opponent dispute`;
}

function ProofMedia({ url, label }) {
  if (!url) {
    return (
      <div className="rounded-xl border border-dashed border-slate-700 bg-[#0B0E14] p-6 text-center text-xs text-slate-500">
        <div className="font-bold text-slate-400 mb-1">{label}</div>
        No file uploaded by this player
      </div>
    );
  }
  const fullUrl = `${API_URL}${url}`;
  const lower = url.toLowerCase();
  const isVideo =
    lower.endsWith('.mp4') || lower.endsWith('.mov') || lower.endsWith('.webm');

  return (
    <div className="rounded-xl border border-slate-700 bg-[#0B0E14] p-3 space-y-2">
      <div className="text-[11px] font-bold text-cyan-400 flex items-center gap-1.5">
        <ImageIcon className="w-3.5 h-3.5" />
        <span>{label}</span>
      </div>
      {isVideo ? (
        <video src={fullUrl} controls className="max-h-72 w-full rounded-lg bg-black" />
      ) : (
        <a href={fullUrl} target="_blank" rel="noreferrer">
          <img
            src={fullUrl}
            alt={label}
            className="max-h-72 w-full rounded-lg object-contain hover:opacity-90"
          />
        </a>
      )}
    </div>
  );
}

export default function AdminConsole() {
  const { user, logoutUser, adminReviewQueue, fetchAdminQueue, approveAndSettleMatch, showToast } = useApp();
  const navigate = useNavigate();

  const [staffList, setStaffList] = useState([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('gw_token') || ''}`,
  });

  const loadStaff = async () => {
    try {
      const res = await fetch(`${API_URL}/api/admin/staff`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setStaffList(data.staff || []);
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (user && ['ADMIN', 'REFEREE'].includes(user.role)) {
      fetchAdminQueue();
      loadStaff();
      const interval = setInterval(fetchAdminQueue, 15000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    const res = await fetch(`${API_URL}/api/admin/staff`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email: newAdminEmail.trim() }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(data.message);
      setNewAdminEmail('');
      loadStaff();
    } else {
      showToast(data.error || 'Could not add admin', 'error');
    }
  };

  const handleRemoveAdmin = async (email) => {
    const res = await fetch(`${API_URL}/api/admin/staff/${encodeURIComponent(email)}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(data.message, 'info');
      loadStaff();
    } else {
      showToast(data.error || 'Cannot remove admin', 'error');
    }
  };

  if (!user) return <Navigate to="/admin-login" replace />;

  if (!['ADMIN', 'REFEREE'].includes(user.role)) {
    return (
      <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-[#141923] p-6 space-y-4 text-center">
          <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto" />
          <h1 className="text-lg font-black text-white">Staff Access Only</h1>
          <p className="text-xs text-slate-400">
            Account <strong>{user.email}</strong> does not have Staff permissions. Only authorized Admin accounts can view this console.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs"
          >
            Return to Player Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-[#141923] p-5">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-7 h-7 text-amber-400" />
            <div>
              <h1 className="text-lg font-black text-white">
                GamerWager Admin Verification & Payout Console
              </h1>
              <p className="text-xs text-slate-400">
                Staff: <strong>{user.username}</strong> ({user.email}) • Verify screenshot proof before releasing escrow.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchAdminQueue}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Queue</span>
            </button>
            <button
              onClick={() => {
                logoutUser();
                navigate('/admin-login');
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-bold text-rose-300 inline-flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Payout & Dispute Verification Queue */}
        <div className="rounded-2xl border border-slate-800 bg-[#141923] p-6 space-y-5">
          <h2 className="text-sm font-extrabold uppercase text-white">
            Matches Awaiting Verification ({adminReviewQueue.length})
          </h2>

          {adminReviewQueue.length === 0 ? (
            <p className="text-xs text-slate-400">No matches awaiting verification right now.</p>
          ) : (
            <div className="space-y-6">
              {adminReviewQueue.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-slate-800 bg-[#0B0E14] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-amber-400">
                          {m.matchCode} • {m.gameName} ({m.status})
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-[11px] font-bold text-cyan-300 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatCountdown(m.disputeSecondsLeft)}
                        </span>
                        {m.requiresVideo && (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-[11px] font-bold text-rose-300">
                            High Stakes (₦10k+): Video Proof Required
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold text-white mt-1.5">
                        P1: {m.player1.username} (IGN: {m.player1.ign} | UID: {m.player1.uid}) vs
                        P2: {m.player2.username} (IGN: {m.player2.ign} | UID: {m.player2.uid})
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-black text-emerald-400">
                        Winner Payout: {formatNaira(m.winnerPayout)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Total Pot: {formatNaira(m.totalPot)}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
                    {m.aiCheckLog}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ProofMedia
                      url={m.player1ProofUrl}
                      label={`Player 1 Evidence (${m.player1.username})`}
                    />
                    <ProofMedia
                      url={m.player2ProofUrl}
                      label={`Player 2 Evidence (${m.player2.username})`}
                    />
                  </div>

                  <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3 text-[11px] text-slate-300 space-y-1">
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Pre-Payout Verification Checklist:</span>
                    </div>
                    <div>1. Both bound IGNs/UIDs match the scoreboard (reject cropped images).</div>
                    <div>2. Match timestamp matches today&apos;s session (no recycled screenshots).</div>
                    <div>3. If stakes are ₦10,000+, verify the 5–10s video scrolling to profile UID.</div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      onClick={() => approveAndSettleMatch(m.id, 'PAY_PLAYER_1')}
                      className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify & Send {formatNaira(m.winnerPayout)} to {m.player1.username}</span>
                    </button>
                    {m.player2.id && (
                      <button
                        onClick={() => approveAndSettleMatch(m.id, 'PAY_PLAYER_2')}
                        className="px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Verify & Send {formatNaira(m.winnerPayout)} to {m.player2.username}</span>
                      </button>
                    )}
                    <button
                      onClick={() => approveAndSettleMatch(m.id, 'REFUND_BOTH')}
                      className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reject / Expired & Refund Both</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add / Remove Other Admins Without Restarting Server */}
        <div className="rounded-2xl border border-slate-800 bg-[#141923] p-6 space-y-4">
          <div>
            <h2 className="text-sm font-extrabold uppercase text-white">
              Manage Admin & Staff Access
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Add your partner or trusted referees by email. They will receive an email notification and unlock <code className="text-cyan-400">/admin-ops</code> immediately upon signing in at <code className="text-amber-300">/admin-login</code>.
            </p>
          </div>

          <form onSubmit={handleAddAdmin} className="flex flex-wrap gap-2">
            <input
              type="email"
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              placeholder="partner@gmail.com"
              className="flex-1 min-w-[240px] px-3.5 py-2.5 rounded-xl bg-[#0B0E14] border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>Grant Admin Access</span>
            </button>
          </form>

          <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#0B0E14]">
            {staffList.map((s) => (
              <div key={s.email} className="flex items-center justify-between p-3.5 text-xs">
                <div>
                  <div className="font-bold text-white">
                    {s.email}{' '}
                    {s.isRoot && (
                      <span className="ml-1.5 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                        ROOT ADMIN
                      </span>
                    )}
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    Account: {s.username} • Added by: {s.addedBy}
                  </div>
                </div>
                {!s.isRoot && (
                  <button
                    onClick={() => handleRemoveAdmin(s.email)}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-bold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Revoke</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}