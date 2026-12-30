import { createFileRoute, Link, notFound, useRouterState } from "@tanstack/react-router";
import { ArrowDown, ArrowLeft, CalendarDays, Check, Clock, Mail, MapPin, Maximize2, Mic2 } from "lucide-react";
import { useEffect, useState } from "react";

import { ProgramCard } from "@/components/site/blocks";
import { EventRegistrationForm } from "@/components/site/EventRegistrationForm";
import { Copy, ImagePlaceholder } from "@/components/site/Placeholder";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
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
  const [flyerOpen, setFlyerOpen] = useState(false);

  useEffect(() => {
    if (!event || hash !== "register") return;
    const timer = window.setTimeout(scrollToRegistrationForm, 320);
    return () => window.clearTimeout(timer);
  }, [event, hash]);

  const hasFlyer = Boolean(event?.flyerImage);

  return (
    <>
      <section
        className={
          hasFlyer
            ? "relative isolate overflow-hidden border-b border-border bg-[#03123d] text-white"
            : "border-b border-border bg-tint"
        }
      >
        {event?.flyerImage && (
          <>
            <img
              src={event.flyerImage}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 size-full scale-110 object-cover object-center opacity-25 blur-2xl"
              decoding="async"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_78%_40%,rgba(14,94,218,0.36),transparent_55%),linear-gradient(120deg,rgba(2,11,44,0.90)_0%,rgba(5,28,88,0.80)_55%,rgba(3,16,58,0.74)_100%)]"
            />
          </>
        )}
        <div className="container-page relative z-20 py-10 sm:py-14">
          <Link
            to="/programs"
            className={
              hasFlyer
                ? "inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#b9d4ff] hover:text-white hover:underline underline-offset-4"
                : "inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover hover:underline underline-offset-4"
            }
          >
            <ArrowLeft className="size-4" aria-hidden /> All programs
          </Link>
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className={hasFlyer ? "eyebrow text-[#b9d4ff] before:bg-[#4d94ff]" : "eyebrow"}>
                <Copy text={program.format} />
              </p>
              <h1
                className={
                  hasFlyer
                    ? "mt-4 text-4xl leading-[1.05] font-medium text-white sm:text-5xl lg:text-6xl"
                    : "mt-4 text-4xl leading-[1.05] font-medium text-purple sm:text-5xl lg:text-6xl"
                }
              >
                {program.name}
                {program.short && (
                  <span className={hasFlyer ? "text-[#b9d4ff]" : "text-muted-foreground"}>
                    {" "}
                    ({program.short})
                  </span>
                )}
              </h1>
              <p
                className={
                  hasFlyer
                    ? "mt-6 max-w-xl text-lg leading-relaxed text-white/85"
                    : "mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground"
                }
              >
                <Copy text={program.summary} />
              </p>
              {event?.tagline && (
                <blockquote className="mt-5 max-w-xl border-l-2 border-[#4d94ff] pl-4 font-display text-lg italic text-[#d8e7ff]">
                  “{event.tagline}”
                </blockquote>
              )}
              {event && (
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    size="lg"
                    variant={hasFlyer ? "inverse" : "default"}
                    onClick={scrollToRegistrationForm}
                  >
                    {event.ctaLabel} <ArrowDown />
                  </Button>
                  <span
                    className={
                      hasFlyer
                        ? "inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-xs"
                        : "inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium text-purple"
                    }
                  >
                    <CalendarDays
                      className={hasFlyer ? "size-4 text-[#b9d4ff]" : "size-4 text-primary"}
                      aria-hidden
                    />
                    {event.date} · {event.time}
                  </span>
                </div>
              )}
            </div>
            <div className="lg:col-span-5">
              {event?.flyerImage ? (
                <button
                  type="button"
                  onClick={() => setFlyerOpen(true)}
                  aria-label="View full-size conference flyer"
                  className="group relative mx-auto block w-full max-w-sm overflow-hidden rounded-xl border border-white/20 bg-black/25 p-1.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <img
                    src={event.flyerImage}
                    alt={`${program.name} official flyer — 27th January 2027, 10:00 AM Prompt at Hillcity Hall, Graceland Tanke, Ilorin`}
                    className="h-auto w-full rounded-lg object-contain"
                    fetchPriority="high"
                    decoding="async"
                  />
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs transition-colors group-hover:bg-primary">
                    <Maximize2 className="size-3.5" aria-hidden /> View flyer
                  </span>
                </button>
              ) : (
                <ImagePlaceholder tone="purple" label={program.photoLabel} className="aspect-[16/10] w-full" />
              )}
            </div>
          </div>
        </div>
      </section>

      {event?.flyerImage && (
        <Dialog open={flyerOpen} onOpenChange={setFlyerOpen}>
          <DialogContent className="max-w-xl border-border bg-purple-deep p-2 text-white sm:p-3">
            <DialogTitle className="sr-only">{program.name} official flyer</DialogTitle>
            <img
              src={event.flyerImage}
              alt={`${program.name} official flyer`}
              className="max-h-[85vh] w-full rounded-md object-contain"
            />
          </DialogContent>
        </Dialog>
      )}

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
              <p className="eyebrow">{event.badge}</p>
              <h2 className="mt-3 text-3xl font-medium text-purple">Event schedule & details</h2>
              <dl className="mt-6 grid gap-4 sm:grid-cols-3">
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
                    <Clock className="size-4 text-primary" aria-hidden /> Time
                  </dt>
                  <dd className="mt-2 font-medium text-purple">
                    {event.time}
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

              {event.speakers.length > 0 && (
                <div className="mt-6 border-t border-border pt-6">
                  <h3 className="flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    <Mic2 className="size-3.5 text-primary" aria-hidden /> Speakers
                  </h3>
                  <ul className="mt-3 grid gap-4 sm:grid-cols-3">
                    {event.speakers.map((speaker) => (
                      <li
                        key={speaker.name}
                        className="overflow-hidden rounded-lg border border-border bg-card"
                      >
                        <div className="aspect-[4/5] w-full overflow-hidden bg-tint">
                          <img
                            src={speaker.photo}
                            alt={speaker.name}
                            className="size-full object-cover object-top"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <div className="p-4">
                          <p className="font-display text-lg leading-snug font-medium text-purple">
                            {speaker.name}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {speaker.role}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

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
              physicalSeatLimit={event.physicalSeatLimit}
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
                      Time
                    </dt>
                    <dd className="mt-1.5 text-base font-medium text-purple">
                      {event.time}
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
              {!event && (
                <div>
                  <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Intended audience</dt>
                  <dd className="mt-1.5 text-lg font-medium text-purple">
                    <Copy text={program.audience} />
                  </dd>
                </div>
              )}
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
