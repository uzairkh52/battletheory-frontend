'use client';

import ProductManager from "@/components/admin/product/ProductManager";

export default function AdminProductsPage() {
  return (
    <div className="space-y-6 font-mono">
      <div className="pb-6 border-b border-gray-800">
        <h1 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wider">
          Amazon Affiliate Armory & Library
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Manage recommended military history books, gear, and affiliate tracking links.
        </p>
      </div>

      <ProductManager />
    </div>
  );
}