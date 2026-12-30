import { AlertCircle, CalendarCheck2, CheckCircle2, Mail } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ORG } from "@/lib/content";
import {
  isCrmConfigured,
  isEventPhysicalAvailable,
  submitEventRegistration,
  type EventAttendanceMode,
} from "@/lib/crm-api";
import { cn } from "@/lib/utils";
import {
  CLASS_LEVELS,
  GENDERS,
  validateEventRegistration,
  type EventRegistrationErrors,
  type EventRegistrationValues,
} from "@/lib/validation";

const MIN_SUBMIT_DELAY_MS = 2500;

const EMPTY: EventRegistrationValues = {
  fullName: "",
  gender: "",
  age: "",
  email: "",
  phone: "",
  school: "",
  classLevel: "",
  attendanceMode: "",
  address: "",
  notes: "",
};

const selectClassName =
  "flex h-12 w-full rounded-md border border-input bg-card px-4 py-2 text-base text-foreground transition-colors hover:border-muted-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/25 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/20 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60";

function formatAttendanceLabel(mode: string) {
  return mode === "physical" ? "Physical" : "Virtual";
}

function formatRegistrationMessage(
  eventName: string,
  eventMonth: string,
  values: EventRegistrationValues,
) {
  const lines = [
    `[Event Registration: ${eventName} — ${eventMonth}]`,
    `Attendance: ${formatAttendanceLabel(values.attendanceMode)}`,
    `Gender: ${values.gender}`,
    `Age: ${values.age.trim()}`,
    `School / Organization: ${values.school.trim()}`,
    `Class / Grade Level: ${values.classLevel}`,
    `Address: ${values.address.trim()}`,
  ];
  const notes = values.notes.trim();
  if (notes) lines.push(`Notes / Expectations: ${notes}`);
  return lines.join("\n").slice(0, 2000);
}

export function EventRegistrationForm({
  eventSlug,
  eventName,
  eventMonth,
  registrationNote,
  physicalSeatLimit,
}: {
  eventSlug: string;
  eventName: string;
  eventMonth: string;
  registrationNote: string;
  physicalSeatLimit?: number | undefined;
}) {
  const [values, setValues] = useState<EventRegistrationValues>(EMPTY);
  const [errors, setErrors] = useState<EventRegistrationErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof EventRegistrationValues, boolean>>
  >({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [submittedLive, setSubmittedLive] = useState(false);
  const [submittedMode, setSubmittedMode] =
    useState<EventAttendanceMode>("virtual");
  const [showSummary, setShowSummary] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [physicalAvailable, setPhysicalAvailable] = useState<boolean | null>(
    () => {
      if (!physicalSeatLimit) return false;
      return isCrmConfigured ? null : true;
    },
  );
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const formLoadedAtRef = useRef<number>(Date.now());

  const refreshPhysicalAvailability = useCallback(async () => {
    if (!physicalSeatLimit) {
      setPhysicalAvailable(false);
      return;
    }
    if (!isCrmConfigured) {
      setPhysicalAvailable(true);
      return;
    }
    const available = await isEventPhysicalAvailable(
      eventSlug,
      physicalSeatLimit,
    );
    setPhysicalAvailable(available);
    if (!available) {
      setValues((prev) =>
        prev.attendanceMode === "virtual"
          ? prev
          : { ...prev, attendanceMode: "virtual" },
      );
      setErrors((prev) => {
        if (!prev.attendanceMode) return prev;
        const next = { ...prev };
        delete next.attendanceMode;
        return next;
      });
    }
  }, [eventSlug, physicalSeatLimit]);

  useEffect(() => {
    let active = true;
    if (!physicalSeatLimit) {
      setPhysicalAvailable(false);
      return;
    }
    if (!isCrmConfigured) {
      setPhysicalAvailable(true);
      return;
    }
    isEventPhysicalAvailable(eventSlug, physicalSeatLimit).then((available) => {
      if (!active) return;
      setPhysicalAvailable(available);
      if (!available) {
        setValues((prev) => ({ ...prev, attendanceMode: "virtual" }));
      }
    });
    return () => {
      active = false;
    };
  }, [eventSlug, physicalSeatLimit]);

  const showAttendanceDropdown =
    Boolean(physicalSeatLimit) && physicalAvailable === true;

  const normalizeValues = (raw: EventRegistrationValues) =>
    showAttendanceDropdown ? raw : { ...raw, attendanceMode: "virtual" };

  const update = (key: keyof EventRegistrationValues, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (touched[key] || errors[key]) {
      setErrors(validateEventRegistration(normalizeValues(next)));
    }
  };

  const blur = (key: keyof EventRegistrationValues) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    const all = validateEventRegistration(normalizeValues(values));
    setErrors((prev) => ({ ...prev, [key]: all[key] }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveValues = normalizeValues(values);
    const all = validateEventRegistration(effectiveValues);
    setErrors(all);
    setTouched({
      fullName: true,
      gender: true,
      age: true,
      email: true,
      phone: true,
      school: true,
      classLevel: true,
      attendanceMode: true,
      address: true,
      notes: true,
    });
    if (Object.keys(all).length) {
      setShowSummary(true);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    const mode: EventAttendanceMode =
      effectiveValues.attendanceMode === "physical" ? "physical" : "virtual";

    // Zero-friction bot guard: quietly acknowledge honeypot or instant submits without storing.
    if (
      honeypot.trim() !== "" ||
      Date.now() - formLoadedAtRef.current < MIN_SUBMIT_DELAY_MS
    ) {
      setSubmittedMode(mode);
      setSubmittedLive(isCrmConfigured);
      setStatus("done");
      requestAnimationFrame(() => doneRef.current?.focus());
      return;
    }

    setShowSummary(false);
    setSubmitError("");
    setStatus("sending");

    if (!isCrmConfigured) {
      setSubmittedMode(mode);
      setSubmittedLive(false);
      setStatus("done");
      requestAnimationFrame(() => doneRef.current?.focus());
      return;
    }

    try {
      await submitEventRegistration({
        event_slug: eventSlug,
        event_name: eventName,
        full_name: effectiveValues.fullName.trim(),
        gender: effectiveValues.gender,
        age: Number(effectiveValues.age.trim()),
        email: effectiveValues.email.trim(),
        phone: effectiveValues.phone.trim(),
        school: effectiveValues.school.trim(),
        class_level: effectiveValues.classLevel,
        attendance_mode: mode,
        address: effectiveValues.address.trim(),
        notes: effectiveValues.notes.trim(),
      });
      setSubmittedMode(mode);
      setSubmittedLive(true);
      setStatus("done");
      void refreshPhysicalAvailability();
      requestAnimationFrame(() => doneRef.current?.focus());
    } catch (error) {
      setStatus("idle");
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We could not submit your registration right now. Please try again or email WLI directly.",
      );
    }
  };

  const errorList = (
    Object.keys(errors) as (keyof EventRegistrationValues)[]
  ).filter((k) => errors[k]);

  const effectiveForMailto = normalizeValues(values);
  const mailtoBody = encodeURIComponent(
    `${formatRegistrationMessage(
      eventName,
      eventMonth,
      effectiveForMailto,
    )}\nParticipant Name: ${values.fullName.trim()}\nEmail: ${values.email.trim()}\nPhone: ${values.phone.trim()}`,
  );
  const mailtoSubject = encodeURIComponent(
    `Registration: ${eventName} (${eventMonth})`,
  );

  return (
    <div
      id="register"
      className="scroll-mt-28 rounded-xl border border-border bg-card p-6 shadow-[0_24px_60px_-34px_var(--color-purple)] sm:p-10"
    >
      {status === "done" ? (
        <div
          ref={doneRef}
          tabIndex={-1}
          role="status"
          className="py-4 text-center focus:outline-none"
        >
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="size-7" aria-hidden />
          </span>
          <p className="mt-5 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            {submittedLive
              ? "Registration received"
              : "Registration preview ready"}
          </p>
          <h3 className="mt-2 text-3xl font-medium text-purple">
            Thank you, {values.fullName.trim().split(" ")[0]}.
          </h3>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
            {submittedLive
              ? submittedMode === "physical"
                ? `Your physical attendance registration for ${eventName} (${eventMonth}) has been received. Further details will be sent to ${values.email.trim()}.`
                : `Your virtual attendance registration for ${eventName} (${eventMonth}) has been received. Joining details will be sent to ${values.email.trim()}.`
              : `Your details for ${eventName} (${eventMonth}) have been validated in this preview. Because no live registration backend is connected in this environment, please send your registration email below so our team can confirm your seat.`}
          </p>

          <dl className="mx-auto mt-6 grid max-w-lg gap-3 rounded-lg border border-border bg-tint p-5 text-left text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Participant
              </dt>
              <dd className="mt-1 font-medium text-purple">
                {values.fullName.trim()}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Attendance
              </dt>
              <dd className="mt-1 font-medium text-purple">
                {formatAttendanceLabel(submittedMode)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Gender · Age
              </dt>
              <dd className="mt-1 font-medium text-purple">
                {values.gender} · {values.age.trim()}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Class level
              </dt>
              <dd className="mt-1 font-medium text-purple">
                {values.classLevel}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                School / Organization
              </dt>
              <dd className="mt-1 font-medium text-purple">
                {values.school.trim()}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Address
              </dt>
              <dd className="mt-1 font-medium text-purple">
                {values.address.trim()}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {!submittedLive && (
              <Button asChild size="lg">
                <a
                  href={`mailto:${ORG.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                >
                  <Mail /> Send via email
                </a>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setValues(
                  physicalAvailable === false
                    ? { ...EMPTY, attendanceMode: "virtual" }
                    : EMPTY,
                );
                setErrors({});
                setTouched({});
                setHoneypot("");
                setSubmitError("");
                formLoadedAtRef.current = Date.now();
                setStatus("idle");
                void refreshPhysicalAvailability();
              }}
            >
              Register another participant
            </Button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit}>
          <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="eyebrow">Conference registration</p>
              <h2 className="mt-3 text-3xl font-medium text-purple">
                Register for {eventName}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {registrationNote}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-primary/25 bg-tint px-3.5 py-1.5 text-xs font-semibold text-primary">
              <CalendarCheck2 className="size-3.5" aria-hidden />
              {eventMonth}
            </span>
          </div>

          <p className="mt-5 text-sm text-muted-foreground">
            Fields marked{" "}
            <span className="font-semibold text-destructive">*</span> are
            required.
          </p>

          {submitError && (
            <p
              role="alert"
              className="mt-4 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              {submitError}{" "}
              <a
                href={`mailto:${ORG.email}`}
                className="font-semibold underline"
              >
                Email WLI directly
              </a>
              .
            </p>
          )}

          {showSummary && errorList.length > 0 && (
            <div
              ref={summaryRef}
              tabIndex={-1}
              role="alert"
              className="mt-6 rounded-md border border-destructive/40 bg-destructive/5 p-4 focus:outline-2 focus:outline-destructive"
            >
              <p className="flex items-center gap-2 font-semibold text-destructive">
                <AlertCircle className="size-4" aria-hidden /> Please fix{" "}
                {errorList.length}{" "}
                {errorList.length === 1 ? "problem" : "problems"}:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-6 text-sm">
                {errorList.map((k) => (
                  <li key={k}>
                    <a
                      href={`#reg-${k}`}
                      className="underline underline-offset-2 hover:no-underline"
                    >
                      {errors[k]}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
            aria-hidden="true"
          >
            <label htmlFor="reg-website">Leave this field empty</label>
            <input
              id="reg-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            <Field
              id="fullName"
              label="Participant full name"
              required
              error={errors.fullName}
              className="sm:col-span-2"
            >
              <Input
                id="reg-fullName"
                autoComplete="name"
                placeholder="e.g. Chidi Okafor"
                value={values.fullName}
                onChange={(e) => update("fullName", e.target.value)}
                onBlur={() => blur("fullName")}
                aria-invalid={!!errors.fullName}
                aria-required
                aria-describedby={
                  errors.fullName ? "reg-fullName-err" : undefined
                }
              />
            </Field>

            <Field id="gender" label="Gender" required error={errors.gender}>
              <select
                id="reg-gender"
                value={values.gender}
                onChange={(e) => update("gender", e.target.value)}
                onBlur={() => blur("gender")}
                aria-invalid={!!errors.gender}
                aria-required
                aria-describedby={errors.gender ? "reg-gender-err" : undefined}
                className={cn(
                  selectClassName,
                  !values.gender && "text-muted-foreground",
                )}
              >
                <option value="">Select gender…</option>
                {GENDERS.map((gender) => (
                  <option
                    key={gender}
                    value={gender}
                    className="text-foreground"
                  >
                    {gender}
                  </option>
                ))}
              </select>
            </Field>

            <Field id="age" label="Age" required error={errors.age}>
              <Input
                id="reg-age"
                type="number"
                inputMode="numeric"
                min={5}
                max={99}
                placeholder="e.g. 15"
                value={values.age}
                onChange={(e) => update("age", e.target.value)}
                onBlur={() => blur("age")}
                aria-invalid={!!errors.age}
                aria-required
                aria-describedby={errors.age ? "reg-age-err" : undefined}
              />
            </Field>

            <Field
              id="email"
              label="Email address"
              hint="For schedule & venue updates"
              required
              error={errors.email}
            >
              <Input
                id="reg-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={values.email}
                onChange={(e) => update("email", e.target.value)}
                onBlur={() => blur("email")}
                aria-invalid={!!errors.email}
                aria-required
                aria-describedby={
                  errors.email ? "reg-email-err" : "reg-email-hint"
                }
              />
            </Field>

            <Field
              id="phone"
              label="Phone / WhatsApp number"
              required
              error={errors.phone}
            >
              <Input
                id="reg-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+234 800 000 0000"
                value={values.phone}
                onChange={(e) => update("phone", e.target.value)}
                onBlur={() => blur("phone")}
                aria-invalid={!!errors.phone}
                aria-required
                aria-describedby={errors.phone ? "reg-phone-err" : undefined}
              />
            </Field>

            <Field
              id="school"
              label="School or organization"
              required
              error={errors.school}
            >
              <Input
                id="reg-school"
                placeholder="Secondary school name"
                value={values.school}
                onChange={(e) => update("school", e.target.value)}
                onBlur={() => blur("school")}
                aria-invalid={!!errors.school}
                aria-required
                aria-describedby={errors.school ? "reg-school-err" : undefined}
              />
            </Field>

            <Field
              id="classLevel"
              label="Class / grade level"
              required
              error={errors.classLevel}
            >
              <select
                id="reg-classLevel"
                value={values.classLevel}
                onChange={(e) => update("classLevel", e.target.value)}
                onBlur={() => blur("classLevel")}
                aria-invalid={!!errors.classLevel}
                aria-required
                aria-describedby={
                  errors.classLevel ? "reg-classLevel-err" : undefined
                }
                className={cn(
                  selectClassName,
                  !values.classLevel && "text-muted-foreground",
                )}
              >
                <option value="">Select class level…</option>
                {CLASS_LEVELS.map((level) => (
                  <option key={level} value={level} className="text-foreground">
                    {level}
                  </option>
                ))}
              </select>
            </Field>

            {showAttendanceDropdown && (
              <Field
                id="attendanceMode"
                label="Attendance"
                required
                error={errors.attendanceMode}
                className="sm:col-span-2"
              >
                <select
                  id="reg-attendanceMode"
                  value={values.attendanceMode}
                  onChange={(e) => update("attendanceMode", e.target.value)}
                  onBlur={() => blur("attendanceMode")}
                  aria-invalid={!!errors.attendanceMode}
                  aria-required
                  aria-describedby={
                    errors.attendanceMode
                      ? "reg-attendanceMode-err"
                      : undefined
                  }
                  className={cn(
                    selectClassName,
                    !values.attendanceMode && "text-muted-foreground",
                  )}
                >
                  <option value="">Select how you will attend…</option>
                  <option value="physical" className="text-foreground">
                    Physical (In person)
                  </option>
                  <option value="virtual" className="text-foreground">
                    Virtual (Online)
                  </option>
                </select>
              </Field>
            )}

            <Field
              id="address"
              label="Address"
              required
              error={errors.address}
              className="sm:col-span-2"
            >
              <Input
                id="reg-address"
                autoComplete="street-address"
                placeholder="Street, area, and city"
                value={values.address}
                onChange={(e) => update("address", e.target.value)}
                onBlur={() => blur("address")}
                aria-invalid={!!errors.address}
                aria-required
                aria-describedby={
                  errors.address ? "reg-address-err" : undefined
                }
              />
            </Field>

            <Field
              id="notes"
              label="Questions or expectations"
              hint="Optional"
              error={errors.notes}
              className="sm:col-span-2"
            >
              <Textarea
                id="reg-notes"
                rows={4}
                placeholder="Share any questions, group attendance notes, or what you hope to gain from the conference."
                value={values.notes}
                onChange={(e) => update("notes", e.target.value)}
                onBlur={() => blur("notes")}
                aria-invalid={!!errors.notes}
                aria-describedby={
                  errors.notes ? "reg-notes-err" : "reg-notes-hint"
                }
              />
            </Field>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="submit"
              size="lg"
              disabled={status === "sending"}
              className="sm:min-w-52"
            >
              {status === "sending"
                ? "Submitting registration…"
                : "Complete registration"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Need to register a school group?{" "}
              <a
                href={`mailto:${ORG.email}?subject=${encodeURIComponent(`Group registration: ${eventName}`)}`}
                className="font-semibold text-primary hover:underline"
              >
                Email our team
              </a>
              .
            </p>
          </div>
        </form>
      )}
    </div>
  );
}

function Field({
  id,
  label,
  required,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string | undefined;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label
        htmlFor={`reg-${id}`}
        className="flex flex-wrap items-baseline gap-2 text-sm font-semibold text-foreground"
      >
        {label}
        {required && (
          <>
            <span aria-hidden className="text-destructive">
              *
            </span>
            <span className="sr-only">(required)</span>
          </>
        )}
        {hint && (
          <span
            id={`reg-${id}-hint`}
            className="text-xs font-normal text-muted-foreground"
          >
            {hint}
          </span>
        )}
      </label>
      <div className="mt-2">{children}</div>
      {error && (
        <p
          id={`reg-${id}-err`}
          className="mt-2 flex items-center gap-1.5 text-sm font-medium text-destructive"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden /> {error}
        </p>
      )}
    </div>
  );
}
