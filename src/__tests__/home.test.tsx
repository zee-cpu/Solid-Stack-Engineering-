import { describe, it, expect } from "bun:test";
import { renderToString } from "react-dom/server";
import { Home } from "../routes/index";

describe("Home page component (SSR HTML structure)", () => {
  const html = renderToString(<Home />);

  it("renders the hero heading", () => {
    expect(html).toContain("We ship production-quality software");
  });

  it("renders the services section heading", () => {
    expect(html).toContain("What we do");
  });

  it("renders the workflow section heading", () => {
    expect(html).toContain("How we work");
  });

  it("renders the contact section heading", () => {
    // React renderToString escapes the apostrophe as &#x27;
    expect(html).toContain("Let&#x27;s work together");
  });

  it("renders the footer with company name", () => {
    // Footer has "SolidStack Engineering" in the copyright
    expect(html).toContain("SolidStack Engineering");
  });

  it("renders the name input with correct id", () => {
    expect(html).toContain('id="name"');
  });

  it("renders the email input with correct id", () => {
    expect(html).toContain('id="email"');
  });

  it("renders the message textarea with correct id", () => {
    expect(html).toContain('id="message"');
  });

  it("renders a submit button", () => {
    expect(html).toContain("Send message");
  });

  it("renders the CTA link to the contact section", () => {
    expect(html).toContain("Get in touch");
  });

  it("renders service cards", () => {
    expect(html).toContain("Architecture &amp; Design");
    expect(html).toContain("Backend Development");
    expect(html).toContain("Frontend Development");
    expect(html).toContain("Quality &amp; Testing");
  });

  it("renders workflow steps", () => {
    expect(html).toContain("Spec &amp; Scope");
    expect(html).toContain("Build &amp; Review");
    expect(html).toContain("Ship &amp; Iterate");
  });

  it("renders the contact email alternative", () => {
    expect(html).toContain("hello@solidstack.dev");
  });
});
