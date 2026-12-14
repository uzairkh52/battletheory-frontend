import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Terminal,
  BookOpen,
  ShieldAlert,
  ExternalLink,
  ShoppingBag,
  Image as ImageIcon,
  FileWarning,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Editorial & Legal Disclaimer | BattleTheory',
  description:
    'Official editorial disclaimer, historical research accuracy notice, archival media terms, external intelligence links, and affiliate disclosures for BattleTheory.',
};

export default function DisclaimerPage() {
  const lastUpdated = 'December 14, 2026';

  return (
    <div className="max-w-5xl mx-auto space-y-10 p-6 md:p-10 font-mono text-white">
      {/* Navigation */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-amber-500 transition-colors uppercase font-bold"
      >
        <ArrowLeft className="w-4 h-4 text-amber-500" />
        <span>Return to Command Center</span>
      </Link>

      {/* Hero Header Banner */}
      <div className="relative border border-amber-500/20 bg-black/40 rounded-lg p-6 md:p-8 overflow-hidden shadow-xl">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 text-[10px] font-mono text-amber-500 bg-amber-500/10 px-3 py-1 rounded border border-amber-500/20 uppercase tracking-widest">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            LEGAL DIRECTIVE // EDITORIAL &amp; LIABILITY NOTICE
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-wider">
            PLATFORM <span className="text-amber-500">DISCLAIMER</span>
          </h1>

          <p className="text-gray-400 text-xs md:text-sm max-w-2xl leading-relaxed">
            Operational terms, historical research limitations, archival media attributions, external source disclosures, and affiliate notices governing BattleTheory briefings and publications.
          </p>

          <div className="pt-2 text-[11px] text-gray-500">
            EFFECTIVE PROTOCOL DATE: <span className="text-amber-500">{lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Disclaimer Content Sections */}
      <div className="space-y-8 text-gray-300 text-xs md:text-sm leading-relaxed font-sans">
        {/* Section 1 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <Terminal className="w-4 h-4 text-amber-500" />
            <span>01. GENERAL INFORMATIONAL &amp; EDUCATIONAL PURPOSE</span>
          </div>
          <p>
            All articles, tactical analyses, battle maps, defense news summaries, and video briefings published on{' '}
            <strong className="text-white font-mono">BattleTheory</strong> (
            <Link href="/" className="text-amber-500 underline hover:text-amber-400">
              battletheory.net
            </Link>
            ) are provided strictly for general informational, educational, and historical research purposes. While our editorial team strives to verify facts using credible historical archives and defense reporting, we make no representations or warranties of any kind, express or implied, regarding the completeness, accuracy, reliability, or suitability of any content.
          </p>
        </section>

        {/* Section 2 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>02. NO PROFESSIONAL, OFFICIAL, OR ADVISORY LIABILITY</span>
          </div>
          <p>
            Content presented on BattleTheory does not constitute official military doctrine, government intelligence, legal counsel, financial advice, or security consultation:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-400 pl-2">
            <li>
              <strong className="text-white font-mono">Independent Analysis:</strong> All strategic commentary, weapons assessments, and geopolitical briefings represent independent editorial research and are not affiliated with or endorsed by any armed force, defense ministry, or government agency.
            </li>
            <li>
              <strong className="text-white font-mono">Limitation of Liability:</strong> Any reliance you place on information published on this platform is strictly at your own risk. BattleTheory shall not be liable for any losses, damages, or decisions arising from the use of our content.
            </li>
          </ul>
        </section>

        {/* Section 3 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <BookOpen className="w-4 h-4 text-amber-500" />
            <span>03. HISTORICAL RECORDS &amp; VETERAN ARCHIVE SUBMISSIONS</span>
          </div>
          <p>
            Historical casualty figures, unit movements, combat timelines, and technical specifications from past conflicts frequently vary across primary after-action reports, declassified archives, and modern historiography:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-400 pl-2">
            <li>
              <strong className="text-white font-mono">Historiographical Context:</strong> BattleTheory synthesizes multiple historical records for clarity, though minor discrepancies between archival sources may exist.
            </li>
            <li>
              <strong className="text-white font-mono">Legend &amp; Family Submissions:</strong> Biographical tributes and service records submitted to our veteran archive are moderated prior to publication, but remain based on contributor-provided documentation and public historical records.
            </li>
          </ul>
        </section>

        {/* Section 4 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <ImageIcon className="w-4 h-4 text-amber-500" />
            <span>04. ARCHIVAL MEDIA &amp; FAIR USE ATTRIBUTION</span>
          </div>
          <p>
            Historical photographs, reconnaissance imagery, maps, and illustrative media displayed on BattleTheory are sourced from public-domain military archives, museum collections, or used under fair-use principles for historical commentary, critique, and educational reporting. If you are a copyright holder or family representative with concerns regarding any archival record or media asset, please contact us for prompt review or removal.
          </p>
        </section>

        {/* Section 5 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <ExternalLink className="w-4 h-4 text-amber-500" />
            <span>05. EXTERNAL LINKS &amp; THIRD-PARTY SOURCES</span>
          </div>
          <p>
            Our briefings, defense news feeds, and video embeds may link to external websites, video hosting platforms (such as YouTube and Rumble), or third-party reference portals. BattleTheory has no control over the nature, content, or availability of external sites and does not necessarily endorse the views expressed within them.
          </p>
        </section>

        {/* Section 6 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <ShoppingBag className="w-4 h-4 text-amber-500" />
            <span>06. AFFILIATE &amp; ADVERTISING DISCLOSURES</span>
          </div>
          <p>
            To support ongoing historical research and platform operations, BattleTheory participates in affiliate programs and third-party advertising networks:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-400 pl-2">
            <li>
              <strong className="text-white font-mono">Amazon Associates Disclosure:</strong> BattleTheory is a participant in the Amazon Services LLC Associates Program. As an Amazon Associate, we earn from qualifying purchases made through recommended book and gear links at no extra cost to you.
            </li>
            <li>
              <strong className="text-white font-mono">Display Advertising:</strong> Third-party ad networks (including Google AdSense) may serve advertisements across our pages. Ad placements do not constitute editorial endorsement of advertised products or services.
            </li>
          </ul>
        </section>

        {/* Section 7 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <FileWarning className="w-4 h-4 text-amber-500" />
            <span>07. REVISIONS &amp; POLICY UPDATES</span>
          </div>
          <p>
            BattleTheory reserves the right to modify, update, or expand this Disclaimer at any time without prior notice. Continued access and use of the platform following any updates constitutes acceptance of the revised terms.
          </p>
        </section>

        {/* Contact Directive */}
        <div className="bg-amber-500/5 border-l-4 border-amber-500 p-6 rounded-r-lg space-y-2 font-mono">
          <div className="text-amber-500 font-bold uppercase text-xs tracking-widest">
            EDITORIAL &amp; RIGHTS INQUIRIES
          </div>
          <p className="text-gray-300 text-xs">
            For historical corrections, archival media attribution notices, or legal inquiries regarding BattleTheory content, contact our desk at:{' '}
            <a
              href="mailto:contact@battletheory.net"
              className="text-amber-500 underline font-bold hover:text-amber-400"
            >
              contact@battletheory.net
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}