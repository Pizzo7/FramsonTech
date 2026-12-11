import "server-only";
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Cv, TemplateId } from "@/lib/cv/schema";
import { CV_WATERMARK_TEXT } from "@/lib/cv/watermark";

/**
 * The three CV templates as a real PDF (made on the server).
 * All are single-column with real text (no images, no tables, no columns), so
 * applicant tracking systems (ATS) can read them.
 * `watermark` repeats a faint CV_WATERMARK_TEXT across every page; the clean
 * version is only made after payment is confirmed (Stage 3).
 */

const NAVY = "#0B1B3F";
const BLUE = "#1D4ED8";
const GREY = "#475569";
const LINE = "#E2E8F0";

type Theme = {
  accent: string;
  heading: { color: string; borderColor: string };
  header: "plain" | "band" | "centred";
};

const THEMES: Record<TemplateId, Theme> = {
  clean: { accent: BLUE, heading: { color: BLUE, borderColor: LINE }, header: "plain" },
  modern: { accent: BLUE, heading: { color: BLUE, borderColor: LINE }, header: "band" },
  simple: { accent: "#111111", heading: { color: "#111111", borderColor: "#111111" }, header: "centred" },
};

const s = StyleSheet.create({
  page: { fontFamily: "Helvetica", fontSize: 10, lineHeight: 1.45, color: "#1f2937", paddingBottom: 40 },
  body: { paddingHorizontal: 44 },
  name: { fontFamily: "Helvetica-Bold", fontSize: 22, lineHeight: 1.15 },
  title: { fontSize: 11.5, marginTop: 3 },
  contact: { fontSize: 9, color: GREY, marginTop: 6 },
  section: { marginTop: 14 },
  h2: { fontFamily: "Helvetica-Bold", fontSize: 10, letterSpacing: 1.1, textTransform: "uppercase", paddingBottom: 3, borderBottomWidth: 0.8, marginBottom: 6 },
  entry: { marginBottom: 7 },
  entryHead: { fontFamily: "Helvetica-Bold", fontSize: 10.5 },
  meta: { fontSize: 9, color: GREY, marginTop: 1 },
  bulletRow: { flexDirection: "row", marginTop: 2, paddingRight: 6 },
  bulletDot: { width: 10 },
  bulletText: { flex: 1 },
  watermark: {
    position: "absolute",
    width: 260,
    textAlign: "center",
    fontFamily: "Helvetica-Bold",
    fontSize: 34,
    color: NAVY,
    opacity: 0.07,
    transform: "rotate(-30deg)",
  },
});

/**
 * Where the repeated watermark sits on an A4 page (595 x 842 pt): staggered rows,
 * two words then one in the middle, so every word fits whole inside the page.
 */
const WATERMARK_SPOTS = Array.from({ length: 7 }, (_, row) =>
  (row % 2 ? [167] : [20, 315]).map((left) => ({ top: 70 + row * 115, left })),
).flat();

const join = (...parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join(" · ");
const dates = (a: string, b: string) => [a, b].map((x) => x.trim()).filter(Boolean).join(" – ");

function Section({ title, theme, children }: { title: string; theme: Theme; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      <Text style={[s.h2, theme.heading]} minPresenceAhead={40}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <>
      {items
        .filter((b) => b.trim())
        .map((b, i) => (
          <View key={i} style={s.bulletRow} wrap={false}>
            <Text style={s.bulletDot}>•</Text>
            <Text style={s.bulletText}>{b}</Text>
          </View>
        ))}
    </>
  );
}

export function CvDocument({ cv, template, watermark }: { cv: Cv; template: TemplateId; watermark: boolean }) {
  const t = THEMES[template];
  const p = cv.personal;
  const contact = join(p.location, p.email, p.phone, ...p.links);
  const exp = cv.experience.filter((e) => e.role || e.organisation || e.bullets.some(Boolean));
  const edu = cv.education.filter((e) => e.qualification || e.institution);
  const certs = cv.certifications.filter((c) => c.name);
  const projects = cv.projects.filter((x) => x.name || x.description);
  const referees = cv.referees.filter((r) => r.name);
  const skills = cv.skills.map((x) => x.trim()).filter(Boolean);

  return (
    <Document title={`${p.fullName || "CV"}${watermark ? " (preview)" : ""}`} author={p.fullName || undefined} creator="Framson CV Builder" producer="Framson Technologies">
      <Page size="A4" style={s.page}>
        {/* Header */}
        {t.header === "band" ? (
          <View style={{ backgroundColor: NAVY, paddingHorizontal: 44, paddingTop: 30, paddingBottom: 18 }}>
            <Text style={[s.name, { color: "#ffffff" }]}>{p.fullName || "Your Name"}</Text>
            {p.title ? <Text style={[s.title, { color: "#dbe4ff" }]}>{p.title}</Text> : null}
          </View>
        ) : (
          <View style={[s.body, { paddingTop: 40, alignItems: t.header === "centred" ? "center" : "flex-start" }]}>
            <Text style={[s.name, { color: t.header === "centred" ? "#111111" : NAVY }]}>{p.fullName || "Your Name"}</Text>
            {p.title ? <Text style={[s.title, { color: t.accent }]}>{p.title}</Text> : null}
            {contact ? <Text style={s.contact}>{contact}</Text> : null}
          </View>
        )}

        <View style={[s.body, { paddingTop: t.header === "band" ? 12 : 4 }]}>
          {t.header === "band" && contact ? <Text style={[s.contact, { marginTop: 0 }]}>{contact}</Text> : null}

          {cv.summary ? (
            <Section title="Summary" theme={t}>
              <Text>{cv.summary}</Text>
            </Section>
          ) : null}

          {exp.length > 0 && (
            <Section title="Experience" theme={t}>
              {exp.map((e, i) => (
                <View key={i} style={s.entry}>
                  <Text style={s.entryHead}>
                    {e.role}
                    {e.organisation ? <Text style={{ fontFamily: "Helvetica" }}>{e.role ? `, ${e.organisation}` : e.organisation}</Text> : null}
                  </Text>
                  {join(e.location, dates(e.start, e.end)) ? <Text style={s.meta}>{join(e.location, dates(e.start, e.end))}</Text> : null}
                  <Bullets items={e.bullets} />
                </View>
              ))}
            </Section>
          )}

          {edu.length > 0 && (
            <Section title="Education" theme={t}>
              {edu.map((e, i) => (
                <View key={i} style={s.entry} wrap={false}>
                  <Text style={s.entryHead}>{e.qualification}</Text>
                  {join(e.institution, dates(e.start, e.end)) ? <Text style={s.meta}>{join(e.institution, dates(e.start, e.end))}</Text> : null}
                  {e.details ? <Text style={{ marginTop: 2 }}>{e.details}</Text> : null}
                </View>
              ))}
            </Section>
          )}

          {skills.length > 0 && (
            <Section title="Skills" theme={t}>
              <Text>{skills.join(" · ")}</Text>
            </Section>
          )}

          {certs.length > 0 && (
            <Section title="Certifications" theme={t}>
              {certs.map((c, i) => (
                <Text key={i} style={{ marginBottom: 2 }}>
                  {join(c.name, c.issuer, c.year)}
                </Text>
              ))}
            </Section>
          )}

          {projects.length > 0 && (
            <Section title="Projects" theme={t}>
              {projects.map((x, i) => (
                <View key={i} style={s.entry} wrap={false}>
                  <Text style={s.entryHead}>{x.name}</Text>
                  {x.description ? <Text style={{ marginTop: 1 }}>{x.description}</Text> : null}
                  {x.link ? <Text style={s.meta}>{x.link}</Text> : null}
                </View>
              ))}
            </Section>
          )}

          {(referees.length > 0 || cv.refereesOnRequest) && (
            <Section title="Referees" theme={t}>
              {referees.length > 0 ? (
                referees.map((r, i) => (
                  <Text key={i} style={{ marginBottom: 2 }}>
                    {join(r.name, r.role, r.contact)}
                  </Text>
                ))
              ) : (
                <Text>Available on request.</Text>
              )}
            </Section>
          )}
        </View>

        {/* Preview only: repeated diagonally on every page. The paid PDF passes watermark={false}. */}
        {watermark
          ? WATERMARK_SPOTS.map((spot, i) => (
              <Text key={i} style={[s.watermark, spot]} fixed>
                {CV_WATERMARK_TEXT}
              </Text>
            ))
          : null}
      </Page>
    </Document>
  );
}
