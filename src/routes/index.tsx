import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, CalendarDays, Facebook, Instagram, MapPin, Users } from "lucide-react";

import { ContactCta } from "@/components/site/ContactCta";
import { NewsletterSignup } from "@/components/site/NewsletterSignup";
import { Copy } from "@/components/site/Placeholder";
import { Button } from "@/components/ui/button";
import { FEATURED_EVENT_PROGRAM, ORG } from "@/lib/content";

const TITLE = "Wisdom Leadership Initiatives — Developing principled leaders";
const DESC =
  "Wisdom Leadership Initiatives (The Wisdom Place) equips, empowers and deploys leaders who will be agents of positive change in communities and society.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate flex min-h-[34rem] items-end overflow-hidden bg-purple-deep text-white sm:min-h-[38rem]">
        <img
          src="https://images.unsplash.com/photo-1779582994107-c8ceb7a0e3a1?auto=format&fit=crop&fm=jpg&q=85&w=2600"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 z-0 size-full object-cover object-center"
          fetchPriority="high"
          decoding="async"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-[linear-gradient(90deg,rgba(20,16,24,0.88)_0%,rgba(20,16,24,0.68)_58%,rgba(20,16,24,0.28)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-t from-[#141018]/75 via-transparent to-[#141018]/10"
        />
        <div className="container-page relative z-20 w-full py-16 sm:py-20 lg:py-24">
          <p className="eyebrow text-white">{ORG.tagline}</p>
          <h1 className="mt-5 max-w-4xl text-5xl leading-[1.02] font-medium text-white sm:text-6xl lg:text-7xl">
            Developing principled leaders for{" "}
            <em className="text-[#d8c4e7]">positive change.</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
            Wisdom Leadership Initiatives equips, empowers and deploys leaders
            who strengthen their communities and help build a better society.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/programs">
                Explore Programs <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline-inverse">
              <Link to="/about">Learn About WLI</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Upcoming Event Advert */}
      <section aria-labelledby="upcoming-event-heading" className="container-page py-12 sm:py-16">
        <div className="overflow-hidden rounded-xl border border-primary/25 bg-card shadow-[0_24px_60px_-34px_var(--color-purple)] lg:grid lg:grid-cols-12">
          <div className="relative flex flex-col justify-between bg-purple-deep p-8 text-white sm:p-10 lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-purple/25 blur-3xl"
            />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-[0.12em] text-purple-muted uppercase">
                <span className="size-2 rounded-full bg-brand-purple ring-2 ring-white/40" aria-hidden />
                {FEATURED_EVENT_PROGRAM.event.badge}
              </div>
              <h2
                id="upcoming-event-heading"
                className="mt-5 text-3xl leading-[1.08] font-medium text-white sm:text-4xl"
              >
                {FEATURED_EVENT_PROGRAM.event.advertHeadline}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
                {FEATURED_EVENT_PROGRAM.event.advertBody}
              </p>
            </div>
            <div className="relative mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="inverse">
                <Link
                  to="/programs/$slug"
                  params={{ slug: FEATURED_EVENT_PROGRAM.slug }}
                  hash="register"
                >
                  {FEATURED_EVENT_PROGRAM.event.ctaLabel} <ArrowUpRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline-inverse">
                <Link to="/programs/$slug" params={{ slug: FEATURED_EVENT_PROGRAM.slug }}>
                  View Event Details
                </Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-tint p-8 sm:p-10 lg:col-span-5">
            <div>
              <p className="eyebrow">At a glance</p>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      When
                    </dt>
                    <dd className="mt-0.5 font-medium text-purple">
                      <Copy text={FEATURED_EVENT_PROGRAM.event.date} />
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Intended audience
                    </dt>
                    <dd className="mt-0.5 font-medium text-purple">
                      {FEATURED_EVENT_PROGRAM.audience}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      Venue
                    </dt>
                    <dd className="mt-0.5 font-medium text-purple">
                      <Copy text={FEATURED_EVENT_PROGRAM.event.venue} />
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
            <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              {FEATURED_EVENT_PROGRAM.event.registrationNote}
            </p>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="border-y border-border bg-tint">
        <div className="container-page grid gap-8 py-16 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Who we are</p>
          </div>
          <div className="lg:col-span-8">
            <p className="font-display text-2xl leading-snug text-purple sm:text-3xl">
              Wisdom Leadership Initiatives (The Wisdom Place) is a non-profit
              organization focused on developing principled leaders who
              contribute to positive change in their communities and society.
            </p>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-1.5 font-semibold text-primary hover:text-primary-hover hover:underline underline-offset-4"
            >
              More about WLI <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Vision + Mission */}
      <section className="container-page py-16 sm:py-24">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-lg bg-purple-deep p-8 text-purple-foreground sm:p-10 lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-purple-muted uppercase">
              Our vision
            </p>
            <blockquote className="mt-6 font-display text-3xl leading-tight sm:text-4xl">
              “{ORG.vision}”
            </blockquote>
            <div className="mt-10 h-1 w-12 bg-brand-purple" aria-hidden />
          </div>
          <div className="rounded-lg border border-border bg-card p-8 sm:p-10 lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
              Our mission
            </p>
            <ol className="mt-6 space-y-6">
              {ORG.mission.map((m, i) => (
                <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-3">
                  <span className="font-display text-2xl text-primary tabular-nums">
                    0{i + 1}
                  </span>
                  <p className="leading-relaxed text-foreground">{m}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Get involved and stay connected */}
      <section className="container-page pb-16 sm:pb-24">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-lg bg-purple-deep p-8 text-primary-foreground sm:p-10">
            <div>
              <h2 className="text-3xl leading-tight font-medium sm:text-4xl">
                Partner with us
              </h2>
              <p className="mt-4 max-w-md leading-relaxed opacity-90">
                Institutions, partners and supporters: talk to us about helping
                more leaders grow.
              </p>
            </div>
            <Button disabled variant="inverse" className="mt-8 self-start">
              Become a Partner
            </Button>
          </div>
          <div className="rounded-lg border border-border bg-card p-8 sm:p-10">
            <h2 className="text-3xl leading-tight font-medium text-purple sm:text-4xl">
              Stay connected
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
              For enquiries, partnerships and program information, get in touch
              with our team.
            </p>
            <div className="mt-6">
              <ContactCta />
            </div>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {ORG.socials.map((social) => {
                const Icon = social.name === "Instagram" ? Instagram : Facebook;
                return (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary hover:underline"
                  >
                    <Icon className="size-4" aria-hidden />
                    Follow WLI on {social.name}
                  </a>
                );
              })}
            </div>
            <NewsletterSignup compact />
          </div>
        </div>
      </section>
    </>
  );
}
