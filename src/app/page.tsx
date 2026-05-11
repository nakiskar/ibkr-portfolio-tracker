import Image from "next/image";

const features = [
  {
    title: "Fast performance",
    description:
      "Built on Next.js with automatic static optimization and instant client-side navigation.",
  },
  {
    title: "Modern design",
    description:
      "Responsive layout with Tailwind CSS and a clean component structure.",
  },
  {
    title: "Easy customization",
    description:
      "Change sections, colors, and content with a few lines of code.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-16 lg:px-10">
        <div className="rounded-3xl bg-white/90 p-10 shadow-xl shadow-slate-200 ring-1 ring-slate-200 backdrop-blur-sm">
          <header className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-600">
              Demo Project
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              A clean Next.js demo layout
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              This sample project shows a hero section, feature cards, and a call-to-action using
              the App Router and Tailwind CSS.
            </p>
          </header>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-2xl font-semibold text-slate-950">
                  Build modern web apps faster
                </h2>
                <p className="max-w-xl text-slate-600">
                  Use this starter layout to showcase your product, feature list, or portfolio in a
                  polished one-page experience.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {features.map((feature) => (
                  <article
                    key={feature.title}
                    className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm"
                  >
                    <h3 className="text-lg font-semibold text-slate-950">{feature.title}</h3>
                    <p className="mt-3 text-slate-600">{feature.description}</p>
                  </article>
                ))}
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <a
                  href="#get-started"
                  className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Get Started
                </a>
                <a
                  href="https://nextjs.org/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
                >
                  Next.js docs
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-950 p-8 text-white shadow-xl">
              <div className="mb-6 text-sky-400">Live demo preview</div>
              <div className="relative overflow-hidden rounded-3xl bg-slate-800/90 p-6">
                <Image
                  src="/next.svg"
                  alt="Next.js"
                  width={120}
                  height={40}
                  className="mb-6 opacity-90"
                />
                <p className="max-w-sm text-base leading-7 text-slate-200">
                  This layout makes it easy to add sections, cards, and responsive spacing to your
                  own Next.js project.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="get-started" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-6 text-center lg:px-10">
          <h2 className="text-2xl font-semibold text-slate-950">Ready to customize?</h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            Edit <code className="rounded bg-slate-100 px-2 py-1 text-sm text-slate-800">src/app/page.tsx</code> and
            replace this content with your own sections.
          </p>
        </div>
      </section>
    </main>
  );
}