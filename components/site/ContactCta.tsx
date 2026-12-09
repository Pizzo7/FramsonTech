import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { business } from "@/content/business";
import { isOfferOn } from "@/config/offers";

/**
 * Final call to action: a full-width navy block.
 * Promises a reply time only when the "sameDayReply" offer is switched on in config/offers.ts.
 */
export function ContactCta() {
  const sameDay = isOfferOn("sameDayReply");
  return (
    <section aria-labelledby="cta-title" className="border-b border-white/10 bg-[#0B1B3F] py-14 text-center text-white md:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
        <h2 id="cta-title" className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Tell us what you need.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-[#CBD5E1]">
          Send a message and we will reply with the next steps.{sameDay ? " We reply the same day." : ""}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={business.contact.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Message us on WhatsApp (opens in a new tab)"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn bg-white px-6 py-3 text-[0.95rem] font-semibold text-[#0B1B3F] transition duration-200 hover:-translate-y-px hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <MessageCircle aria-hidden="true" className="h-4 w-4" />
            Message us on WhatsApp
          </a>
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-btn border border-white/50 px-6 py-3 text-[0.95rem] font-semibold text-white transition duration-200 hover:-translate-y-px hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Send an enquiry
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
