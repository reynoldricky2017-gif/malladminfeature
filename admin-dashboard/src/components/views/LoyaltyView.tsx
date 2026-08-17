import React, { useState, useEffect } from 'react';
import { Crown, Users, TrendingUp, Flame, Gift, CheckCircle2, ShieldCheck, Search, Filter } from 'lucide-react';

interface LoyaltyUser {
  phone: string;
  name: string;
  pointsBalance: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  lifetimePoints: number;
}

export const LoyaltyView: React.FC = () => {
  const [users, setUsers] = useState<LoyaltyUser[]>([
    { phone: '+91 98987 65432', name: 'Reynold Ricky', pointsBalance: 18500, tier: 'Platinum', lifetimePoints: 18500 },
    { phone: '+91 98123 98765', name: 'Aastha Sharma', pointsBalance: 6200, tier: 'Gold', lifetimePoints: 6200 },
    { phone: '+91 84950 93170', name: 'yoshi', pointsBalance: 2450, tier: 'Silver', lifetimePoints: 2450 },
    { phone: '+91 98111 22334', name: 'Claire Montrose', pointsBalance: 780, tier: 'Bronze', lifetimePoints: 780 }
  ]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/loyalty/+91%2084950%2093170')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.loyalty) {
          setUsers(prev => {
            const exists = prev.some(u => u.phone === data.loyalty.phone || u.name === data.loyalty.name);
            if (!exists && data.loyalty.name) return [data.loyalty, ...prev];
            return prev;
          });
        }
      })
      .catch(() => {});
  }, []);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.phone.includes(searchQuery) ||
    u.tier.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPointsInCirculation = users.reduce((sum, u) => sum + u.pointsBalance, 0);
  const platinumCount = users.filter(u => u.tier === 'Platinum').length;
  const goldCount = users.filter(u => u.tier === 'Gold').length;
  const silverCount = users.filter(u => u.tier === 'Silver').length;
  const bronzeCount = users.filter(u => u.tier === 'Bronze').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-500" />
            Loyalty Points &amp; Tier Engine
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time customer points balance, tier distribution, and burn rate analytics.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search member or tier..."
              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Points in Circulation</span>
          <div className="text-2xl font-black text-amber-600 mt-1">{totalPointsInCirculation.toLocaleString()} Pts</div>
          <span className="text-[10px] text-slate-400 mt-1 block">Value: ₹{(totalPointsInCirculation / 10).toLocaleString()}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Platinum VIP Members</span>
          <div className="text-2xl font-black text-purple-600 mt-1">{platinumCount} VIPs</div>
          <span className="text-[10px] text-slate-400 mt-1 block">15,000+ Lifetime Points</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Gold Tier Members</span>
          <div className="text-2xl font-black text-amber-500 mt-1">{goldCount} Members</div>
          <span className="text-[10px] text-slate-400 mt-1 block">5,000–14,999 Lifetime Points</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Points Burn Rate</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">34.2%</div>
          <span className="text-[10px] text-slate-400 mt-1 block">Redeemed for Checkout Discounts</span>
        </div>
      </div>

      {/* Tier Rules Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🥉</span>
            <h4 className="font-bold text-amber-900 text-sm">Bronze Tier</h4>
          </div>
          <p className="text-xs text-amber-800 mt-1">0 – 999 Lifetime Pts</p>
          <span className="text-[10px] font-semibold text-amber-700 mt-2 block">1x Points per ₹100 spent</span>
        </div>

        <div className="bg-slate-500/10 border border-slate-500/20 p-4 rounded-2xl">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🥈</span>
            <h4 className="font-bold text-slate-900 text-sm">Silver Tier</h4>
          </div>
          <p className="text-xs text-slate-800 mt-1">1,000 – 4,999 Lifetime Pts</p>
          <span className="text-[10px] font-semibold text-slate-700 mt-2 block">1.25x Points + Lounge Access</span>
        </div>

        <div className="bg-amber-400/10 border border-amber-400/30 p-4 rounded-2xl">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🥇</span>
            <h4 className="font-bold text-amber-900 text-sm">Gold Tier</h4>
          </div>
          <p className="text-xs text-amber-800 mt-1">5,000 – 14,999 Lifetime Pts</p>
          <span className="text-[10px] font-semibold text-amber-700 mt-2 block">1.5x Points + Valet Parking</span>
        </div>

        <div className="bg-purple-500/10 border border-purple-500/20 p-4 rounded-2xl">
          <div className="flex items-center space-x-2">
            <span className="text-xl">👑</span>
            <h4 className="font-bold text-purple-900 text-sm">Platinum VIP</h4>
          </div>
          <p className="text-xs text-purple-800 mt-1">15,000+ Lifetime Pts</p>
          <span className="text-[10px] font-semibold text-purple-700 mt-2 block">2x Points + Personal Concierge</span>
        </div>
      </div>

      {/* Member Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-900 text-sm flex items-center justify-between">
          <span>Registered Loyalty Members</span>
          <span className="text-xs font-semibold text-slate-400">{filtered.length} Total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold uppercase text-slate-400">
                <th className="p-3.5">Member Name</th>
                <th className="p-3.5">Phone Number</th>
                <th className="p-3.5">Current Tier</th>
                <th className="p-3.5">Points Balance</th>
                <th className="p-3.5">Lifetime Points</th>
                <th className="p-3.5">Discount Power</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map(u => (
                <tr key={u.phone} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3.5 font-bold text-slate-900 flex items-center space-x-2">
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs">
                      {u.name[0]}
                    </div>
                    <span>{u.name}</span>
                  </td>
                  <td className="p-3.5 font-mono text-slate-600">{u.phone}</td>
                  <td className="p-3.5">
                    <span className={`px-2.5 py-1 rounded-full font-extrabold text-[10px] ${
                      u.tier === 'Platinum' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                      u.tier === 'Gold' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                      u.tier === 'Silver' ? 'bg-slate-100 text-slate-800 border border-slate-200' :
                      'bg-orange-100 text-orange-800 border border-orange-200'
                    }`}>
                      {u.tier}
                    </span>
                  </td>
                  <td className="p-3.5 font-extrabold text-amber-600">{u.pointsBalance.toLocaleString()} Pts</td>
                  <td className="p-3.5 text-slate-500 font-semibold">{u.lifetimePoints.toLocaleString()} Pts</td>
                  <td className="p-3.5 font-bold text-emerald-600">₹{(u.pointsBalance / 10).toLocaleString()} OFF</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
