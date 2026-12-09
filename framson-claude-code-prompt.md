Build the official website for Framson Technologies, a technology business in
Accra, Ghana, with a paid CV builder. This folder holds my brand kit: logo/,
icons/, social/, videos/, thumbnails/, brand.css and content.md. Read them all
before you start.

GOAL
A modern, clean, professional tech website with a 3D feel and smooth animation.
It must (1) bring service enquiries and (2) sell CVs and other paid services.

STACK
Next.js (App Router, latest stable), TypeScript, Tailwind CSS, Motion,
React Three Fiber (home hero only), Postgres (Supabase), Paystack for payments.
Server-side PDF generation. Recommend hosting that allows commercial use and
tell me the monthly costs before choosing.

BRAND
Name: Framson Technologies. Tagline: Build. Automate. Grow.
Line: Your Digital Transformation & Technology Partner.
Colours: navy #02163F, deep navy #07123A, blue #0A66F0, light blue #4AA8FF,
background #F4F8FF, white. Font: Inter.

PAGES
Home, Services, Work, About, Contact, CV Builder, Pricing, Privacy Policy,
Terms, Refund Policy, 404. Header with mobile menu, footer, private admin area.

HOME
Headline: We Build Software That Moves Your Business Forward.
Text: From modern websites to business systems, mobile apps, networking and IT
support, we turn your ideas into digital solutions.
Buttons: "Let's Build Together" (Contact) and "Build your CV" (CV Builder).
3D: floating dashboard, phone and code panels that tilt gently with the mouse.
Then: services, CV builder promo, showreel video, how we work
(Discuss, Plan, Build, Support), contact call-to-action.

SERVICES (full text in content.md)
- Website & Web Apps: videos/2-web-software.mp4
- Custom Software & SaaS: videos/framson-website.mp4
- Mobile Apps: videos/3-mobile-apps.mp4
- Networking & IT Infrastructure: videos/4-networking.mp4
- IT Support & Technology Services: videos/5-it-support.mp4

WORK AND ABOUT
Real projects only. If none are given, say "Case studies coming soon".

CONTACT
WhatsApp: 058 981 6891 (https://wa.me/233589816891)
Phone: 055 077 2264 (tel:+233550772264)
Location: Accra, Ghana
Form: name, service, message. Opens WhatsApp with the message filled in.

CV BUILDER (price: GHS 20 per CV)
- Steps: personal details, summary, education, experience, skills,
  certifications, projects, referees (optional).
- Live preview. At least 3 clean templates that applicant tracking systems can
  read: real text, simple layout.
- Works well on a phone. Autosaves the draft on the user's device.
- Building and previewing are free. Preview is a low-resolution, watermarked
  image. Show the GHS 20 price before the user starts.
- Payment unlocks a clean PDF download.
- The buyer can edit and download that same CV again for 7 days using a secure
  emailed link. No password account in version one.
- No photo, date of birth or ID number required.

PAYMENTS (important)
- Paystack, in GHS, with Mobile Money and cards. Use test keys until I approve.
- Set all prices on the server. Never trust an amount from the browser.
- Unlock only after the server verifies the transaction and checks amount,
  currency and reference. Handle the webhook and check its signature.
- A repeated webhook must not create a second order.
- Never generate the clean PDF before payment is confirmed.
- Keep secret keys in environment variables, never in code or the browser.
- Handle failed, cancelled and pending payments with a clear retry.
- Email a receipt.

OTHER PAID FEATURES
Build in version one:
1. Cover letter builder, same flow as the CV.
2. Professional CV review by a person: upload, pay, receive feedback on WhatsApp
   or email within a stated time.
3. Paid IT support or consultation booking with a deposit.
Plan only, do not build yet:
4. Personal portfolio website package for job seekers and freelancers.
5. Business website starter packages with a deposit.
6. Monthly IT support and website maintenance plans.
Only the CV price (GHS 20) is set. Ask me for every other price and turnaround
time. Hide any product that has no price.

ADMIN
Secure login for me only: orders, payment status, revenue totals, review
requests, bookings, resend download link, mark work as done.

PRIVACY AND SECURITY
- Collect only what is needed. Ask for consent in plain words.
- Delete CV data and uploaded files after 30 days, or sooner on request.
- Private file storage, database access rules, input validation, rate limiting.
- Never log CV contents or secrets.
- Draft the Privacy, Terms and Refund pages and mark them for my legal review.

DESIGN AND ANIMATION
White space, clear hierarchy, rounded cards, soft shadows. Cards lift and tilt
on hover. Subtle fade-in on scroll. Keep the CV form and checkout calm, with no
3D or heavy animation. Use thumbnails as video posters; load videos on play.

QUALITY
- Mobile first: check 360px, 768px and 1440px.
- Lazy-load 3D; show a still version on weak devices and for reduced motion.
- Keyboard accessible, good contrast.
- SEO metadata, sitemap, robots.txt, favicon, share image.
  Domain: www.framsontech.com (not bought yet).
- Lighthouse target on mobile: 90+ performance, accessibility and SEO.
- Test payment success, failure, cancel, duplicate webhook, changed amount and
  expired download link.

RULES
- Do not invent clients, projects, testimonials, statistics, prices, emails or
  guarantees. Never promise that a CV will get someone a job.
- Keep business text, prices and contacts in one easy-to-edit place.
- Do not deploy, buy anything or switch to live payments without asking me.
- Explain things in simple English.

HOW TO WORK
1. First show me the plan, database design, payment flow, folder structure and
   running costs. Wait for my approval.
2. Stage 1: main website. Stage 2: CV builder without payment. Stage 3: Paystack
   in test mode. Stage 4: cover letter, review, booking, admin. Stage 5: security,
   SEO and tests.
3. After each stage, run the build and tests, then tell me what to check.
4. At the end, list what is missing and give me launch steps.
