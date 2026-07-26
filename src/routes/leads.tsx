import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { sql } from "~/db";

/** Core handler: fetch all leads from the contacts table */
export async function handleGetLeads() {
  try {
    const rows = await sql()`
      SELECT id, name, email, message, created_at
      FROM contacts
      ORDER BY created_at DESC
    `;
    return {
      leads: rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        message: r.message,
        created_at: String(r.created_at),
      })),
    };
  } catch (err) {
    if (err instanceof Error && err.message.includes("DATABASE_URL")) {
      throw new Error(
        "DATABASE_URL is not set — connect a database to view leads.",
      );
    }
    throw err;
  }
}

/** Server function: wraps handleGetLeads for TanStack Start RPC */
export const getLeads = createServerFn().handler(async () => {
  return handleGetLeads();
});

export type Lead = {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function truncateMessage(msg: string, maxLen = 100) {
  if (msg.length <= maxLen) return msg;
  return msg.substring(0, maxLen) + "\u2026";
}

export const Route = createFileRoute("/leads")({
  head: () => ({
    meta: [{ title: "Leads — SolidStack Engineering" }],
  }),
  component: Leads,
});

export function Leads() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeads()
      .then((result) => {
        setLeads(result.leads);
      })
      .catch((err) => {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to load leads. Please try again later.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-dvh">
      {/* Header */}
      <header className="border-b border-gray-200 dark:border-gray-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a
            href="/"
            className="text-lg font-bold text-gray-900 dark:text-white"
          >
            SolidStack Engineering
          </a>
          <a
            href="/leads"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Leads
          </a>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Leads
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Contact form submissions from the landing page.
          </p>
        </div>

        {loading && (
          <div className="py-12 text-center text-gray-500 dark:text-gray-400">
            Loading leads…
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center dark:border-amber-900 dark:bg-amber-950">
            <p className="text-amber-800 dark:text-amber-300">{error}</p>
          </div>
        )}

        {!loading && !error && leads && leads.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-12 text-center dark:border-gray-800 dark:bg-gray-900/50">
            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
              No leads yet.
            </p>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">
              When someone fills out the contact form, they&apos;ll appear here.
            </p>
          </div>
        )}

        {!loading && !error && leads && leads.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
                  <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300">
                    Name
                  </th>
                  <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300">
                    Email
                  </th>
                  <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300">
                    Message
                  </th>
                  <th className="px-6 py-4 font-semibold text-gray-700 dark:text-gray-300">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="bg-white transition-colors hover:bg-gray-50 dark:bg-gray-950 dark:hover:bg-gray-900/50"
                  >
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      {lead.name}
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                      {lead.email}
                    </td>
                    <td className="max-w-xs px-6 py-4 text-gray-600 dark:text-gray-400">
                      {truncateMessage(lead.message)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-gray-500 dark:text-gray-500">
                      {formatDate(lead.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
