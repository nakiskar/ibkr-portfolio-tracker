"use client";

import { useMemo, useState } from "react";

const scenarios = [
  {
    name: "Build Pulse",
    accent: "bg-emerald-500",
    score: 92,
    copy: "Fast feedback loop with a clean local dev surface.",
  },
  {
    name: "UI Lab",
    accent: "bg-sky-500",
    score: 78,
    copy: "A small interactive screen to test edits, styling, and state.",
  },
  {
    name: "Deploy Check",
    accent: "bg-rose-500",
    score: 84,
    copy: "Production-minded checks before anything leaves the machine.",
  },
];

const activity = [
  "Read local Next 16 app docs",
  "Replaced starter screen",
  "Hydrated client interactions",
  "Ready for browser testing",
];

export default function Home() {
  const [selected, setSelected] = useState(0);
  const [boost, setBoost] = useState(6);
  const current = scenarios[selected];

  const health = useMemo(
    () => Math.min(100, current.score + boost),
    [boost, current.score],
  );

  return (
    <main className="min-h-screen bg-[#f7f4ef] text-stone-950">
      <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8 lg:px-10">
        <nav className="flex items-center justify-between border-b border-stone-300 pb-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-stone-500">
              Local System Test
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
              Codex changed this page live
            </h1>
          </div>
          <div className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-semibold shadow-sm">
            Next 16
          </div>
        </nav>

        <div className="grid flex-1 gap-6 py-6 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="flex flex-col justify-between rounded-lg border border-stone-300 bg-white p-6 shadow-sm">
            <div>
              <p className="text-sm font-semibold text-stone-500">
                Active scenario
              </p>
              <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-5xl font-black leading-none sm:text-7xl">
                    {health}
                    <span className="text-2xl text-stone-400">%</span>
                  </h2>
                  <p className="mt-4 max-w-xl text-lg leading-8 text-stone-600">
                    {current.copy}
                  </p>
                </div>
                <div className="grid h-32 w-full max-w-xs grid-cols-9 items-end gap-2">
                  {Array.from({ length: 9 }).map((_, index) => (
                    <div
                      className={`rounded-t-sm ${current.accent}`}
                      key={index}
                      style={{
                        height: `${28 + ((health + index * 13) % 70)}%`,
                        opacity: 0.35 + index * 0.065,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              {scenarios.map((scenario, index) => (
                <button
                  className={`rounded-md border p-4 text-left transition ${
                    selected === index
                      ? "border-stone-950 bg-stone-950 text-white"
                      : "border-stone-300 bg-stone-50 text-stone-800 hover:border-stone-500"
                  }`}
                  key={scenario.name}
                  onClick={() => setSelected(index)}
                  type="button"
                >
                  <span
                    className={`mb-4 block h-2 w-10 rounded-full ${scenario.accent}`}
                  />
                  <span className="block text-base font-bold">
                    {scenario.name}
                  </span>
                  <span className="mt-1 block text-sm opacity-75">
                    Baseline {scenario.score}%
                  </span>
                </button>
              ))}
            </div>
          </section>

          <aside className="grid gap-6">
            <section className="rounded-lg border border-stone-300 bg-[#14213d] p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Control Panel</h2>
                <span className="rounded bg-white/10 px-2 py-1 text-xs font-semibold">
                  Live
                </span>
              </div>
              <label
                className="mt-7 block text-sm font-semibold text-white/70"
                htmlFor="boost"
              >
                Confidence boost
              </label>
              <input
                className="mt-3 w-full accent-emerald-400"
                id="boost"
                max="16"
                min="0"
                onChange={(event) => setBoost(Number(event.target.value))}
                type="range"
                value={boost}
              />
              <div className="mt-4 flex items-center justify-between text-sm text-white/75">
                <span>0</span>
                <strong className="text-lg text-white">+{boost}</strong>
                <span>16</span>
              </div>
            </section>

            <section className="rounded-lg border border-stone-300 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">Activity Feed</h2>
              <ol className="mt-5 space-y-4">
                {activity.map((item, index) => (
                  <li className="flex gap-3" key={item}>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-stone-950 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <span className="pt-1 text-sm font-medium text-stone-700">
                      {item}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </aside>
        </div>
      </section>
    </main>
  );
}
