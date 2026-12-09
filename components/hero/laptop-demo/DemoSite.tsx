import s from "./demo.module.css";

/**
 * EDIT ME: the pretend website shown on the laptop.
 * It is called "Your Business" so nobody mistakes it for a real business.
 * All sizes are in `em`, so it scales with the laptop screen.
 */
const SERVICES = [
  { name: "Online Store", text: "Sell your products online, day and night.", icon: "cart" },
  { name: "Bookings", text: "Let customers book appointments online.", icon: "calendar" },
  { name: "Dashboard", text: "See your sales and numbers at a glance.", icon: "chart" },
] as const;

function MiniIcon({ name }: { name: (typeof SERVICES)[number]["icon"] }) {
  const d = {
    cart: "M3 4h2l2 10h10l2-7H6.5M9 19.5a1 1 0 1 0 0 .01M17 19.5a1 1 0 1 0 0 .01",
    calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    chart: "M4 20V10M10 20V4M16 20v-7M21 20H3",
  }[name];
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function DemoSite() {
  return (
    <div className={s.site}>
      <nav className={s.siteNav}>
        <div className={s.siteInner}>
          <span className={s.siteBrand}>
            <span className={s.siteLogo} />
            Your Business
          </span>
          <span className={s.siteLinks}>
            <span>Home</span>
            <span>Services</span>
            <span>Contact</span>
          </span>
        </div>
      </nav>

      <header className={s.banner}>
        <div className={s.siteInner}>
          <p className={s.bannerKicker}>Welcome</p>
          <p className={s.bannerTitle}>Grow your business online</p>
          <p className={s.bannerText}>Everything your customers need, in one simple website.</p>
          <span className={s.siteButton}>Get started</span>
        </div>
      </header>

      <section className={s.services}>
        <div className={s.siteInner}>
          <p className={s.sectionTitle}>What we offer</p>
          <div className={s.cards}>
            {SERVICES.map((svc) => (
              <div key={svc.name} className={s.card}>
                <span className={s.cardIcon}>
                  <MiniIcon name={svc.icon} />
                </span>
                <p className={s.cardTitle}>{svc.name}</p>
                <p className={s.cardText}>{svc.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={s.contact}>
        <div className={s.siteInner}>
          <p className={s.sectionTitle}>Get in touch</p>
          <div className={s.field}>Your name</div>
          <div className={s.field}>Your message</div>
          <span className={s.siteButton}>Send message</span>
        </div>
      </section>

      <footer className={s.siteFooter}>© Your Business</footer>
    </div>
  );
}
