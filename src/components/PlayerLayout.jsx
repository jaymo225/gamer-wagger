import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Gamepad2,
  Swords,
  Radio,
  Trophy,
  Wallet,
  User,
  Menu,
  X,
  CheckCircle2,
  AlertTriangle,
  Lock,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNaira } from '../data/mockData';
import FloatingMatchPill from './FloatingMatchPill';

export default function PlayerLayout() {
  const { user, logoutUser, availableBalance, escrowBalance, openWagers, activeMatch, toast } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { to: '/', label: 'DASHBOARD', icon: LayoutDashboard },
    { to: '/lobby', label: 'GAME LOBBY', icon: Gamepad2 },
    { to: '/biddings', label: 'WAGER BIDDINGS', icon: Swords, badge: openWagers.length },
    ...(activeMatch
      ? [{ to: '/match-room', label: 'ACTIVE MATCH', icon: Radio, pulse: true }]
      : []),
    { to: '/rankings', label: 'RANKINGS', icon: Trophy },
    { to: '/wallet', label: 'WALLET', icon: Wallet, sub: formatNaira(availableBalance) },
    { to: '/profile', label: 'LINKED IDs & PROFILE', icon: User },
  ];

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border border-cyan-500/40 bg-[#141923]/95 shadow-2xl backdrop-blur-md">
          {toast.type === 'error' ? (
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-semibold text-white">{toast.message}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0F131C]/95 border-b border-slate-800 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-black text-slate-950">
                GW
              </div>
              <div>
                <span className="font-extrabold text-lg text-white">
                  Gamer<span className="text-cyan-400">Wager</span>
                </span>
                <span className="hidden sm:inline-block ml-2 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  NGN ESCROW
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {escrowBalance > 0 && (
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>In Escrow: {formatNaira(escrowBalance)}</span>
              </div>
            )}

            <button
              onClick={() => navigate('/wallet')}
              className="flex items-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3.5 py-1.5 rounded-xl transition"
            >
              <Wallet className="w-4 h-4 text-emerald-400" />
              <span className="text-xs sm:text-sm font-extrabold text-emerald-400">
                {formatNaira(availableBalance)}
              </span>
            </button>

            <button
              onClick={() => navigate('/profile')}
              className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-800 text-left"
            >
              <div>
                <div className="text-xs font-bold text-white">{user.username}</div>
                <div className="text-[10px] font-semibold text-cyan-400">
                  Fair Play: {user.fairPlayScore}/100
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white uppercase">
                {user.username.slice(0, 2)}
              </div>
            </button>
          </div>
        </div>
      </header>

      <FloatingMatchPill />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto relative">
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-16 left-0 z-30 block' : 'hidden'
          } lg:block w-64 shrink-0 bg-[#0F131C] border-r border-slate-800 p-4 flex flex-col justify-between`}
        >
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold tracking-wide transition ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${item.pulse ? 'text-rose-400 animate-pulse' : ''}`} />
                    <div>
                      <div>{item.label}</div>
                      {item.sub && (
                        <div className="text-[11px] text-emerald-400 font-extrabold mt-0.5">
                          {item.sub}
                        </div>
                      )}
                    </div>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-cyan-500/20 text-cyan-300">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-6 space-y-3">
            <div className="p-4 rounded-xl bg-[#141923] border border-slate-800 space-y-2.5">
              <div className="text-[11px] font-bold uppercase text-slate-400">Available Wallet</div>
              <div className="text-xl font-black text-emerald-400">
                {formatNaira(availableBalance)}
              </div>
              <button
                onClick={() => navigate('/wallet')}
                className="w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs transition"
              >
                Deposit / Withdraw
              </button>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-2.5 px-3.5 rounded-xl border border-slate-800 hover:border-rose-500/40 hover:bg-rose-500/10 text-xs font-bold text-slate-400 hover:text-rose-300 flex items-center justify-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}