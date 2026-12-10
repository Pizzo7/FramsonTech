import Link from "next/link";
import { business } from "@/content/business";
import { footerColumns, footerLegal } from "@/config/footer";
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
          <Wordmark variant="footer" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">{business.line}</p>
          <p className="mt-3 text-sm font-semibold text-white">{business.tagline}</p>
        </div>

        {footerColumns.map((column) => (
          <div key={column.heading}>
            <h2 className="text-sm font-semibold text-white">{column.heading}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {column.links
                .filter((link) => link.show !== false)
                .map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}

        <div className="md:pr-20 xl:pr-0">
          <h2 className="text-sm font-semibold text-white">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={contact.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-2 transition hover:text-white"
              >
                <Icon name="whatsapp" className="mt-0.5 h-4 w-4 shrink-0 text-white/60" />
                <span>
                  <span className="block text-xs text-white/60">WhatsApp</span>{" "}
                  <span className="block whitespace-nowrap">{contact.whatsapp.display}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={contact.phone.href} className="inline-flex items-start gap-2 transition hover:text-white">
                <Icon name="phone" className="mt-0.5 h-4 w-4 shrink-0 text-white/60" />
                <span>
                  <span className="block text-xs text-white/60">Phone</span>{" "}
                  <span className="block whitespace-nowrap">{contact.phone.display}</span>
                </span>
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
        {/* Below 1024px the space underneath keeps the floating buttons (Menu on the left,
            chat on the right) off these links. */}
        <Container className="flex flex-col gap-3 pt-2 pb-[calc(88px+env(safe-area-inset-bottom,0px))] text-xs sm:flex-row sm:items-center sm:justify-between lg:pb-6">
          <p className="pr-20 sm:pr-0">
            © {YEAR} {business.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 pr-20 xl:pr-0">
            {footerLegal.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  );
}
