import React, { createContext, useContext, useState, useEffect } from 'react';
import { GAMES_REGISTRY, formatNaira } from '../data/mockData';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('gw_token') || null);
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gw_user') || 'null');
    } catch {
      return null;
    }
  });

  const [availableBalance, setAvailableBalance] = useState(0);
  const [escrowBalance, setEscrowBalance] = useState(0);
  const [ledgerHistory, setLedgerHistory] = useState([]);
  const [linkedProfiles, setLinkedProfiles] = useState({});
  const [openWagers, setOpenWagers] = useState([]);
  const [stakeProposal, setStakeProposal] = useState(null);
  const [activeMatch, setActiveMatch] = useState(null);
  const [adminReviewQueue, setAdminReviewQueue] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3800);
  };

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const syncAllData = async (activeToken = token) => {
    if (!activeToken) return;
    const headers = { Authorization: `Bearer ${activeToken}` };

    try {
      const [walRes, profRes, openRes, actRes] = await Promise.all([
        fetch(`${API_URL}/api/wallet`, { headers }),
        fetch(`${API_URL}/api/profiles/me`, { headers }),
        fetch(`${API_URL}/api/matches/open`, { headers }),
        fetch(`${API_URL}/api/matches/active`, { headers }),
      ]);

      if (walRes.ok) {
        const w = await walRes.json();
        setAvailableBalance(w.availableNaira);
        setEscrowBalance(w.escrowNaira);
        setLedgerHistory(w.ledger || []);
      }
      if (profRes.ok) {
        const p = await profRes.json();
        setLinkedProfiles(p.profiles || {});
      }
      if (openRes.ok) {
        const o = await openRes.json();
        setOpenWagers(
          (o.wagers || []).map((w) => ({
            ...w,
            gameName: GAMES_REGISTRY.find((g) => g.id === w.gameId)?.name || w.gameId,
            createdAt: 'Live',
          }))
        );
      }
      if (actRes.ok) {
        const a = await actRes.json();
        if (a.match) {
          const gName = GAMES_REGISTRY.find((g) => g.id === a.match.gameId)?.name || a.match.gameId;
          setActiveMatch({ ...a.match, gameName: gName });
        }
      }
    } catch {
      // Backend unreachable
    }
  };

  const fetchAdminQueue = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/admin/pending-reviews`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAdminReviewQueue(
          (data.queue || []).map((m) => ({
            ...m,
            gameName: GAMES_REGISTRY.find((g) => g.id === m.gameId)?.name || m.gameId,
            winnerPayout: m.winnerPayout ?? m.winnerPayoutNaira,
            totalPot: m.totalPot ?? m.totalPotNaira,
          }))
        );
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (token) {
      syncAllData(token);
      if (user?.role === 'ADMIN' || user?.role === 'REFEREE') {
        fetchAdminQueue();
      }
    }
  }, [token]);

  const loginUser = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Login failed', 'error');
        return null;
      }
      localStorage.setItem('gw_token', data.token);
      localStorage.setItem('gw_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      showToast(`Signed in as ${data.user.username}`);
      return data.user;
    } catch {
      showToast('Cannot connect to server. Check your internet or backend status.', 'error');
      return null;
    }
  };

  const registerUser = async (username, email, password) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Registration failed', 'error');
        return null;
      }
      localStorage.setItem('gw_token', data.token);
      localStorage.setItem('gw_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      showToast(`Welcome ${data.user.username}! Link your game UIDs to start.`);
      return data.user;
    } catch {
      showToast('Cannot connect to server. Check your internet or backend status.', 'error');
      return null;
    }
  };

  const logoutUser = () => {
    localStorage.removeItem('gw_token');
    localStorage.removeItem('gw_user');
    setToken(null);
    setUser(null);
    setActiveMatch(null);
    showToast('Logged out safely.', 'info');
  };

  const saveGameProfile = async (gameId, ign, uid) => {
    try {
      const res = await fetch(`${API_URL}/api/profiles/link`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ gameId, ign, uid }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to link ID', 'error');
        return false;
      }
      setLinkedProfiles((prev) => ({
        ...prev,
        [gameId]: { ign: data.ign, uid: data.uid, verified: true },
      }));
      showToast(`Linked ${ign} (${uid})!`);
      return true;
    } catch {
      showToast('Server error linking profile.', 'error');
      return false;
    }
  };

  const depositNaira = async (amount, method) => {
    try {
      const res = await fetch(`${API_URL}/api/wallet/deposit`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ amount: Number(amount), method }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Deposit failed', 'error');
        return;
      }
      await syncAllData();
      showToast(`${formatNaira(Number(amount))} deposited!`);
    } catch {
      showToast('Server error processing deposit.', 'error');
    }
  };

  const withdrawNaira = async (amount, bankName, accountNumber) => {
    try {
      const res = await fetch(`${API_URL}/api/wallet/withdraw`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ amount: Number(amount), bankName, accountNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Withdrawal failed', 'error');
        return false;
      }
      await syncAllData();
      showToast(`${formatNaira(Number(amount))} sent to ${bankName}!`);
      return true;
    } catch {
      showToast('Server error processing withdrawal.', 'error');
      return false;
    }
  };

  const createCustomMatch = async ({ gameId, arena, stake }) => {
    try {
      const res = await fetch(`${API_URL}/api/matches/create`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ gameId, arena, stakeNaira: Number(stake) }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not create match', 'error');
        return null;
      }
      const gName = GAMES_REGISTRY.find((g) => g.id === gameId)?.name || gameId;
      const matchObj = { ...data.match, gameName: gName };
      setActiveMatch(matchObj);
      await syncAllData();
      showToast(`Wager created (${matchObj.matchCode})! Escrow locked.`);
      return matchObj;
    } catch {
      showToast('Server error creating wager.', 'error');
      return null;
    }
  };

  const acceptOpenWager = async (wager) => {
    try {
      const res = await fetch(`${API_URL}/api/matches/${wager.id}/join`, {
        method: 'POST',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not join wager', 'error');
        return null;
      }
      const gName = GAMES_REGISTRY.find((g) => g.id === wager.gameId)?.name || wager.gameId;
      const matchObj = { ...data.match, gameName: gName };
      setActiveMatch(matchObj);
      await syncAllData();
      showToast(`Joined match! Escrow locked.`);
      return matchObj;
    } catch {
      showToast('Server error joining wager.', 'error');
      return null;
    }
  };

  const initiateStakeRangeMatch = ({ gameId, arena, targetStake }) => {
    return createCustomMatch({ gameId, arena, stake: targetStake });
  };

  const publishRoomCredentials = async (roomId, roomPassword) => {
    if (!activeMatch) return;
    const res = await fetch(`${API_URL}/api/matches/${activeMatch.id}/room`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ roomId, roomPassword }),
    });
    if (res.ok) {
      const data = await res.json();
      setActiveMatch((prev) => ({ ...prev, ...data.match }));
      showToast('Room credentials published! Match is LIVE.');
    }
  };

  const markMatchInProgress = async () => {
    if (!activeMatch) return;
    const res = await fetch(`${API_URL}/api/matches/${activeMatch.id}/start`, {
      method: 'POST',
      headers: authHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      setActiveMatch((prev) => ({ ...prev, ...data.match }));
      showToast('Match marked IN PROGRESS.');
    }
  };

  const submitMatchProof = async ({ claimedOutcome, screenshotFile }) => {
    if (!activeMatch || !screenshotFile) return;
    setActiveMatch((prev) => ({ ...prev, status: 'VERIFYING' }));

    const formData = new FormData();
    formData.append('screenshot', screenshotFile);
    formData.append('claimedOutcome', claimedOutcome);

    try {
      const res = await fetch(`${API_URL}/api/matches/${activeMatch.id}/submit-proof`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Upload failed', 'error');
        return;
      }
      setActiveMatch((prev) => ({ ...prev, ...data.match }));
      showToast(data.message, 'info');
    } catch {
      showToast('Error uploading screenshot.', 'error');
    }
  };

  const approveAndSettleMatch = async (matchId, resolution) => {
    const ticket = adminReviewQueue.find((m) => m.id === matchId);
    if (!ticket) return;

    const payload =
      resolution === 'REFUND_BOTH'
        ? { action: 'REFUND_BOTH' }
        : {
            action: 'PAY_WINNER',
            winnerUserId:
              resolution === 'PAY_PLAYER_1' ? ticket.player1.id : ticket.player2.id,
          };

    const res = await fetch(`${API_URL}/api/admin/matches/${matchId}/settle`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await fetchAdminQueue();
      await syncAllData();
      showToast(`Admin finalized match (${resolution}).`);
    } else {
      const err = await res.json();
      showToast(err.error || 'Settlement failed', 'error');
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loginUser,
        registerUser,
        logoutUser,
        availableBalance,
        escrowBalance,
        ledgerHistory,
        linkedProfiles,
        saveGameProfile,
        openWagers,
        stakeProposal,
        initiateStakeRangeMatch,
        confirmStakeProposal: () => null,
        rejectStakeProposal: () => setStakeProposal(null),
        activeMatch,
        setActiveMatch,
        acceptOpenWager,
        createCustomMatch,
        publishRoomCredentials,
        markMatchInProgress,
        submitMatchProof,
        depositNaira,
        withdrawNaira,
        adminReviewQueue,
        fetchAdminQueue,
        approveAndSettleMatch,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);