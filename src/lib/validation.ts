export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[+()\-\s\d]{7,20}$/;

export function validateEmail(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (v.length > 254 || !EMAIL_RE.test(v)) return "Enter a valid email address, like name@example.com.";
  return undefined;
}

export function validatePhone(value: string, { required = false } = {}): string | undefined {
  const phone = value.trim();
  if (!phone) return required ? "Enter a phone or WhatsApp number." : undefined;
  if (!PHONE_RE.test(phone))
    return required ? "Enter a valid phone number." : "Enter a valid phone number, or leave this blank.";
  return undefined;
}

export type ContactValues = { name: string; email: string; phone: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.name.trim();
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  const phoneError = validatePhone(values.phone);
  if (phoneError) errors.phone = phoneError;

  const message = values.message.trim();
  if (!message) errors.message = "Enter a message.";
  else if (message.length < 10) errors.message = "Message must be at least 10 characters.";
  else if (message.length > 2000) errors.message = "Message must be 2,000 characters or fewer.";

  return errors;
}

export const GENDERS = ["Female", "Male", "Prefer not to say"] as const;

export const ATTENDANCE_MODES = ["physical", "virtual"] as const;
export type AttendanceMode = (typeof ATTENDANCE_MODES)[number];

export const CLASS_LEVELS = [
  "JSS 1 – JSS 3",
  "SS 1",
  "SS 2",
  "SS 3",
  "Recent Secondary Graduate",
  "Other",
] as const;

export type EventRegistrationValues = {
  fullName: string;
  gender: string;
  age: string;
  email: string;
  phone: string;
  school: string;
  classLevel: string;
  attendanceMode: string;
  address: string;
  notes: string;
};
export type EventRegistrationErrors = Partial<Record<keyof EventRegistrationValues, string>>;

export function validateEventRegistration(values: EventRegistrationValues): EventRegistrationErrors {
  const errors: EventRegistrationErrors = {};

  const fullName = values.fullName.trim();
  if (!fullName) errors.fullName = "Enter the participant's full name.";
  else if (fullName.length > 100) errors.fullName = "Full name must be 100 characters or fewer.";

  if (!GENDERS.includes(values.gender as (typeof GENDERS)[number])) {
    errors.gender = "Select a gender.";
  }

  const ageRaw = values.age.trim();
  if (!ageRaw) {
    errors.age = "Enter the participant's age.";
  } else if (!/^\d+$/.test(ageRaw)) {
    errors.age = "Enter age as a whole number.";
  } else {
    const ageNum = Number(ageRaw);
    if (ageNum < 5 || ageNum > 99) errors.age = "Enter a valid age between 5 and 99.";
  }

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  const phoneError = validatePhone(values.phone, { required: true });
  if (phoneError) errors.phone = phoneError;

  const school = values.school.trim();
  if (!school) errors.school = "Enter the school or organization name.";
  else if (school.length > 120) errors.school = "School name must be 120 characters or fewer.";

  if (!CLASS_LEVELS.includes(values.classLevel as (typeof CLASS_LEVELS)[number])) {
    errors.classLevel = "Select a class or grade level.";
  }

  if (!ATTENDANCE_MODES.includes(values.attendanceMode as AttendanceMode)) {
    errors.attendanceMode = "Select how you will attend.";
  }

  const address = values.address.trim();
  if (!address) errors.address = "Enter a residential address.";
  else if (address.length < 5) errors.address = "Enter a complete address (at least 5 characters).";
  else if (address.length > 250) errors.address = "Address must be 250 characters or fewer.";

  const notes = values.notes.trim();
  if (notes.length > 1000) errors.notes = "Notes must be 1,000 characters or fewer.";

  return errors;
}
