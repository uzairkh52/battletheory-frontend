'use client';

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchProductCategories,
  createProductCategory,
  deleteProductCategory,
  Product,
  ProductCategory,
} from '@/store/slices/productSlice';

const INITIAL_FORM = {
  title: '',
  authorOrBrand: '',
  description: '',
  whyWeRecommend: '',
  category: '',
  era: 'ww2' as Product['era'],
  asin: '',
  affiliateUrl: '',
  image: '',
  rating: 4.8,
  isFeatured: false,
  isPublished: true,
  relatedBattleSlug: '',
  relatedArticleSlug: '',
};

export default function ProductManager() {
  const dispatch = useAppDispatch();
  const {
    products = [],
    categories = [],
    loading,
    submitting,
    addingCategory,
    deletingCategory,
    error,
  } = useAppSelector((state: any) => state.products);

  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  // Dynamic category create / delete states
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  useEffect(() => {
    dispatch(fetchProducts({ all: true }));
    dispatch(fetchProductCategories());
  }, [dispatch]);

  const selectedCategoryObj = (categories as ProductCategory[]).find(
    (c) => c.name.toLowerCase() === (form.category || '').toLowerCase()
  );

  const handleAddCategory = async () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    setMsg('');

    const resultAction = await dispatch(createProductCategory(trimmed));
    if (createProductCategory.fulfilled.match(resultAction)) {
      const createdName = resultAction.payload?.name || trimmed;
      setForm((prev) => ({ ...prev, category: createdName }));
      setNewCatName('');
      setShowAddCat(false);
      setMsg(`✓ Category "${createdName}" created`);
    }
  };

  const handleDeleteCategory = async () => {
    if (!selectedCategoryObj?._id) return;
    if (!confirm(`Delete category "${selectedCategoryObj.name}"?`)) return;
    setMsg('');

    const deletedName = selectedCategoryObj.name;
    const resultAction = await dispatch(deleteProductCategory(selectedCategoryObj._id));
    if (deleteProductCategory.fulfilled.match(resultAction)) {
      if (form.category.toLowerCase() === deletedName.toLowerCase()) {
        setForm((prev) => ({ ...prev, category: '' }));
      }
      setMsg(`✓ Category "${deletedName}" deleted`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');

    if (editingId) {
      await dispatch(updateProduct({ id: editingId, data: form }));
      setMsg('✓ Product updated successfully');
      setEditingId(null);
    } else {
      await dispatch(createProduct(form));
      setMsg('✓ Affiliate product published');
    }
    setForm(INITIAL_FORM);
    setShowAddCat(false);
    setNewCatName('');
  };

  const handleEdit = (p: Product) => {
    setEditingId(p._id);
    setShowAddCat(false);
    setNewCatName('');
    setForm({
      title: p.title,
      authorOrBrand: p.authorOrBrand || '',
      description: p.description,
      whyWeRecommend: p.whyWeRecommend || '',
      category: p.category,
      era: p.era,
      asin: p.asin || '',
      affiliateUrl: p.affiliateUrl,
      image: p.image,
      rating: p.rating ?? 4.8,
      isFeatured: !!p.isFeatured,
      isPublished: p.isPublished !== false,
      relatedBattleSlug: p.relatedBattleSlug || '',
      relatedArticleSlug: p.relatedArticleSlug || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this affiliate product?')) {
      await dispatch(deleteProduct(id));
    }
  };

  return (
    <div className="space-y-8 font-mono">
      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <h2 className="text-sm font-black uppercase tracking-widest text-amber-500">
            {editingId ? 'Edit Affiliate Product' : '+ Add Amazon Affiliate Product'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
                setShowAddCat(false);
                setNewCatName('');
              }}
              className="text-xs text-gray-400 hover:text-white cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {msg && (
          <div className="p-3 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
            {msg}
          </div>
        )}

        {error && (
          <div className="p-3 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] text-gray-400 uppercase mb-1">Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Freedom's Forge by Arthur Herman"
              className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white font-sans"
            />
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase mb-1">Author / Brand</label>
            <input
              value={form.authorOrBrand}
              onChange={(e) => setForm({ ...form, authorOrBrand: e.target.value })}
              placeholder="e.g. Arthur Herman"
              className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white font-sans"
            />
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase mb-1">
              Amazon Affiliate Link *
            </label>
            <input
              required
              type="url"
              value={form.affiliateUrl}
              onChange={(e) => setForm({ ...form, affiliateUrl: e.target.value })}
              placeholder="https://amzn.to/... or https://www.amazon.com/dp/...?tag=..."
              className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white font-sans"
            />
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase mb-1">
              Cover / Product Image URL *
            </label>
            <input
              required
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://m.media-amazon.com/images/..."
              className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white font-sans"
            />
          </div>

          {/* Dynamic Category Field Only (+ Add New & ✕ Delete) */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-[11px] text-gray-400 uppercase">Category *</label>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setShowAddCat((prev) => !prev);
                }}
                className="text-[10px] text-amber-500 hover:underline uppercase font-bold cursor-pointer"
              >
                {showAddCat ? '- Cancel' : '+ Add New'}
              </button>
            </div>

            {showAddCat ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New Category Name (e.g. Books, Diecast Models)..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  disabled={addingCategory}
                  onClick={(e) => {
                    e.preventDefault();
                    handleAddCategory();
                  }}
                  className="bg-amber-600 hover:bg-amber-500 disabled:bg-amber-800 text-black font-bold px-3 text-xs uppercase rounded cursor-pointer whitespace-nowrap"
                >
                  {addingCategory ? 'Saving...' : 'Save'}
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                >
                  <option value="" className="text-gray-500 bg-black">
                    -- SELECT CATEGORY --
                  </option>
                  {(categories as ProductCategory[]).map((cat) => (
                    <option key={cat._id} value={cat.name} className="bg-[#111827] text-white">
                      {cat.name}
                    </option>
                  ))}
                </select>

                {selectedCategoryObj?._id && (
                  <button
                    type="button"
                    disabled={deletingCategory}
                    onClick={(e) => {
                      e.preventDefault();
                      handleDeleteCategory();
                    }}
                    title={`Delete "${selectedCategoryObj.name}" category`}
                    className="bg-red-900/40 hover:bg-red-800 disabled:opacity-50 border border-red-800 text-red-400 font-bold px-3 text-xs rounded transition-colors cursor-pointer"
                  >
                    {deletingCategory ? '...' : '✕'}
                  </button>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase mb-1">Historical Era</label>
            <select
              value={form.era}
              onChange={(e) => setForm({ ...form, era: e.target.value as Product['era'] })}
              className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white"
            >
              <option value="ww1">World War I (ww1)</option>
              <option value="ww2">World War II (ww2)</option>
              <option value="cold-war">Cold War (cold-war)</option>
              <option value="modern">Modern Warfare (modern)</option>
              <option value="general">General Military History</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase mb-1">
              ASIN (Optional)
            </label>
            <input
              value={form.asin}
              onChange={(e) => setForm({ ...form, asin: e.target.value })}
              placeholder="e.g. 0812982045"
              className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 uppercase mb-1">
              Related Article / Battle Slug (Optional)
            </label>
            <input
              value={form.relatedArticleSlug}
              onChange={(e) => setForm({ ...form, relatedArticleSlug: e.target.value })}
              placeholder="e.g. the-submarine-commander-who-turned-on-7-japanese-destroyers"
              className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white font-sans"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-gray-400 uppercase mb-1">
            Editorial Description *
          </label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Summary of the book or item and its historical significance..."
            className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white font-sans"
          />
        </div>

        <div>
          <label className="block text-[11px] text-gray-400 uppercase mb-1">
            BattleTheory Note (Why We Recommend It)
          </label>
          <input
            value={form.whyWeRecommend}
            onChange={(e) => setForm({ ...form, whyWeRecommend: e.target.value })}
            placeholder="e.g. Primary reference used in our Pacific naval warfare episode."
            className="w-full bg-black/60 border border-gray-700 rounded px-3 py-2 text-xs text-white font-sans"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            Editor’s Pick (Featured)
          </label>

          <label className="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published (Visible on Site)
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-amber-600 hover:bg-amber-500 text-black font-black px-6 py-2.5 rounded text-xs uppercase tracking-widest transition-all cursor-pointer"
        >
          {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Save Affiliate Product'}
        </button>
      </form>

      {/* Existing Products Table */}
      <div className="bg-[#111827] border border-gray-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-black uppercase tracking-widest text-amber-500">
          Manage Affiliate Products ({products.length})
        </h3>

        {loading ? (
          <p className="text-xs text-gray-400">Loading products...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gray-800 text-gray-400 uppercase text-[10px]">
                <tr>
                  <th className="py-2 pr-4">Item</th>
                  <th className="py-2 px-3">Category / Era</th>
                  <th className="py-2 px-3">Clicks</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/70">
                {products.map((p: Product) => (
                  <tr key={p._id} className="hover:bg-black/30">
                    <td className="py-3 pr-4 flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="w-10 h-12 object-cover rounded border border-gray-800 shrink-0"
                      />
                      <div>
                        <p className="text-white font-bold font-sans">{p.title}</p>
                        <p className="text-[11px] text-gray-400 font-sans">{p.authorOrBrand}</p>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-gray-300 uppercase">
                      {p.category} · <span className="text-amber-400">{p.era}</span>
                    </td>
                    <td className="py-3 px-3 font-bold text-amber-500">{p.clicks || 0}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] uppercase ${
                          p.isPublished
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-gray-700/40 text-gray-400'
                        }`}
                      >
                        {p.isPublished ? 'Live' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right space-x-3">
                      <button
                        onClick={() => handleEdit(p)}
                        className="text-amber-400 hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="text-red-400 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}