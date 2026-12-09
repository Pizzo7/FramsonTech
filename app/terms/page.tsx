import type { Metadata } from "next";
import Link from "next/link";
import { business, getProduct, formatGhs } from "@/content/business";
import { LegalPage, TBC } from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms for using the ${business.name} website and paid services.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  const cv = getProduct("cv")!;
  return (
    <LegalPage title="Terms of Service">
      <p>
        Last updated: <TBC>date</TBC>
      </p>
      <p>
        These terms apply when you use the {business.name} website and its paid services. By using the site or
        buying a service, you agree to them.
      </p>

      <h2>1. Who we are</h2>
      <p>
        {business.name} is a technology business based in {business.location}.{" "}
        <TBC>registered business name and registration number</TBC>
      </p>

      <h2>2. CV and cover letter builder</h2>
      <ul>
        <li>Building and previewing your document is free.</li>
        <li>
          The price is shown before you start ({formatGhs(cv.priceGhs!)} per CV). Paying unlocks a clean PDF
          download.
        </li>
        <li>
          After payment you receive a secure link by email. You can use it to edit and download the same document
          again for 7 days.
        </li>
        <li>You are responsible for making sure the information in your document is true and accurate.</li>
        <li>
          A well-presented CV can help, but we do not promise that it will get you an interview or a job.
        </li>
      </ul>

      <h2>3. CV review and bookings</h2>
      <p>
        Turnaround times and deposit terms are shown on each service page before you pay.{" "}
        <TBC>details to add once prices are set</TBC>
      </p>

      <h2>4. Payments</h2>
      <p>
        Payments are made in Ghana cedis (GHS) through Paystack using Mobile Money or card. A purchase is only
        complete when we have confirmed the payment with Paystack. Refunds are covered in our{" "}
        <Link href="/refund-policy">Refund Policy</Link>.
      </p>

      <h2>5. Your content</h2>
      <p>
        You own the content you put in your CV or cover letter. You give us permission to store and process it
        only so we can provide the service. The templates and website design belong to {business.name}.
      </p>

      <h2>6. Fair use</h2>
      <ul>
        <li>Do not try to break, overload or get around the payment system.</li>
        <li>Do not upload files that contain viruses or that you do not have the right to share.</li>
        <li>Do not share your private download link with others.</li>
      </ul>

      <h2>7. Liability</h2>
      <p>
        We provide our services with reasonable care and skill. <TBC>limitation of liability wording for legal
        review</TBC>
      </p>

      <h2>8. Law</h2>
      <p>These terms are governed by the laws of the Republic of Ghana.</p>

      <h2>9. Changes</h2>
      <p>We may update these terms. The version on this page at the time you buy is the one that applies.</p>
    </LegalPage>
  );
}
