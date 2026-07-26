import { describe, it, expect, mock } from "bun:test";

// Mock the ~/db module before importing the route
mock.module("~/db", () => {
  const tagFn = (_strings: TemplateStringsArray, ..._values: unknown[]) =>
    Promise.resolve([]);
  return {
    sql: () => tagFn,
  };
});

import { handleSubmitContact } from "../routes/index";

describe("handleSubmitContact", () => {
  describe("validation", () => {
    it("returns success for a valid submission", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "alice@example.com",
        message: "Hello, I'd like to discuss a project.",
      });
      expect(result).toEqual({ success: true });
    });

    it("rejects empty name", async () => {
      const result = await handleSubmitContact({
        name: "",
        email: "alice@example.com",
        message: "Hello, I'd like to discuss a project.",
      });
      expect(result).toEqual({
        success: false,
        error: "Name is required.",
      });
    });

    it("rejects whitespace-only name", async () => {
      const result = await handleSubmitContact({
        name: "   ",
        email: "alice@example.com",
        message: "Hello, I'd like to discuss a project.",
      });
      expect(result).toEqual({
        success: false,
        error: "Name is required.",
      });
    });

    it("rejects missing email", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "",
        message: "Hello, I'd like to discuss a project.",
      });
      expect(result).toEqual({
        success: false,
        error: "A valid email is required.",
      });
    });

    it("rejects email without @ sign", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "alice-at-example.com",
        message: "Hello, I'd like to discuss a project.",
      });
      expect(result).toEqual({
        success: false,
        error: "A valid email is required.",
      });
    });

    it("rejects whitespace-only email", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "   ",
        message: "Hello, I'd like to discuss a project.",
      });
      expect(result).toEqual({
        success: false,
        error: "A valid email is required.",
      });
    });

    it("rejects message shorter than 10 characters", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "alice@example.com",
        message: "Short",
      });
      expect(result).toEqual({
        success: false,
        error: "Message must be at least 10 characters.",
      });
    });

    it("rejects exactly 9 character message", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "alice@example.com",
        message: "123456789",
      });
      expect(result).toEqual({
        success: false,
        error: "Message must be at least 10 characters.",
      });
    });

    it("accepts exactly 10 character message", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "alice@example.com",
        message: "1234567890",
      });
      expect(result).toEqual({ success: true });
    });

    it("rejects empty message", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "alice@example.com",
        message: "",
      });
      expect(result).toEqual({
        success: false,
        error: "Message must be at least 10 characters.",
      });
    });

    it("rejects whitespace-only message", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "alice@example.com",
        message: "          ", // 10 spaces — trimmed to 0
      });
      expect(result).toEqual({
        success: false,
        error: "Message must be at least 10 characters.",
      });
    });

    it("trims whitespace from inputs before insert", async () => {
      const result = await handleSubmitContact({
        name: "  Alice  ",
        email: "  alice@example.com  ",
        message: "  Hello, I'd like to discuss a project.  ",
      });
      expect(result).toEqual({ success: true });
    });

    it("rejects when all fields are missing", async () => {
      const result = await handleSubmitContact({
        name: "",
        email: "",
        message: "",
      });
      // Name validation fires first
      expect(result).toEqual({
        success: false,
        error: "Name is required.",
      });
    });

    it("validates name before email (order check)", async () => {
      const result = await handleSubmitContact({
        name: "",
        email: "not-an-email",
        message: "Short",
      });
      // Name error fires first
      expect(result).toEqual({
        success: false,
        error: "Name is required.",
      });
    });

    it("validates email before message (order check)", async () => {
      const result = await handleSubmitContact({
        name: "Alice",
        email: "bad",
        message: "Short",
      });
      // Email error fires before message error
      expect(result).toEqual({
        success: false,
        error: "A valid email is required.",
      });
    });
  });

  describe("integration: database calls", () => {
    it("calls sql() for CREATE TABLE and INSERT on valid submission", async () => {
      let callCount = 0;
      const tagFn = (_strings: TemplateStringsArray, ..._values: unknown[]) => {
        callCount++;
        return Promise.resolve([]);
      };

      mock.module("~/db", () => ({
        sql: () => tagFn,
      }));

      // Re-import to pick up the new mock
      const { handleSubmitContact: freshHandler } = await import(
        "../routes/index"
      );

      await freshHandler({
        name: "Bob",
        email: "bob@test.com",
        message: "Hello world, this is a test message.",
      });

      expect(callCount).toBe(2); // CREATE TABLE + INSERT
    });

    it("does NOT call sql() when validation fails", async () => {
      let callCount = 0;
      const tagFn = (_strings: TemplateStringsArray, ..._values: unknown[]) => {
        callCount++;
        return Promise.resolve([]);
      };

      mock.module("~/db", () => ({
        sql: () => tagFn,
      }));

      const { handleSubmitContact: freshHandler } = await import(
        "../routes/index"
      );

      await freshHandler({
        name: "",
        email: "bob@test.com",
        message: "Hello world, this is a test message.",
      });

      expect(callCount).toBe(0); // No DB calls on validation failure
    });
  });
});
