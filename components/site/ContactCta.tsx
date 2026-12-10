import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { contactInfo } from "@/config/contact";
import { isOfferOn } from "@/config/offers";

/**
 * Final call to action: a navy card inside a light section, so it reads as its
 * own block and does not run into the footer.
 * Promises a reply time only when "sameDayReply" is on in config/offers.ts.
 */
export function ContactCta({
  heading = "Tell us what you need.",
  text = "Send a message and we will reply with the next steps.",
}: {
  heading?: string;
  text?: string;
}) {
  const sameDay = isOfferOn("sameDayReply");
  return (
    <section aria-labelledby="cta-title" className="bg-[#F4F8FF] py-10 lg:py-16">
      <div className="mx-auto w-full max-w-[1100px] px-5 md:px-8">
        <div className="rounded-3xl bg-[#0B1B3F] px-6 py-8 text-center text-white sm:px-10 lg:px-14 lg:py-14">
          <h2 id="cta-title" className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            {heading}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-[#CBD5E1]">
            {text}
            {sameDay ? " We reply the same day." : ""}
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={contactInfo.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Message us on WhatsApp (opens in a new tab)"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn bg-white px-6 py-3 text-[0.95rem] font-semibold text-[#0B1B3F] transition duration-200 hover:-translate-y-px hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              Message us on WhatsApp
            </a>
            <Link
              href="/contact"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-white/50 px-6 py-3 text-[0.95rem] font-semibold text-white transition duration-200 hover:-translate-y-px hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
            >
              Send an enquiry
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
