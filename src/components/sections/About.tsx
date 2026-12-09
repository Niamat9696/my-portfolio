import { getAbout, getNavigation, getProcess } from "@/lib/content";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { DownloadCvButton } from "@/components/ui/DownloadCvButton";

export function About() {
  const about = getAbout();
  const navigation = getNavigation();
  const process = getProcess();

  return (
    <section id="about" className="scroll-mt-24 py-14 sm:py-24 lg:py-32">
      <Container>
        <Reveal>
          <SectionHeading label={about.sectionLabel} heading={about.heading} />
        </Reveal>

        <div className="mt-10 grid gap-10 sm:mt-14 sm:gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20">
          <Reveal delay={0.1} className="lg:pl-12">
            {about.paragraphs[0] && (
              <div className="relative border-l-2 border-primary pl-5 sm:pl-7">
                <span className="absolute -left-[5px] top-0 h-2 w-2 rounded-full bg-gradient-logo-dot shadow-[0_0_0_5px_rgba(124,58,237,0.1)]" aria-hidden="true" />
                <p className="max-w-[62ch] text-lg font-medium leading-8 text-foreground sm:text-xl sm:leading-9">
                  {about.paragraphs[0]}
                </p>
              </div>
            )}

            <div className="mt-9 grid gap-7 border-t border-white/8 pt-8 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {about.paragraphs.slice(1).map((paragraph, index) => (
                <div key={paragraph}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gradient-logo">
                    {index === 0 ? "Across the stack" : "Built for the long term"}
                  </p>
                  <p className="mt-3 max-w-[58ch] text-base leading-7 text-foreground-secondary">
                    {paragraph}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-9 flex items-center gap-4">
              <DownloadCvButton
                label={navigation.downloadCvLabel}
                startedLabel={navigation.downloadCvStartedLabel}
                variant="secondary"
              />
            </div>
          </Reveal>

          <Reveal delay={0.2} className="lg:pt-2">
            <div className="surface-grid relative overflow-hidden rounded-2xl border border-white/10 bg-card/75 p-6 shadow-[0_24px_80px_-48px_rgba(34,211,238,0.45)] sm:p-8">
              <div className="absolute right-0 top-0 h-24 w-24 bg-accent/5 blur-3xl" aria-hidden="true" />
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gradient-logo">
                How I work
              </p>
              <ul className="mt-6">
                {process.steps.map((step) => (
                  <li key={step.number} className="flex items-start gap-4 border-t border-white/8 py-4 first:border-0 first:pt-0 last:pb-0">
                    <span className="mt-0.5 font-mono text-[10px] text-gradient-logo">{step.number}</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{step.title}</p>
                      <p className="mt-1 text-sm leading-6 text-foreground-secondary">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
