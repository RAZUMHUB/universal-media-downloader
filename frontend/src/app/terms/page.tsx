import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Terms of Service — MediaVault' };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="font-display font-semibold text-[20px] tracking-tight mb-3">{title}</h2>
      <div className="text-[14px] text-[--text-secondary] leading-[1.75] space-y-3">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="section-container py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-display font-bold text-4xl tracking-tight mb-2">Terms of Service</h1>
        <p className="text-[--text-muted] text-[13px] mb-12">Last updated: January 1, 2025</p>

        <Section title="Acceptable Use">
          <p>MediaVault is provided for personal, non-commercial use only. You may only download content that you have the legal right to access and download under the laws of your jurisdiction.</p>
          <p>You are solely responsible for ensuring that your use of this service complies with all applicable copyright laws and the terms of service of the source platforms.</p>
        </Section>

        <Section title="Prohibited Uses">
          <ul className="list-disc list-inside space-y-2">
            <li>Downloading copyrighted content without the rights holder's permission</li>
            <li>Commercial redistribution of downloaded media</li>
            <li>Automated scraping or bulk downloading</li>
            <li>Circumventing DRM or platform access controls</li>
            <li>Using the service for any illegal purpose</li>
            <li>Attempting to disrupt, overload, or hack our infrastructure</li>
          </ul>
        </Section>

        <Section title="Rate Limits & Fair Use">
          <p>To ensure fair access for all users, API requests are limited to 100 requests per hour per IP address, and downloads are limited to 20 per hour. Violations may result in temporary IP blocks.</p>
        </Section>

        <Section title="Disclaimers">
          <p>The service is provided "as-is" without warranties of any kind. We are not responsible for the availability of third-party content, changes to platform APIs that may break functionality, or any damages arising from use of the service.</p>
          <p>We reserve the right to modify, suspend, or discontinue the service at any time without notice.</p>
        </Section>

        <Section title="Changes to Terms">
          <p>We may update these terms periodically. Continued use of the service after changes constitutes acceptance of the new terms.</p>
          <p>For questions about these terms, contact legal@mediavault.app.</p>
        </Section>
      </div>
    </div>
  );
}
