import type { Metadata } from "next";
import { business } from "@/content/business";
import { LegalPage, TBC } from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `When and how you can get a refund from ${business.name}.`,
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPage() {
  const { contact } = business;
  return (
    <LegalPage title="Refund Policy">
      <p>
        Last updated: <TBC>date</TBC>
      </p>
      <p>
        You can build and preview your CV or cover letter for free before paying, so you can check it first.
        Because the download is unlocked as soon as payment is confirmed, we generally do not refund digital
        documents once paid for, except in the cases below.
      </p>

      <h2>1. When we will fix the problem or refund you</h2>
      <ul>
        <li>You were charged but could not download your document because of a fault on our side.</li>
        <li>You were charged twice for the same order. We refund the extra payment.</li>
        <li>
          We could not deliver a paid CV review within the time stated when you paid.{" "}
          <TBC>confirm: full refund or partial</TBC>
        </li>
      </ul>

      <h2>2. Booking deposits</h2>
      <p>
        <TBC>cancellation rules for IT support and consultation deposits, e.g. notice period</TBC>
      </p>

      <h2>3. How to ask for a refund</h2>
      <p>
        Message us on WhatsApp at <a href={contact.whatsapp.href}>{contact.whatsapp.display}</a> or call{" "}
        <a href={contact.phone.href}>{contact.phone.display}</a>. Please include your payment reference (it is in
        your receipt email).
      </p>

      <h2>4. How refunds are paid</h2>
      <p>
        Approved refunds are sent back to the original payment method through Paystack. Timing depends on your bank
        or Mobile Money provider. <TBC>typical time to confirm</TBC>
      </p>
    </LegalPage>
  );
}
