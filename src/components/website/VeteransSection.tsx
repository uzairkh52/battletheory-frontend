'use client';

import React, { useEffect, useState } from 'react';
import API from '@/lib/api';

interface VeteranItem {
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
}

export default function VeteransSection() {
  const [veterans, setVeterans] = useState<VeteranItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    veteranName: '',
    familyName: '',
    submittedBy: '',
    relationship: 'Son / Daughter',
    branchOrUnit: '',
    eraOrConflict: '',
    servicePeriod: '',
    tributeNote: '',
    photoUrl: '',
  });

  const fetchVeterans = async () => {
    try {
      setLoading(true);
      const res = await API.get('/veterans');
      setVeterans(Array.isArray(res.data) ? res.data : []);
    } catch {
      setVeterans([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVeterans();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await API.post('/veterans', formData);
      setStatusMsg(
        res.data?.message || 'Submitted! Your veteran & family record will appear once approved.'
      );
      setFormData({
        veteranName: '',
        familyName: '',
        submittedBy: '',
        relationship: 'Son / Daughter',
        branchOrUnit: '',
        eraOrConflict: '',
        servicePeriod: '',
        tributeNote: '',
        photoUrl: '',
      });
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit veteran record.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* 5. Legend & His Family (Veteran & Family Registry + Showcase) */}
      <div className="max-w-7xl mx-auto px-6">
        <section className="space-y-6 bg-[#0b1220] border border-gray-800 p-6 md:p-8 rounded-xl shadow-xl text-white">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-800 pb-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold">
                Hall of Remembrance
              </span>
              <h2 className="text-lg md:text-2xl font-black uppercase tracking-wider mt-1 font-sans">
                Legend &amp; <span className="text-amber-500">His Family</span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 mt-1 font-sans">
                Honoring veterans and their families. Register a veteran and family story to be
                featured on the home page.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowForm((prev) => !prev);
                setStatusMsg(null);
                setErrorMsg(null);
              }}
              className="bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              {showForm ? 'Close Form' : '+ Register Legend & Family'}
            </button>
          </div>

          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="bg-[#111827] border border-amber-500/30 rounded-xl p-5 md:p-6 space-y-4"
            >
              <h3 className="text-xs md:text-sm font-bold uppercase tracking-wider text-amber-400">
                Register Veteran &amp; Family Record
              </h3>

              {statusMsg && (
                <div className="p-3 rounded-lg bg-emerald-950/60 border border-emerald-700/70 text-emerald-300 text-xs font-sans">
                  {statusMsg}
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-950/60 border border-red-700/70 text-red-300 text-xs font-sans">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-gray-400 mb-1 uppercase">Veteran Name *</label>
                  <input
                    name="veteranName"
                    value={formData.veteranName}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Maj. Tariq Mahmood"
                    className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1 uppercase">Family Name</label>
                  <input
                    name="familyName"
                    value={formData.familyName}
                    onChange={handleChange}
                    placeholder="e.g. The Mahmood Family"
                    className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1 uppercase">Submitted By *</label>
                  <input
                    name="submittedBy"
                    value={formData.submittedBy}
                    onChange={handleChange}
                    required
                    placeholder="Your full name"
                    className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1 uppercase">Relationship</label>
                  <input
                    name="relationship"
                    value={formData.relationship}
                    onChange={handleChange}
                    placeholder="e.g. Son, Daughter, Spouse"
                    className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1 uppercase">Branch / Regiment</label>
                  <input
                    name="branchOrUnit"
                    value={formData.branchOrUnit}
                    onChange={handleChange}
                    placeholder="e.g. Armored / Infantry / Air Force"
                    className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1 uppercase">Service Years</label>
                  <input
                    name="servicePeriod"
                    value={formData.servicePeriod}
                    onChange={handleChange}
                    placeholder="e.g. 1965–1978"
                    className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-gray-400 mb-1 uppercase">Era / Campaign</label>
                  <input
                    name="eraOrConflict"
                    value={formData.eraOrConflict}
                    onChange={handleChange}
                    placeholder="e.g. WWII / Cold War / Border Service"
                    className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1 uppercase">Photo URL (Optional)</label>
                  <input
                    name="photoUrl"
                    value={formData.photoUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                    className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-gray-400 mb-1 uppercase">
                  Legend &amp; Family Story / Tribute *
                </label>
                <textarea
                  name="tributeNote"
                  rows={3}
                  value={formData.tributeNote}
                  onChange={handleChange}
                  required
                  placeholder="Share the veteran's service story and family legacy..."
                  className="w-full bg-[#080c16] border border-gray-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-amber-500 font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-black font-black text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Legend & Family'}
              </button>
            </form>
          )}

          {loading ? (
            <p className="text-xs text-amber-500 animate-pulse py-6 text-center">
              [ LOADING LEGEND &amp; FAMILY RECORDS... ]
            </p>
          ) : veterans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {veterans.map((item) => (
                <article
                  key={item._id}
                  className="bg-[#111827] border border-gray-800 hover:border-amber-500/40 rounded-xl p-5 flex flex-col justify-between transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      {item.photoUrl ? (
                        <img
                          src={item.photoUrl}
                          alt={item.veteranName}
                          className="w-12 h-12 rounded-full object-cover border border-amber-500/40"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 font-black text-sm">
                          {item.veteranName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h3 className="text-sm font-bold text-white font-sans">
                          {item.veteranName}
                        </h3>
                        <p className="text-[11px] text-amber-400">
                          {item.familyName || 'Family Tribute'}
                        </p>
                      </div>
                    </div>

                    {(item.branchOrUnit || item.eraOrConflict || item.servicePeriod) && (
                      <p className="text-[11px] text-gray-400">
                        {[item.branchOrUnit, item.eraOrConflict, item.servicePeriod]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}

                    <p className="text-xs text-gray-300 font-sans leading-relaxed">
                      &ldquo;{item.tributeNote}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 mt-4 border-t border-gray-800/80 text-[11px] text-gray-400 flex justify-between">
                    <span>By: {item.submittedBy}</span>
                    {item.relationship && <span>{item.relationship}</span>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 text-center text-xs text-gray-400 font-sans">
              No approved Legend &amp; Family entries yet. Click{' '}
              <span className="text-amber-400 font-bold">+ Register Legend &amp; Family</span> to
              submit a record.
            </div>
          )}
        </section>
      </div>
    </>
  );
}