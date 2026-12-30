import { describe, expect, it } from "vitest";

import {
  validateContact,
  validateEmail,
  validateEventRegistration,
} from "@/lib/validation";

const valid = { name: "Ada", email: "ada@example.com", phone: "", message: "Hello there, WLI." };
const validRegistration = {
  fullName: "Chidi Okafor",
  gender: "Male",
  age: "16",
  email: "chidi@example.com",
  phone: "+234 803 123 4567",
  school: "Kings College Lagos",
  classLevel: "SS 2",
  attendanceMode: "physical",
  address: "14 Adeola Odeku Street, Victoria Island, Lagos",
  notes: "",
};

describe("contact form rules", () => {
  it("requires name, email and message", () => {
    const errors = validateContact({ name: " ", email: "", phone: "", message: "" });
    expect(Object.keys(errors).sort()).toEqual(["email", "message", "name"]);
  });

  it("treats phone as optional", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("rejects a malformed phone when one is given", () => {
    expect(validateContact({ ...valid, phone: "call me" }).phone).toBeDefined();
  });

  it("rejects messages shorter than 10 characters", () => {
    expect(validateContact({ ...valid, message: "Hi" }).message).toBeDefined();
  });
});

describe("email rule", () => {
  it("rejects an address without a domain", () => {
    expect(validateEmail("ada@")).toBeDefined();
  });

  it("accepts a normal address", () => {
    expect(validateEmail("ada@example.com")).toBeUndefined();
  });
});

describe("event registration rules", () => {
  it("requires fullName, gender, age, email, phone, school, classLevel, attendanceMode and address", () => {
    const errors = validateEventRegistration({
      fullName: " ",
      gender: "",
      age: "",
      email: "",
      phone: "",
      school: "",
      classLevel: "",
      attendanceMode: "",
      address: "",
      notes: "",
    });
    expect(Object.keys(errors).sort()).toEqual([
      "address",
      "age",
      "attendanceMode",
      "classLevel",
      "email",
      "fullName",
      "gender",
      "phone",
      "school",
    ]);
  });

  it("accepts a valid registration for both physical and virtual modes", () => {
    expect(validateEventRegistration(validRegistration)).toEqual({});
    expect(
      validateEventRegistration({ ...validRegistration, attendanceMode: "virtual" }),
    ).toEqual({});
  });

  it("rejects invalid phone numbers, gender, attendanceMode, and out-of-range age", () => {
    const errors = validateEventRegistration({
      ...validRegistration,
      phone: "abc",
      gender: "Unknown",
      attendanceMode: "hybrid",
      age: "3",
    });
    expect(errors.phone).toBeDefined();
    expect(errors.gender).toBeDefined();
    expect(errors.attendanceMode).toBeDefined();
    expect(errors.age).toBeDefined();
  });

  it("rejects notes exceeding 1,000 characters", () => {
    expect(
      validateEventRegistration({ ...validRegistration, notes: "a".repeat(1001) }).notes,
    ).toBeDefined();
  });
});
