'use client';

import React, { useEffect, useState } from 'react';
import API from '@/lib/api';

interface AdminVeteranItem {
  _id: string;
  veteranName: string;
  familyName?: string;
  submittedBy: string;
  relationship?: string;
  branchOrUnit?: string;
  eraOrConflict?: string;
  servicePeriod?: string;
  tributeNote: string;
  photoUrl?: string;
  isApproved: boolean;
  createdAt?: string;
}

export default function AdminVeteransPage() {
  const [veterans, setVeterans] = useState<AdminVeteranItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadAllVeterans = async () => {
    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await API.get('/veterans/admin/all', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setVeterans(Array.isArray(res.data) ? res.data : []);
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Failed to load veteran records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllVeterans();
  }, []);

  const handleToggleApprove = async (item: AdminVeteranItem) => {
    try {
      setActionId(item._id);
      setMessage(null);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await API.put(
        `/veterans/${item._id}/approve`,
        { isApproved: !item.isApproved },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      const updated = res.data?.veteran;
      setVeterans((prev) =>
        prev.map((v) =>
          v._id === item._id
            ? { ...v, isApproved: updated?.isApproved ?? !item.isApproved }
            : v
        )
      );
      setMessage(
        !item.isApproved
          ? `${item.veteranName} approved — now live on Home Page.`
          : `${item.veteranName} moved back to Pending.`
      );
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Failed to update approval status.');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setActionId(id);
      setMessage(null);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      await API.delete(`/veterans/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setVeterans((prev) => prev.filter((v) => v._id !== id));
      setMessage('Veteran record deleted.');
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Failed to delete record.');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 font-mono text-white space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-800 pb-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-amber-500 font-bold">
            Command Moderation
          </span>
          <h1 className="text-2xl font-black uppercase tracking-wider mt-1 font-sans">
            Legend &amp; His Family — <span className="text-amber-500">Approvals</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAllVeterans}
          className="bg-[#111827] hover:bg-gray-800 border border-gray-700 text-xs uppercase font-bold px-4 py-2 rounded-lg cursor-pointer"
        >
          Refresh List
        </button>
      </div>

      {message && (
        <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-sans">
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-xs text-amber-500 animate-pulse py-8 text-center">
          [ LOADING VETERAN SUBMISSIONS... ]
        </p>
      ) : veterans.length === 0 ? (
        <div className="bg-[#0d1322] border border-gray-800 rounded-xl p-8 text-center text-xs text-gray-400">
          No veteran &amp; family submissions found yet.
        </div>
      ) : (
        <div className="space-y-4">
          {veterans.map((item) => (
            <div
              key={item._id}
              className="bg-[#0d1322] border border-gray-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-white font-sans">{item.veteranName}</h2>
                  {item.familyName && (
                    <span className="text-xs text-amber-400">({item.familyName})</span>
                  )}
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                      item.isApproved
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {item.isApproved ? 'Approved (Live)' : 'Pending Approval'}
                  </span>
                </div>

                {(item.branchOrUnit || item.eraOrConflict || item.servicePeriod) && (
                  <p className="text-xs text-gray-400">
                    {[item.branchOrUnit, item.eraOrConflict, item.servicePeriod]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                )}

                <p className="text-xs text-gray-300 font-sans leading-relaxed">
                  &ldquo;{item.tributeNote}&rdquo;
                </p>

                <p className="text-[11px] text-gray-500">
                  Submitted by: <span className="text-gray-300">{item.submittedBy}</span>
                  {item.relationship ? ` (${item.relationship})` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={actionId === item._id}
                  onClick={() => handleToggleApprove(item)}
                  className={`px-4 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                    item.isApproved
                      ? 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                      : 'bg-amber-500 hover:bg-amber-400 text-black'
                  }`}
                >
                  {actionId === item._id
                    ? 'Saving...'
                    : item.isApproved
                    ? 'Unapprove'
                    : 'Approve'}
                </button>

                <button
                  type="button"
                  disabled={actionId === item._id}
                  onClick={() => handleDelete(item._id)}
                  className="px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-800/70 transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}