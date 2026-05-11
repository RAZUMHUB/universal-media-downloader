import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Privacy Policy — MediaVault' };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="font-display font-semibold text-[20px] tracking-tight mb-3">{title}</h2>
      <div className="text-[14px] text-[--text-secondary] leading-[1.75] space-y-3">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="section-container py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-display font-bold text-4xl tracking-tight mb-2">Privacy Policy</h1>
        <p className="text-[--text-muted] text-[13px] mb-12">Last updated: January 1, 2025</p>

        <Section title="Information We Collect">
          <p>MediaVault operates with a minimal-data philosophy. We do not require account creation or any personally identifiable information to use the service.</p>
          <p>We collect: IP addresses (for rate limiting and abuse prevention), URLs submitted for processing (discarded after download), and anonymous usage statistics (page views, platform popularity). We do not collect names, email addresses, or payment information.</p>
        </Section>

        <Section title="How Your Data Is Used">
          <p>URLs submitted are processed in real-time and discarded immediately after the download completes or expires. Temporary media files are automatically deleted within 30 minutes of creation.</p>
          <p>Anonymised aggregate statistics (e.g. "YouTube is the most-used platform") help us improve the service. No individual usage is tracked or profiled.</p>
        </Section>

        <Section title="Cookies & Local Storage">
          <p>We use browser localStorage to store your download history, favourites, and theme preference locally on your device. This data never leaves your device — it is not transmitted to our servers.</p>
          <p>We set a single anonymous session cookie for rate limiting purposes. No third-party tracking cookies are used.</p>
        </Section>

        <Section title="Data Security">
          <p>All connections are encrypted via TLS 1.2+. Downloads are processed in isolated containers. We implement input validation and command injection prevention on all API endpoints.</p>
          <p>Temporary files are stored in a sandboxed directory and purged automatically. We do not log the content of URLs beyond what is necessary for immediate processing.</p>
        </Section>

        <Section title="Third-Party Services">
          <p>MediaVault uses yt-dlp to fetch media from third-party platforms. Your URL is sent to the respective platform's servers as part of the normal media fetching process. We are not responsible for those platforms' privacy practices.</p>
        </Section>

        <Section title="Your Rights">
          <p>Since we store no personal data on our servers, there is nothing to delete or export. Your local history can be cleared at any time from the History page. For questions, contact privacy@mediavault.app.</p>
        </Section>
      </div>
    </div>
  );
}
