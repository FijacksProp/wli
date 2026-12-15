import { createFileRoute, Link, notFound, useRouterState } from "@tanstack/react-router";
import { ArrowDown, ArrowLeft, CalendarDays, Check, Mail, MapPin } from "lucide-react";
import { useEffect } from "react";

import { ProgramCard } from "@/components/site/blocks";
import { EventRegistrationForm } from "@/components/site/EventRegistrationForm";
import { Copy, ImagePlaceholder } from "@/components/site/Placeholder";
import { Button } from "@/components/ui/button";
import { getProgram, PROGRAMS } from "@/lib/content";
import { scrollToElement } from "@/lib/utils";

function scrollToRegistrationForm() {
  scrollToElement("register");
}

export const Route = createFileRoute("/programs/$slug")({
  loader: ({ params }) => {
    const program = getProgram(params.slug);
    if (!program) throw notFound();
    return { program };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Program not found — WLI" }, { name: "robots", content: "noindex" }] };
    const { program } = loaderData;
    const title = `${program.name} — Wisdom Leadership Initiatives`;
    const desc = program.confirmed ? program.summary : `${program.name}, a program of Wisdom Leadership Initiatives.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProgramDetail,
});

function ProgramDetail() {
  const { program } = Route.useLoaderData();
  const others = PROGRAMS.filter((p) => p.slug !== program.slug && p.confirmed).slice(0, 2);
  const event = program.event;
  const hash = useRouterState({ select: (state) => state.location.hash });

  useEffect(() => {
    if (!event || hash !== "register") return;
    const timer = window.setTimeout(scrollToRegistrationForm, 320);
    return () => window.clearTimeout(timer);
  }, [event, hash]);

  const hasHeroImage = Boolean(event?.heroImage);

  return (
    <>
      <section
        className={
          hasHeroImage
            ? "relative isolate overflow-hidden border-b border-border bg-purple-deep text-white"
            : "border-b border-border bg-tint"
        }
      >
        {event?.heroImage && (
          <>
            <img
              src={event.heroImage}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 z-0 size-full object-cover object-center"
              fetchPriority="high"
              decoding="async"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-10 bg-[linear-gradient(90deg,rgba(20,16,24,0.92)_0%,rgba(20,16,24,0.78)_55%,rgba(20,16,24,0.52)_100%)]"
            />
          </>
        )}
        <div className="container-page relative z-20 py-10 sm:py-14">
          <Link
            to="/programs"
            className={
              hasHeroImage
                ? "inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-purple-muted hover:text-white hover:underline underline-offset-4"
                : "inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover hover:underline underline-offset-4"
            }
          >
            <ArrowLeft className="size-4" aria-hidden /> All programs
          </Link>
          <div className="mt-6 grid items-end gap-10 lg:grid-cols-12">
            <div className={hasHeroImage ? "lg:col-span-9" : "lg:col-span-7"}>
              <p className={hasHeroImage ? "eyebrow text-white" : "eyebrow"}>
                <Copy text={program.format} />
              </p>
              <h1
                className={
                  hasHeroImage
                    ? "mt-4 text-4xl leading-[1.05] font-medium text-white sm:text-5xl lg:text-6xl"
                    : "mt-4 text-4xl leading-[1.05] font-medium text-purple sm:text-5xl lg:text-6xl"
                }
              >
                {program.name}
                {program.short && (
                  <span className={hasHeroImage ? "text-purple-muted" : "text-muted-foreground"}>
                    {" "}
                    ({program.short})
                  </span>
                )}
              </h1>
              <p
                className={
                  hasHeroImage
                    ? "mt-6 max-w-xl text-lg leading-relaxed text-white/85"
                    : "mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
                }
              >
                <Copy text={program.summary} />
              </p>
              {event && (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    size="lg"
                    variant={hasHeroImage ? "inverse" : "default"}
                    onClick={scrollToRegistrationForm}
                  >
                    {event.ctaLabel} <ArrowDown />
                  </Button>
                  <span
                    className={
                      hasHeroImage
                        ? "inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-xs"
                        : "inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium text-purple"
                    }
                  >
                    <CalendarDays
                      className={hasHeroImage ? "size-4 text-purple-muted" : "size-4 text-primary"}
                      aria-hidden
                    />
                    {event.month} · {event.venue}
                  </span>
                </div>
              )}
            </div>
            {!hasHeroImage && (
              <div className="lg:col-span-5">
                <ImagePlaceholder tone="purple" label={program.photoLabel} className="aspect-[16/10] w-full" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-page grid gap-12 py-16 sm:py-20 lg:grid-cols-12">
        <div className="space-y-14 lg:col-span-8">
          <div>
            <h2 className="text-3xl font-medium text-purple">Overview</h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-foreground/85">
              {program.overview.map((p, i) => (
                <p key={i}>
                  <Copy text={p} />
                </p>
              ))}
            </div>
          </div>

          {event && (
            <div className="rounded-xl border border-border bg-tint p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="eyebrow">{event.badge}</p>
                <span className="text-xs font-medium text-muted-foreground">
                  Details updated as confirmed
                </span>
              </div>
              <h2 className="mt-3 text-3xl font-medium text-purple">Event schedule & details</h2>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-card p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    <CalendarDays className="size-4 text-primary" aria-hidden /> Date
                  </dt>
                  <dd className="mt-2 font-medium text-purple">
                    {event.date}
                  </dd>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                  <dt className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    <MapPin className="size-4 text-primary" aria-hidden /> Venue
                  </dt>
                  <dd className="mt-2 font-medium text-purple">
                    {event.venue}
                  </dd>
                </div>
              </dl>

              {event.highlights.length > 0 && (
                <div className="mt-6 border-t border-border pt-6">
                  <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    Programme highlights
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-foreground/85">
                    {event.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="relative mt-4 overflow-hidden rounded-lg border border-border bg-card/80 px-4 py-3">
                    <p
                      aria-hidden="true"
                      className="select-none text-sm text-muted-foreground blur-[3px]"
                    >
                      Keynote Speakers · Panelists · Session Timetable · Partner Schools
                    </p>
                    <div className="absolute inset-0 flex items-center justify-center bg-card/55 backdrop-blur-[1px]">
                      <span className="rounded-full border border-primary/25 bg-tint px-3 py-1 text-xs font-semibold text-primary">
                        {event.comingSoonLabel}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <h2 className="text-3xl font-medium text-purple">What participants can expect</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {program.expect.map((e) => (
                <li key={e} className="flex gap-3 rounded-lg border border-border bg-card p-5">
                  <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  <span className="leading-relaxed">
                    <Copy text={e} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {event && (
            <EventRegistrationForm
              eventSlug={program.slug}
              eventName={program.name}
              eventMonth={event.month}
              registrationNote={event.registrationNote}
            />
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="space-y-6 rounded-lg border border-border bg-card p-7 lg:sticky lg:top-28">
            <dl className="space-y-5">
              {event && (
                <>
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Event date
                    </dt>
                    <dd className="mt-1.5 text-base font-medium text-purple">
                      <Copy text={event.date} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Venue
                    </dt>
                    <dd className="mt-1.5 text-base font-medium text-purple">
                      <Copy text={event.venue} />
                    </dd>
                  </div>
                </>
              )}
              <div>
                <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Intended audience</dt>
                <dd className="mt-1.5 text-lg font-medium text-purple">
                  <Copy text={program.audience} />
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Format</dt>
                <dd className="mt-1.5 text-lg font-medium text-purple">
                  <Copy text={program.format} />
                </dd>
              </div>
            </dl>
            <div className="border-t border-border pt-6">
              {event ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Ready to attend or register a student for {event.month}?
                  </p>
                  <Button type="button" size="lg" className="mt-4 w-full" onClick={scrollToRegistrationForm}>
                    <CalendarDays /> {event.ctaLabel}
                  </Button>
                  <Button asChild variant="outline" className="mt-3 w-full">
                    <Link to="/contact">
                      <Mail /> Enquiries & sponsorships
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    Want to take part, refer someone or support this program?
                  </p>
                  <Button asChild size="lg" className="mt-4 w-full">
                    <Link to="/contact">
                      <Mail /> Contact us to learn more
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </aside>
      </section>

      {others.length > 0 && (
        <section className="border-t border-border bg-tint py-16 sm:py-20">
          <div className="container-page">
            <h2 className="text-3xl font-medium text-purple">Other programs</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {others.map((p) => (
                <ProgramCard key={p.slug} program={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
