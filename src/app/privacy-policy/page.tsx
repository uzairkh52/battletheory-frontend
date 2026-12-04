import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Shield,
  Lock,
  Eye,
  FileText,
  ArrowLeft,
  Terminal,
  UserCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy & Data Security Protocols | BattleTheory',
  description:
    'Declassified data privacy statement, account authentication protocols, store transaction security, and user data deletion guidelines for BattleTheory.',
};

export default function PrivacyPolicyPage() {
  const lastUpdated = 'December 5, 2026';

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
            <Shield className="w-3.5 h-3.5 text-amber-500" />
            SECURITY DIRECTIVE // CLASSIFIED PRIVACY PROTOCOL
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-wider">
            PRIVACY <span className="text-amber-500">POLICY</span>
          </h1>

          <p className="text-gray-400 text-xs md:text-sm max-w-2xl leading-relaxed">
            Data protection directives, account authentication compliance, store security, and operational privacy guidelines governing the BattleTheory intelligence platform.
          </p>

          <div className="pt-2 text-[11px] text-gray-500">
            EFFECTIVE PROTOCOL DATE: <span className="text-amber-500">{lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Policy Content Sections */}
      <div className="space-y-8 text-gray-300 text-xs md:text-sm leading-relaxed font-sans">
        {/* Section 1 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <Terminal className="w-4 h-4 text-amber-500" />
            <span>01. OPERATIONAL OVERVIEW & DATA TELEMETRY</span>
          </div>
          <p>
            BattleTheory operates as a military history research, geospatial analytics, defense technology, and tactical merchandise platform. We prioritize privacy, security, and data minimization. This Privacy Policy outlines the types of information collected when users visit our web properties, create an account, place store orders, or interact with historical briefings and intelligence feeds.
          </p>
        </section>

        {/* Section 2 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <Eye className="w-4 h-4 text-amber-500" />
            <span>02. INFORMATION COLLECTION PROTOCOLS</span>
          </div>
          <p>We collect minimal telemetry and account data required to ensure platform functionality, authentication, and order fulfillment:</p>
          <ul className="list-disc list-inside space-y-2 text-gray-400 pl-2">
            <li>
              <strong className="text-white font-mono">Automated Technical Logs:</strong> IP address, browser architecture, user agent, requested URLs, and request timestamps for cybersecurity auditing and rate limiting.
            </li>
            <li>
              <strong className="text-white font-mono">User Activity & Bookmarks:</strong> Saved articles, bookmarked battles, and research preferences stored locally on your client device or synced with your authenticated profile.
            </li>
            <li>
              <strong className="text-white font-mono">Communications Data:</strong> Information submitted voluntarily through feedback channels, support requests, or research contact forms.
            </li>
          </ul>
        </section>

        {/* Section 3: Account Registration & Social Login */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <UserCheck className="w-4 h-4 text-amber-500" />
            <span>03. ACCOUNT AUTHENTICATION & SOCIAL LOGIN (OAUTH)</span>
          </div>
          <p>
            When you register or sign in to BattleTheory using email/password or third-party OAuth providers (such as Facebook Login or Google Sign-In), we receive and store limited profile identifiers strictly for account authentication and personalization:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-400 pl-2">
            <li>
              <strong className="text-white font-mono">Identity & Contact Credentials:</strong> Full name, email address, profile avatar URL, and provider-issued unique authentication ID.
            </li>
            <li>
              <strong className="text-white font-mono">Scope & Usage Limitation:</strong> We only request basic public profile and email permissions. BattleTheory never posts to your social accounts, accesses private messages, or sells authentication data to third parties.
            </li>
          </ul>
        </section>

        {/* Section 4: BattleTheory Store & Commerce */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <ShoppingBag className="w-4 h-4 text-amber-500" />
            <span>04. BATTLETHEORY STORE & ORDER PROCESSING</span>
          </div>
          <p>
            When you browse or purchase digital or physical items through the BattleTheory Store (or via verified affiliate book recommendations), we process transaction-related information necessary to fulfill your request:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-400 pl-2">
            <li>
              <strong className="text-white font-mono">Order & Fulfillment Details:</strong> Recipient name, shipping address, contact phone number, order history, and delivery tracking status.
            </li>
            <li>
              <strong className="text-white font-mono">Payment Security:</strong> Payments are processed securely through encrypted third-party payment gateways. BattleTheory does not store raw credit/debit card numbers or banking credentials on our servers.
            </li>
          </ul>
        </section>

        {/* Section 5 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <Lock className="w-4 h-4 text-amber-500" />
            <span>05. COOKIES, ANALYTICS & TRACKING TECHNOLOGIES</span>
          </div>
          <p>
            BattleTheory uses functional cookies, session tokens, and analytics tools (including Google Analytics and Google Tag Manager) to maintain login sessions, preserve user interface preferences, and measure aggregated platform traffic. You can manage or disable cookies through your browser settings at any time.
          </p>
        </section>

        {/* Section 6 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <FileText className="w-4 h-4 text-amber-500" />
            <span>06. THIRD-PARTY INTELLIGENCE SOURCES & AFFILIATE LINKS</span>
          </div>
          <p>
            Our Defense Intelligence Feed and historical archives may link to external research publications, book retailers (such as Amazon Associates), and news sources. BattleTheory does not control and is not responsible for the privacy practices or content policies of external websites linked from our platform.
          </p>
        </section>

        {/* Section 7 */}
        <section className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <Shield className="w-4 h-4 text-amber-500" />
            <span>07. DATA SECURITY PROTOCOLS & ENCRYPTION</span>
          </div>
          <p>
            All communications between client devices and BattleTheory endpoints are secured using industry-standard TLS/SSL encryption. Passwords are cryptographically hashed, and we maintain active firewall barriers, rate limiters, and perimeter monitoring to prevent unauthorized access or disclosure of user records.
          </p>
        </section>

        {/* Section 8: User Data Deletion (Meta OAuth Compliance) */}
        <section
          id="data-deletion"
          className="bg-[#111827] border border-gray-800 rounded-lg p-6 space-y-3"
        >
          <div className="flex items-center gap-2 font-mono text-amber-500 font-bold uppercase text-xs md:text-sm border-b border-gray-800 pb-3">
            <Trash2 className="w-4 h-4 text-amber-500" />
            <span>08. USER DATA ACCESS & ACCOUNT DELETION PROTOCOL</span>
          </div>
          <p>
            You retain full control over your BattleTheory account and associated social login data. To request permanent deletion of your account profile, order history records, or data linked via Facebook/Google Login:
          </p>
          <ul className="list-disc list-inside space-y-2 text-gray-400 pl-2">
            <li>
              <strong className="text-white font-mono">Email Deletion Request:</strong> Send an email to{' '}
              <a
                href="mailto:contact@battletheory.net?subject=Data%20Deletion%20Request"
                className="text-amber-500 underline"
              >
                contact@battletheory.net
              </a>{' '}
              with the subject line <span className="text-white font-mono">"Data Deletion Request"</span> from your registered email address.
            </li>
            <li>
              <strong className="text-white font-mono">Processing Timeline:</strong> Verified deletion requests are processed within 7 business days, permanently purging personal profile identifiers from active databases (excluding records required by law for completed store invoices).
            </li>
          </ul>
        </section>

        {/* Contact Directive */}
        <div className="bg-amber-500/5 border-l-4 border-amber-500 p-6 rounded-r-lg space-y-2 font-mono">
          <div className="text-amber-500 font-bold uppercase text-xs tracking-widest">
            SECURITY & PRIVACY INQUIRIES
          </div>
          <p className="text-gray-300 text-xs">
            For questions, data deletion requests, or privacy protocols regarding the BattleTheory platform or store, contact our communications desk at:{' '}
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