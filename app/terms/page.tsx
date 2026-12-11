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

      <h2 id="cv-builder-terms" className="scroll-mt-28">
        10. CV Builder Terms
      </h2>
      <p>Last updated: December 2026</p>

      <h3>1. What the service is</h3>
      <p>
        The Framson CV Builder helps you build a CV. You upload your CV or type your details, and the tool suggests
        clearer wording. The suggestions are made automatically. They are not professional career advice, and we do
        not promise that a CV will get you an interview or a job.
      </p>

      <h3>2. Your CV, your responsibility</h3>
      <p>
        You must only upload your own CV, or a CV you have permission to use. You must check the final CV before
        you download or send it, and make sure that everything in it is true and correct. The automatic suggestions
        can contain mistakes. Framson Technologies is not responsible for errors in a CV that you download or use.
      </p>

      <h3>3. Price and payment</h3>
      <p>
        {/* The price comes from the same config value as the payment amount (content/business.ts). */}
        Building and previewing your CV are free. Downloading the PDF costs {formatGhs(cv.priceGhs!)} for one CV,
        paid before you download it. Payments are handled by our payment provider, Paystack. We do not see or keep
        your card or mobile money details.
      </p>

      <h3>4. Refunds</h3>
      <p>
        If your payment was taken but you could not download your CV, contact us within 7 days, using the{" "}
        <Link href="/contact">contact form</Link> on our website or by writing to{" "}
        <a href="mailto:framsontechnologies@gmail.com">framsontechnologies@gmail.com</a>. Please include your payment
        reference. We will fix the problem or refund you. We do not give refunds after a CV has been downloaded
        successfully.
      </p>

      <h3>5. Your information</h3>
      <p>
        We handle your CV and your details as described in our <Link href="/privacy#cv-ai">Privacy Policy</Link>.
        This includes sending the text of your CV to our AI provider, Anthropic, which improves the wording by
        following Framson Technologies&apos; professional, ATS-friendly CV templates and rules.
      </p>

      <h3>6. Fair use</h3>
      <p>
        You must not misuse the service. This includes trying to overload it, to break it, to use it for something
        other than CV building, or to upload content that is illegal or that belongs to someone else. We may limit
        or block use that does this. The number of AI changes per CV is limited.
      </p>

      <h3>7. Availability and changes</h3>
      <p>
        We work to keep the service running, but it may sometimes be unavailable. We may change the service, the
        price or these terms. The terms and price that applied when you paid are the ones that apply to your
        payment. We will post the date of the latest update at the top of this page.
      </p>

      <h3>8. Ownership</h3>
      <p>
        Your CV and its content belong to you. The CV Builder, its designs, templates and software belong to
        Framson Technologies, and you may not copy or resell them.
      </p>

      <h3>9. Limit of responsibility</h3>
      <p>
        To the extent the law allows, our responsibility for any problem with the service is limited to the amount
        you paid for it.
      </p>

      <h3>10. Law and contact</h3>
      <p>
        These terms are governed by the laws of Ghana. Questions:{" "}
        <a href="mailto:framsontechnologies@gmail.com">framsontechnologies@gmail.com</a>.
      </p>
    </LegalPage>
  );
}
