import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { sql } from "~/db";

export const Route = createFileRoute("/")({
  component: Home,
});

/** Core handler logic: validates and stores a contact form submission */
export async function handleSubmitContact(data: {
  name: string;
  email: string;
  message: string;
}) {
  const { name, email, message } = data;

  // Validate
  if (!name?.trim()) return { success: false, error: "Name is required." };
  if (!email?.trim() || !email.includes("@"))
    return { success: false, error: "A valid email is required." };
  if (!message?.trim() || message.trim().length < 10)
    return {
      success: false,
      error: "Message must be at least 10 characters.",
    };

  // Ensure the table exists (idempotent)
  await sql()`
    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Insert the contact
  await sql()`
    INSERT INTO contacts (name, email, message)
    VALUES (${name.trim()}, ${email.trim()}, ${message.trim()})
  `;

  return { success: true };
}

/** Server function: wraps handleSubmitContact for TanStack Start RPC */
export const submitContact = createServerFn().handler(
  async ({
    data,
  }: {
    data: { name: string; email: string; message: string };
  }) => {
    return handleSubmitContact(data);
  },
);

/** Simple SVG icons for the services section */
function ArchitectureIcon() {
  return (
    <svg
      className="h-8 w-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <path d="M6.5 10v4M17.5 10v4M10 6.5h4M10 17.5h4" />
    </svg>
  );
}

function BackendIcon() {
  return (
    <svg
      className="h-8 w-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="20" height="5" rx="1" />
      <rect x="2" y="9" width="20" height="5" rx="1" />
      <rect x="2" y="16" width="20" height="5" rx="1" />
      <circle cx="6" cy="4.5" r="0.75" fill="currentColor" />
      <circle cx="8.5" cy="4.5" r="0.75" fill="currentColor" />
      <circle cx="6" cy="11.5" r="0.75" fill="currentColor" />
      <circle cx="8.5" cy="11.5" r="0.75" fill="currentColor" />
    </svg>
  );
}

function FrontendIcon() {
  return (
    <svg
      className="h-8 w-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="3" width="20" height="15" rx="2" />
      <path d="M2 7h20" />
      <circle cx="12" cy="12" r="2" />
      <path d="M2 18h4l2 3h8l2-3h4" />
    </svg>
  );
}

function TestingIcon() {
  return (
    <svg
      className="h-8 w-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="M7 12l3 3 7-7" />
    </svg>
  );
}

const services = [
  {
    icon: <ArchitectureIcon />,
    title: "Architecture & Design",
    description:
      "System design, data modeling, and technical decisions that set your product up for long-term success — not just the quickest path to a demo.",
  },
  {
    icon: <BackendIcon />,
    title: "Backend Development",
    description:
      "APIs, server-side logic, and third-party integrations built with clean patterns and production-grade reliability from day one.",
  },
  {
    icon: <FrontendIcon />,
    title: "Frontend Development",
    description:
      "Component architecture, responsive UIs, and thoughtful state management that feel fast and work seamlessly across every device.",
  },
  {
    icon: <TestingIcon />,
    title: "Quality & Testing",
    description:
      "Test planning, CI-ready coverage, and edge-case hunting so your team can ship with confidence — not crossed fingers.",
  },
];

const steps = [
  {
    number: 1,
    title: "Spec & Scope",
    description:
      "We start by understanding your product, users, and constraints. Together we define the scope, pick the right stack, and agree on what success looks like.",
  },
  {
    number: 2,
    title: "Build & Review",
    description:
      "We ship incrementally — small, reviewable PRs with tests. Every change is peer-reviewed, and you see real progress from week one.",
  },
  {
    number: 3,
    title: "Ship & Iterate",
    description:
      "We deploy early and often. Your product reaches users fast, and we iterate based on real feedback — not stale specs.",
  },
];

export function Home() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("All fields are required.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitContact({
        data: {
          name: form.name,
          email: form.email,
          message: form.message,
        },
      });
      if (result.success) {
        setSubmitted(true);
      } else {
        setError(result.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh">
      {/* ───────── Hero ───────── */}
      <section className="relative flex min-h-dvh flex-col items-center justify-center px-6 pt-20 pb-24 text-center">
        {/* Subtle background gradient */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100/70 via-white to-white dark:from-indigo-950/40 dark:via-gray-950 dark:to-gray-950" />

        <div className="relative z-10 mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            <span className="text-gray-900 dark:text-white">
              We ship production-quality software
            </span>{" "}
            <span className="text-indigo-600 dark:text-indigo-400">
              — architecture, backend, frontend, and tests —
            </span>{" "}
            <span className="text-gray-900 dark:text-white">
              without the overhead of a larger org.
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-xl text-lg text-gray-600 dark:text-gray-400 sm:text-xl">
            For founders and product teams who need a SaaS product built or extended.
          </p>

          <div className="mt-10">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-300 dark:shadow-indigo-900/30 dark:hover:shadow-indigo-900/50"
            >
              Get in touch
              <svg
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </a>
          </div>

          <p className="mt-8 text-sm text-gray-400 dark:text-gray-500">
            Small team. Clean code. Real results.
          </p>
        </div>
      </section>

      {/* ───────── Services ───────── */}
      <section id="services" className="px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              What we do
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              End-to-end engineering, from architecture to production — every layer
              treated as first-class.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((service) => (
              <div
                key={service.title}
                className="group rounded-2xl border border-gray-200 bg-white p-8 transition-all hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-indigo-800 dark:hover:shadow-indigo-900/20"
              >
                <div className="inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                  {service.icon}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-gray-900 dark:text-white">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Workflow ───────── */}
      <section className="bg-gray-50 px-6 py-24 dark:bg-gray-900/50 sm:py-32">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              How we work
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              A proven process that keeps us aligned and your product moving.
            </p>
          </div>

          <div className="mt-16 flex flex-col items-stretch gap-0 md:flex-row md:gap-0">
            {steps.map((step, i) => (
              <div
                key={step.number}
                className="relative flex flex-1 flex-col items-center text-center md:items-center"
              >
                {/* Connector line between steps (desktop) */}
                {i < steps.length - 1 && (
                  <div className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-gray-300 dark:bg-gray-700 md:block" />
                )}

                {/* Vertical connector (mobile) */}
                {i < steps.length - 1 && (
                  <div className="absolute left-1/2 top-16 h-full w-0.5 -translate-x-1/2 bg-gray-300 dark:bg-gray-700 md:hidden" />
                )}

                {/* Number circle */}
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-xl font-bold text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
                  {step.number}
                </div>

                <h3 className="mt-6 text-lg font-semibold text-gray-900 dark:text-white">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Contact ───────── */}
      <section id="contact" className="px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-2xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Let&apos;s work together
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Tell us about your project. We&apos;ll get back to you within a business
              day.
            </p>
          </div>

          {submitted ? (
            <div className="mt-12 rounded-2xl border border-green-200 bg-green-50 p-8 text-center dark:border-green-900 dark:bg-green-950">
              <svg
                className="mx-auto h-12 w-12 text-green-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                <path d="M7 12l3 3 7-7" />
              </svg>
              <h3 className="mt-4 text-lg font-semibold text-green-800 dark:text-green-300">
                Thanks for reaching out!
              </h3>
              <p className="mt-2 text-green-700 dark:text-green-400">
                We&apos;ll be in touch soon.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-12 space-y-6">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500 dark:focus:border-indigo-400"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500 dark:focus:border-indigo-400"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="mt-2 block w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500 dark:focus:border-indigo-400"
                  placeholder="Tell us about your project..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-indigo-900/30 dark:hover:shadow-indigo-900/50 sm:w-auto sm:px-10"
              >
                {submitting ? "Sending..." : "Send message"}
              </button>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Prefer email?{" "}
                <a
                  href="mailto:hello@solidstack.dev"
                  className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  hello@solidstack.dev
                </a>
              </p>
            </form>
          )}
        </div>
      </section>

      {/* ───────── Footer ───────── */}
      <footer className="border-t border-gray-200 px-6 py-8 dark:border-gray-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-gray-500 dark:text-gray-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} SolidStack Engineering</p>
          <p>
            Built with{" "}
            <a
              href="https://cto.new"
              className="underline underline-offset-2 hover:text-gray-700 dark:hover:text-gray-300"
            >
              cto.new
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
