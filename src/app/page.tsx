import Link from "next/link";
import { ConfigError, redact } from "@/lib/server/env";
import { ensureSeeded, getCharacter, listSeries } from "@/lib/server/repositories";
import type { Character, Series } from "@/lib/schemas";

export const dynamic = "force-dynamic";

async function load(): Promise<
  { ok: true; series: { series: Series; character: Character | null }[] } | { ok: false; message: string }
> {
  try {
    await ensureSeeded();
    const list = await listSeries();
    const series = await Promise.all(
      list.map(async (s) => ({ series: s, character: s.mainCharacterId ? await getCharacter(s.mainCharacterId) : null })),
    );
    return { ok: true, series };
  } catch (error) {
    const message =
      error instanceof ConfigError
        ? error.message
        : `Could not load data: ${redact(error instanceof Error ? error.message : "unknown error").slice(0, 200)}`;
    return { ok: false, message };
  }
}

export default async function HomePage() {
  const result = await load();

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Desi Shorts Studio</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Turn a story idea into detailed, continuity-safe video prompts, one for every clip.
      </p>

      {!result.ok ? (
        <div className="mt-6 rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
          <p className="font-medium">The studio could not load.</p>
          <p className="mt-1 break-words">{result.message}</p>
          <p className="mt-2">
            Open the{" "}
            <Link href="/status" className="underline">
              Status page
            </Link>{" "}
            for details.
          </p>
        </div>
      ) : (
        result.series.map(({ series, character }) => {
          const needsIdentity = character && !character.identityInstructions.trim();
          return (
            <section key={series._id} className="mt-6 rounded-md border border-zinc-200 p-4 dark:border-zinc-800">
              <h2 className="text-lg font-medium">{series.name}</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{series.description}</p>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <Fact label="Total length" value={`${series.defaults.totalSeconds} s`} />
                <Fact label="Clip length" value={`${series.defaults.clipSeconds} s`} />
                <Fact label="Clips" value={String(series.defaults.clipCount)} />
                <Fact label="Aspect ratio" value={series.defaults.aspectRatio} />
              </dl>

              <h3 className="mt-5 text-sm font-medium">Rules ({series.rules.filter((r) => r.enabled).length} active)</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                {series.rules.map((rule) => (
                  <li key={rule.id} className={rule.enabled ? "" : "text-zinc-400 line-through"}>
                    {rule.text}
                    {rule.protected ? <span className="ml-2 text-xs text-amber-600">protected</span> : null}
                  </li>
                ))}
              </ul>

              {character ? (
                <div className="mt-5 rounded-md bg-zinc-100 p-3 text-sm dark:bg-zinc-900">
                  <p className="font-medium">Main character: {character.name}</p>
                  <p className="text-zinc-600 dark:text-zinc-400">{character.description}</p>
                  {needsIdentity ? (
                    <p className="mt-2 text-amber-700 dark:text-amber-400">
                      Rahul&apos;s written identity description and reference photo are still empty. Editing them arrives in the next
                      phase.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </section>
          );
        })
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
