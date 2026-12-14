import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="bg-[#111827] border-t border-gray-800 text-gray-400 mt-20 font-mono">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3 md:col-span-2">
          <Link href="/" className="inline-block focus:outline-none">
            <Image
              src="https://i.postimg.cc/FsJRPMys/web-logo.png"
              alt="BattleTheory Logo"
              width={240}
              height={60}
              className="h-12 md:h-16 w-auto object-contain"
            />
          </Link>
          <p className="text-xs leading-relaxed max-w-sm text-gray-400 font-sans">
            BattleTheory explores military history, key battles, war doctrines, and modern defense technology through researched articles, video briefings, and battle maps.
          </p>
          <div className="pt-1">
            <Link
              href="/about"
              className="text-xs font-semibold text-amber-500 hover:text-amber-400 transition-colors"
            >
              About BattleTheory →
            </Link>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Navigation</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/articles" className="hover:text-amber-500 transition-colors">Articles</Link></li>
            <li><Link href="/battles" className="hover:text-amber-500 transition-colors">Battles</Link></li>
            <li><Link href="/news" className="hover:text-amber-500 transition-colors">Defense News</Link></li>
            <li><Link href="/store" className="hover:text-amber-500 transition-colors">Store</Link></li>
            <li><Link href="/about" className="hover:text-amber-500 transition-colors">About</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Legal & Contact</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/privacy-policy" className="hover:text-amber-500 transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-amber-500 transition-colors">Terms of Service</Link></li>
            <li><Link href="/disclaimer" className="hover:text-amber-500 transition-colors">Disclaimer</Link></li>
            <li><Link href="/contact" className="hover:text-amber-500 transition-colors">Contact</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800/80 py-4 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} BattleTheory. All rights reserved.
      </div>
    </footer>
  );
}