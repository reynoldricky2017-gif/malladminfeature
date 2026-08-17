import React, { useState, useEffect } from 'react';
import { CalendarCheck, Search, CheckCircle2, Clock, Users, Utensils, Sparkles, Plus, Download, X } from 'lucide-react';
import { MOCK_RESERVATIONS } from '../../data/mockData';
import { downloadReservationsCSV } from '../../utils/exportUtils';
import { Reservation } from '../../types';
import { fetchReservationsFromSupabase } from '../../services/supabaseService';

interface ReservationsViewProps {
  reservationsList?: Reservation[];
}

export const ReservationsView: React.FC<ReservationsViewProps> = ({ reservationsList = MOCK_RESERVATIONS }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [liveReservations, setLiveReservations] = useState<Reservation[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Form State for Create Reservation Modal
  const [newGuestName, setNewGuestName] = useState('yoshima');
  const [newGuestPhone, setNewGuestPhone] = useState('8495093170');
  const [newStoreName, setNewStoreName] = useState('Starbucks Reserve');
  const [newPartySize, setNewPartySize] = useState(2);
  const [newTimeSlot, setNewTimeSlot] = useState('07:00 PM Today');
  const [newSpecialNotes, setNewSpecialNotes] = useState('VIP Window Seat / Fitting Suite');

  const showToast = (msg: string) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(null), 3500);
  };

  const fetchBackendReservations = async () => {
    let backendItems: any[] = [];
    let localItems: any[] = [];
    let supaItems: any[] = [];

    // 1. Fetch from Backend REST API (Live & Most Recent)
    try {
      const res = await fetch('http://localhost:5000/api/reservations');
      const data = await res.json();
      if (data.success && Array.isArray(data.reservations)) {
        backendItems = data.reservations;
      }
    } catch (e) {}

    // 2. Read from localStorage fallback
    try {
      const local = JSON.parse(localStorage.getItem('axionix_reservations_list') || '[]');
      if (Array.isArray(local)) {
        localItems = local;
      }
    } catch (e) {}

    // 3. Fetch from Supabase
    try {
      const supaRes = await fetchReservationsFromSupabase();
      if (supaRes.data && supaRes.isLive) {
        supaItems = supaRes.data;
      }
    } catch (e) {}

    // Combine LIVE items FIRST, mock items LAST
    const combined = [...backendItems, ...localItems, ...supaItems, ...reservationsList];

    // Deduplicate by refCode or ID
    const seen = new Set();
    const formatted: Reservation[] = [];

    for (const r of combined) {
      const storeName = r.storeName || r.venue || r.store_name || (r.brand ? r.brand.name : 'Starbucks Reserve');
      const guestName = r.guestName || r.user_name || r.guest_name || 'Valued Guest';
      const guestPhone = r.guestPhone || r.user_phone || r.guest_phone || '+91 84950 93170';
      const stableId = String(r.id || r.refCode || r.ref_code || `res-${Math.random()}`);
      const refCode = r.refCode || r.ref_code || (`RES-${storeName.substring(0, 3).toUpperCase()}-${stableId.replace(/\D/g, '').slice(-3) || '082'}`);
      const partySize = Number(r.partySize || r.guest_count || r.party_size || 2);
      const timeSlot = r.timeSlot || r.preferred_time || r.reservation_time || '05:30 PM Today';
      const specialNotes = r.specialNotes || r.special_notes || r.specialRequest || r.special_request || 'Priority Suite / Dining';
      const resIdStr = String(r.id || '');
      const savedOverride = localStorage.getItem(`axionix_res_status_${resIdStr}`) || localStorage.getItem(`axionix_res_status_${refCode}`);
      const rawStatus = savedOverride || r.status || 'Confirmed';
      const status = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);

      if (!seen.has(refCode)) {
        seen.add(refCode);
        formatted.push({
          id: String(r.id || `res-${Date.now()}-${Math.random()}`),
          refCode,
          guestName,
          guestPhone,
          storeName,
          partySize,
          timeSlot,
          specialNotes,
          specialRequest: specialNotes,
          status: status as any
        });
      }
    }

    setLiveReservations(formatted);
  };

  useEffect(() => {
    fetchBackendReservations();
    const interval = setInterval(fetchBackendReservations, 1500);

    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource('http://localhost:5000/api/realtime/stream');
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'RESERVATION_CREATED') {
            fetchBackendReservations();
          }
        } catch (e) {}
      };
    } catch (e) {}

    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('axionix_events');
      bc.onmessage = (evt) => {
        if (evt.data && evt.data.type === 'RESERVATION_CREATED') {
          fetchBackendReservations();
        }
      };
    } catch (e) {}

    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'axionix_last_event' || e.key === 'axionix_reservations_list') {
        fetchBackendReservations();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('axionix_reservation_added', fetchBackendReservations);

    return () => {
      clearInterval(interval);
      eventSource?.close();
      bc?.close();
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('axionix_reservation_added', fetchBackendReservations);
    };
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const refCode = 'RES-' + newStoreName.substring(0, 3).toUpperCase() + '-' + Math.floor(100 + Math.random() * 899);
    
    const newResPayload: Reservation = {
      id: 'res-' + Date.now(),
      refCode,
      guestName: newGuestName || 'yoshima',
      guestPhone: newGuestPhone || '+91 84950 93170',
      storeName: newStoreName,
      partySize: Number(newPartySize || 2),
      timeSlot: newTimeSlot,
      specialNotes: newSpecialNotes,
      specialRequest: newSpecialNotes,
      status: 'Confirmed'
    };

    // Save to LocalStorage
    try {
      const existing = JSON.parse(localStorage.getItem('axionix_reservations_list') || '[]');
      localStorage.setItem('axionix_reservations_list', JSON.stringify([newResPayload, ...existing]));
      localStorage.setItem('axionix_last_event', JSON.stringify({ type: 'RESERVATION_CREATED', payload: newResPayload, time: Date.now() }));
    } catch (e) {}

    // Post to Backend
    try {
      await fetch('http://localhost:5000/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: newGuestName,
          user_phone: newGuestPhone,
          store_name: newStoreName,
          party_size: newPartySize,
          reservation_time: newTimeSlot,
          special_notes: newSpecialNotes
        })
      });
    } catch (e) {}

    setLiveReservations(prev => [newResPayload, ...prev]);
    setShowCreateModal(false);
    showToast(`Reservation ${refCode} created successfully!`);
  };

  const handleUpdateStatus = (resId: string, nextStatus: string) => {
    try {
      localStorage.setItem(`axionix_res_status_${resId}`, nextStatus);
    } catch (e) {}

    setLiveReservations(prev => prev.map(r => {
      if (r.id === resId || r.refCode === resId) {
        try {
          localStorage.setItem(`axionix_res_status_${r.refCode}`, nextStatus);
        } catch (e) {}
        showToast(`Reservation ${r.refCode} updated to ${nextStatus}`);
        return { ...r, status: nextStatus as any };
      }
      return r;
    }));

    fetch(`http://localhost:5000/api/reservations/${resId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    }).catch(() => {});
  };

  const activeReservationsList = liveReservations.length > 0 ? liveReservations : reservationsList;

  const reservations = activeReservationsList.filter(r => {
    const matchesSearch = (r.refCode || '').toLowerCase().includes(search.toLowerCase()) ||
                          (r.guestName || '').toLowerCase().includes(search.toLowerCase()) ||
                          (r.storeName || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Toast Alert */}
      {toastNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center space-x-3 border border-emerald-500/30">
          <CheckCircle2 className="w-5 h-5 text-emerald-300 flex-shrink-0" />
          <span className="font-bold text-xs">{toastNotice}</span>
        </div>
      )}

      {/* Filter & Action Bar (Clean Header Removed) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by Ref Code, Guest Name, or Venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 uppercase">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked-in">Checked-in</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <button
            onClick={() => downloadReservationsCSV(reservations)}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-98"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            Export CSV ({reservations.length})
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            + New Reservation
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Ref Code</th>
                <th className="px-5 py-3.5">Guest Name</th>
                <th className="px-5 py-3.5">Venue / Store</th>
                <th className="px-5 py-3.5">Party Size</th>
                <th className="px-5 py-3.5">Reserved Slot</th>
                <th className="px-5 py-3.5">Special Notes</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-400 text-xs font-medium">
                    No reservations match your filter criteria.
                  </td>
                </tr>
              ) : (
                reservations.map(res => (
                  <tr key={res.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-blue-600 text-xs">
                      {res.refCode}
                    </td>

                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900">{res.guestName}</div>
                      <div className="text-xs text-slate-400 font-normal">{res.guestPhone}</div>
                    </td>

                    <td className="px-5 py-4 font-bold text-slate-900">
                      {res.storeName}
                    </td>

                    <td className="px-5 py-4 text-xs font-bold text-slate-900">
                      {res.partySize} {res.partySize === 1 ? 'Guest' : 'Guests'}
                    </td>

                    <td className="px-5 py-4 text-xs font-semibold text-slate-800">
                      {res.timeSlot}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-600 italic max-w-xs truncate">
                      {res.specialNotes || res.specialRequest || 'Priority Suite / Dining'}
                    </td>

                    <td className="px-5 py-4 text-xs">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        res.status === 'Checked-in' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                        res.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                        res.status === 'Completed' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {res.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-right">
                      {res.status === 'Confirmed' && (
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleUpdateStatus(res.id, 'Checked-in')}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-xs text-[11px] cursor-pointer"
                          >
                            Check-In
                          </button>
                          <button
                            onClick={() => {
                              fetch(`http://localhost:5000/api/reservations/${res.id}/no-show`, { method: 'POST' });
                              handleUpdateStatus(res.id, 'No-show');
                              showToast('Reservation marked as No-Show. Table slot released!');
                            }}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold transition-all text-[11px] cursor-pointer"
                          >
                            No-Show
                          </button>
                        </div>
                      )}
                      {res.status === 'Checked-in' && (
                        <button
                          onClick={() => handleUpdateStatus(res.id, 'Completed')}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold transition-all shadow-xs text-[11px] cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                      {res.status === 'Completed' && (
                        <span className="text-emerald-600 font-extrabold text-xs inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      )}
                      {res.status !== 'Confirmed' && res.status !== 'Checked-in' && res.status !== 'Completed' && (
                        <button
                          onClick={() => handleUpdateStatus(res.id, 'Confirmed')}
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl font-bold transition-colors text-[11px] cursor-pointer"
                        >
                          Confirm
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE RESERVATION MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100 animate-scale-up relative">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute right-5 top-5 text-slate-400 hover:text-slate-600 font-bold"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Create New Reservation</h3>
                <p className="text-xs text-slate-500">Book table or VIP fitting suite for guest</p>
              </div>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Guest Full Name</label>
                <input
                  type="text"
                  required
                  value={newGuestName}
                  onChange={(e) => setNewGuestName(e.target.value)}
                  placeholder="e.g. yoshima"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Guest Mobile Phone</label>
                <input
                  type="tel"
                  required
                  value={newGuestPhone}
                  onChange={(e) => setNewGuestPhone(e.target.value)}
                  placeholder="e.g. 8495093170"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Venue / Store</label>
                <select
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none cursor-pointer"
                >
                  <option value="Starbucks Reserve">Starbucks Reserve (Food)</option>
                  <option value="Din Tai Fung">Din Tai Fung (Food)</option>
                  <option value="Nike Flagship">Nike Flagship (Fashion & Fitting)</option>
                  <option value="Zara Boutique">Zara Boutique (Fashion & Fitting)</option>
                  <option value="Sephora Beauty">Sephora Beauty Lounge</option>
                  <option value="PVR Director's Cut">PVR Director's Cut (Cinema)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Party Size</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newPartySize}
                    onChange={(e) => setNewPartySize(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Time Slot</label>
                  <input
                    type="text"
                    value={newTimeSlot}
                    onChange={(e) => setNewTimeSlot(e.target.value)}
                    placeholder="e.g. 07:00 PM Today"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Special Notes / Requests</label>
                <input
                  type="text"
                  value={newSpecialNotes}
                  onChange={(e) => setNewSpecialNotes(e.target.value)}
                  placeholder="e.g. Quiet window seat near outlet"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition active:scale-98 cursor-pointer"
              >
                CONFIRM & CREATE RESERVATION
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
