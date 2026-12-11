import type { Metadata } from "next";
import { business } from "@/content/business";
import { LegalPage, TBC } from "@/components/site/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${business.name} collects, uses and protects your information.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const { contact } = business;
  return (
    <LegalPage title="Privacy Policy">
      <p>
        Last updated: <TBC>date</TBC>
      </p>
      <p>
        This policy explains, in plain words, what information {business.name} (&quot;we&quot;) collects when
        you use this website, why we collect it, and what we do with it. We are based in {business.location}.
      </p>

      <h2>1. What we collect</h2>
      <h3>Contact form</h3>
      <p>
        When you send our contact form, your email address, phone number (if you give one), the service you chose
        and your message are emailed to us through Resend, our email provider. We do not save them in a database
        on this website. We use them only to reply to you. If you message us on WhatsApp instead, WhatsApp&apos;s
        own privacy policy applies.
      </p>
      <h3>CV and cover letter builder</h3>
      <ul>
        <li>While you build and preview, your draft is saved only on your own device (in your browser).</li>
        <li>
          How the AI step uses your CV is explained in <a href="#cv-ai">Your CV and the AI service</a> below.
        </li>
        <li>
          When you pay, we store the content of your CV or cover letter, your email address (to send your receipt
          and download link) and your payment reference and status.
        </li>
        <li>We never ask for a photo, date of birth or national ID number.</li>
      </ul>
      <h3>CV review and bookings</h3>
      <ul>
        <li>For a CV review: the file you upload and how you want us to contact you (WhatsApp or email).</li>
        <li>For a booking: your name, contact details, preferred time and a short description of the problem.</li>
      </ul>
      <h3>Payments</h3>
      <p>
        Payments are processed by Paystack. We do not see or store your full card number or your Mobile Money
        PIN. We receive the payment status, amount, reference and payment method type.
      </p>

      <h2>2. Why we use it</h2>
      <ul>
        <li>To provide the service you paid for and let you download or edit your document.</li>
        <li>To send your receipt and secure download link.</li>
        <li>To contact you about a review or booking you requested.</li>
        <li>To keep financial records required by law.</li>
      </ul>
      <p>We do not sell your information and we do not use it for advertising.</p>

      <h2>3. Who we share it with</h2>
      <p>We only share what is needed with service providers who help us run the website:</p>
      <ul>
        <li>Paystack (payments)</li>
        <li>Anthropic (AI wording suggestions in the CV builder, only after you agree)</li>
        <li>
          Our hosting and database providers <TBC>names to confirm, e.g. Supabase and the hosting company</TBC>
        </li>
        <li>
          Our email sending provider <TBC>name to confirm</TBC>
        </li>
      </ul>

      <h2>4. How long we keep it</h2>
      <ul>
        <li>
          CV and cover letter content, and uploaded CV files, are deleted automatically after 30 days, or sooner if
          you ask us.
        </li>
        <li>
          Order and payment records (without your CV content) are kept for accounting purposes for{" "}
          <TBC>period to confirm</TBC>.
        </li>
      </ul>

      <h2>5. How we protect it</h2>
      <p>
        Your documents are stored encrypted in private storage. Only our server and the business owner can access
        orders. Download links expire after 7 days. We do not record the contents of your CV in our system logs.
      </p>

      <h2>6. Cookies</h2>
      <p>
        We only use what is needed for the website to work, such as saving your draft on your device, counting
        how many AI changes are left for your CV, and keeping the admin signed in. We do not use advertising cookies.
      </p>

      <h2>7. Your rights</h2>
      <p>
        You can ask us to show you, correct or delete the information we hold about you. Ghana&apos;s Data
        Protection Act, 2012 (Act 843) gives you these rights. <TBC>Confirm registration with the Data Protection
        Commission</TBC>
      </p>

      <h2>8. Contact us</h2>
      <p>
        WhatsApp: <a href={contact.whatsapp.href}>{contact.whatsapp.display}</a>
        <br />
        Phone: <a href={contact.phone.href}>{contact.phone.display}</a>
        <br />
        Email: {contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : <TBC>email to add</TBC>}
      </p>

      <h2>9. Changes</h2>
      <p>If we change this policy, we will update this page and the date at the top.</p>

      <h2 id="cv-ai" className="scroll-mt-28">
        10. Your CV and the AI service
      </h2>
      <p>
        When you use our CV builder, you upload your CV. We read the text from your file in order to build and
        improve your CV. We do not keep your uploaded file.
      </p>
      <p>
        To improve the wording, we send the text of your CV, and any changes you ask for in the chat, to Anthropic,
        a company that provides the AI service we use. Anthropic processes this text only to return the improved
        version to us. We do not send your payment details to Anthropic.
      </p>
      {/* Left out until payments are built (Stage 3): "We keep a record of your payment (the payment reference,
          amount and time) so we can give you your download." There is no payment record yet. */}
      <p>
        Your draft is saved on your own device. We do not sell your information, and we do not share your CV with
        anyone else.
      </p>
      <p>
        {/* TODO(owner): link "privacy and commercial terms" to Anthropic's current privacy page once checked. */}
        Anthropic&apos;s own handling of this data is described in its privacy and commercial terms.
      </p>
      <p>
        You can ask us to delete your information at any time by writing to{" "}
        <a href="mailto:framsontechnologies@gmail.com">framsontechnologies@gmail.com</a>.
      </p>
    </LegalPage>
  );
}
