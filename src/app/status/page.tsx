import { runChecks, type CheckState } from "@/lib/server/status";

// Always run the checks on request; never cache them.
export const dynamic = "force-dynamic";

const STYLES: Record<CheckState, { dot: string; label: string }> = {
  ok: { dot: "bg-emerald-500", label: "OK" },
  warn: { dot: "bg-amber-500", label: "Attention" },
  fail: { dot: "bg-red-500", label: "Problem" },
};

export default async function StatusPage() {
  const checks = await runChecks();
  const failing = checks.filter((c) => c.state === "fail").length;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Status</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Checks the configuration, the database and the Gemini key. Secret values are never shown.
      </p>

      <p
        className={`mt-4 rounded-md px-3 py-2 text-sm ${
          failing === 0
            ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
            : "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"
        }`}
      >
        {failing === 0 ? "Everything needed to run is working." : `${failing} problem${failing > 1 ? "s" : ""} to fix.`}
      </p>

      <ul className="mt-4 divide-y divide-zinc-200 rounded-md border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {checks.map((check) => (
          <li key={check.id} className="flex items-start gap-3 p-3">
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${STYLES[check.state].dot}`} aria-hidden />
            <div className="min-w-0">
              <p className="text-sm font-medium">
                {check.label} <span className="font-normal text-zinc-500">({STYLES[check.state].label})</span>
              </p>
              <p className="break-words text-sm text-zinc-600 dark:text-zinc-400">{check.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
