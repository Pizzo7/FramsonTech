import Link from "next/link";
import { business, services, nav, visibleProducts } from "@/content/business";
import { Wordmark } from "@/components/site/Wordmark";
import { Icon } from "@/components/ui/Icon";
import { Container } from "@/components/ui/Section";
import { bundlePromo, bundleLinkLabel } from "@/config/bundle-promo";

/**
 * Year for the copyright line. Worked out once when the site is built, so it is
 * not an "unstable value" during prerendering; it updates on every deploy.
 */
const YEAR = new Date().getFullYear();

export function Footer() {
  const { contact } = business;
  return (
    <footer className="bg-navy-deep text-white/75 [&_a:focus-visible]:outline-white">
      <Container className="grid gap-10 pt-10 pb-8 md:grid-cols-2 md:pt-14 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Wordmark tone="light" size="lg" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">{business.line}</p>
          <p className="mt-3 text-sm font-semibold text-white">{business.tagline}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Services</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services#${s.slug}`} className="transition hover:text-white">
                  {s.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">Company</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
            {visibleProducts.map((p) => (
              <li key={p.id}>
                <Link href={p.href} className="transition hover:text-white">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:pr-20 xl:pr-0">
          <h2 className="text-sm font-semibold text-white">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={contact.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-white"
              >
                <Icon name="whatsapp" className="h-4 w-4 text-white/60" />
                WhatsApp {contact.whatsapp.display}
              </a>
            </li>
            <li>
              <a href={contact.phone.href} className="inline-flex items-center gap-2 transition hover:text-white">
                <Icon name="phone" className="h-4 w-4 text-white/60" />
                {contact.phone.display}
              </a>
            </li>
            {contact.email && (
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <Icon name="mail" className="h-4 w-4 text-white/60" />
                  {contact.email}
                </a>
              </li>
            )}
            <li className="inline-flex items-center gap-2">
              <Icon name="pin" className="h-4 w-4 text-white/60" />
              {business.location}
            </li>
          </ul>
          {business.socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-3 text-sm">
              {business.socials.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          {bundlePromo.enabled && (
            <>
              <h2 className="mt-8 text-sm font-semibold text-white">{bundlePromo.footer.heading}</h2>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a
                    href={bundlePromo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={bundleLinkLabel(bundlePromo.footer.link)}
                    className="inline-flex items-center gap-1.5 transition hover:text-white"
                  >
                    {bundlePromo.footer.link}
                    <Icon name="external" className="h-3.5 w-3.5 text-white/60" />
                  </a>
                </li>
              </ul>
            </>
          )}
        </div>
      </Container>

      <div>
        {/* The fixed chat and back-to-top buttons sit bottom-right, so this row keeps
            clear of them with padding on the right instead of empty space below. */}
        <Container className="flex flex-col gap-3 pt-2 pb-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="pr-20 sm:pr-0">
            © {YEAR} {business.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 pr-20 xl:pr-0">
            <li>
              <Link href="/privacy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="hover:text-white">
                Refund Policy
              </Link>
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
