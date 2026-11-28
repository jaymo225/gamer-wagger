import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Lock, Copy, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NIGERIAN_BANKS, formatNaira } from '../../data/mockData';

export default function WalletPage() {
  const { availableBalance, escrowBalance, ledgerHistory, depositNaira, withdrawNaira } = useApp();

  const [tab, setTab] = useState('deposit'); // 'deposit' | 'withdraw'
  const [depositAmt, setDepositAmt] = useState('10000');
  const [selectedBank, setSelectedBank] = useState(NIGERIAN_BANKS[0]);
  const [copied, setCopied] = useState(false);

  const [withdrawAmt, setWithdrawAmt] = useState('10000');
  const [withdrawBank, setWithdrawBank] = useState('GTBank');
  const [accountNum, setAccountNum] = useState('');

  const handleDeposit = (e) => {
    e.preventDefault();
    depositNaira(depositAmt, `${selectedBank.name} Instant Transfer`);
  };

  const handleWithdraw = (e) => {
    e.preventDefault();
    if (withdrawNaira(withdrawAmt, withdrawBank, accountNum)) {
      setAccountNum('');
    }
  };

  const copyAcct = () => {
    navigator.clipboard?.writeText('1023456789');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Double-Entry Balance Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-[#141923] p-5">
          <div className="text-xs font-bold uppercase text-slate-400">Available Balance</div>
          <div className="text-3xl font-black text-emerald-400 mt-1">
            {formatNaira(availableBalance)}
          </div>
          <div className="text-xs text-slate-400 mt-1">Ready for staking or instant withdrawal</div>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-[#141923] p-5">
          <div className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Locked in Match Escrow</span>
          </div>
          <div className="text-3xl font-black text-amber-300 mt-1">
            {formatNaira(escrowBalance)}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Released automatically upon AI/Referee match verification
          </div>
        </div>
      </div>

      {/* Deposit vs Withdraw Tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-[#141923] p-5 space-y-4">
          <div className="flex gap-2 bg-[#0B0E14] p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setTab('deposit')}
              className={`flex-1 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                tab === 'deposit' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Deposit Naira</span>
            </button>
            <button
              onClick={() => setTab('withdraw')}
              className={`flex-1 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                tab === 'withdraw' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Withdraw to Bank</span>
            </button>
          </div>

          {tab === 'deposit' ? (
            <form onSubmit={handleDeposit} className="space-y-4">
              <div className="rounded-xl bg-[#0B0E14] border border-slate-800 p-3.5 flex items-center justify-between text-xs">
                <div>
                  <div className="text-slate-400">Dedicated Virtual Account (Kuda / Paystack)</div>
                  <div className="font-mono font-black text-base text-cyan-300 mt-0.5">
                    1023456789 • GamerWager
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyAcct}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-cyan-300 font-bold flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {NIGERIAN_BANKS.map((b) => (
                  <button
                    type="button"
                    key={b.code}
                    onClick={() => setSelectedBank(b)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-bold ${
                      selectedBank.code === b.code
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300'
                        : 'border-slate-800 bg-[#0B0E14] text-slate-300'
                    }`}
                  >
                    <div>{b.name}</div>
                    <div className="text-[10px] font-normal text-slate-400">{b.ussd}</div>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  Deposit Amount (₦)
                </label>
                <input
                  type="number"
                  min={500}
                  step={500}
                  value={depositAmt}
                  onChange={(e) => setDepositAmt(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-sm font-black text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs"
              >
                Confirm Deposit ({formatNaira(depositAmt)})
              </button>
            </form>
          ) : (
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Select Bank</label>
                <select
                  value={withdrawBank}
                  onChange={(e) => setWithdrawBank(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-xs text-white"
                >
                  {NIGERIAN_BANKS.map((b) => (
                    <option key={b.code} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  10-Digit Account Number (NUBAN)
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={accountNum}
                  onChange={(e) => setAccountNum(e.target.value.replace(/\D/g, ''))}
                  placeholder="0123456789"
                  className="w-full rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-sm font-mono text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  Withdrawal Amount (₦)
                </label>
                <input
                  type="number"
                  min={1000}
                  max={availableBalance}
                  step={500}
                  value={withdrawAmt}
                  onChange={(e) => setWithdrawAmt(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 text-sm font-black text-white"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
              >
                Send Instant Bank Payout ({formatNaira(withdrawAmt)})
              </button>
            </form>
          )}
        </div>

        {/* Immutable Ledger History */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-[#141923] p-5 space-y-3">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Double-Entry Ledger Audit Trail
          </h2>
          <div className="space-y-2.5 max-h-96 overflow-y-auto">
            {ledgerHistory.map((tx) => (
              <div
                key={tx.id}
                className="p-3.5 rounded-xl bg-[#0B0E14] border border-slate-800 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-white">{tx.label}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {tx.id} • {tx.time}
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`font-black ${
                      tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${formatNaira(tx.amount)}` : `-${formatNaira(Math.abs(tx.amount))}`}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400">{tx.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}