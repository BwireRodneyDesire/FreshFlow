export default function MySqlSetup({ optionLabel, message }: { optionLabel: string; message: string }) {
  return (
    <main className="min-h-screen bg-[#f9f7f2] px-5 py-12 text-[#302535] sm:px-10">
      <section className="mx-auto max-w-3xl rounded-2xl border border-[#e8dfd5] bg-[#fffefa] p-7 shadow-[0_16px_50px_rgba(45,27,43,.08)] sm:p-10">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.18em] text-[#987d70]">Dino’s MySQL workspace</p>
        <h1 className="mb-3 font-serif text-4xl font-normal tracking-tight">{optionLabel} is ready to connect.</h1>
        <p className="max-w-2xl text-sm leading-6 text-[#756a75]">This project now uses MySQL only. Start the local MySQL container, copy the MySQL settings to <code className="rounded bg-[#f1ece6] px-1.5 py-0.5 text-[#553f57]">.env.local</code>, then refresh this page.</p>
        <div className="mt-7 rounded-xl border border-[#ead7c8] bg-[#fff5ed] p-4 text-sm text-[#754f42]">
          <strong className="block">MySQL connection status</strong>
          <span className="mt-1 block leading-6">{message}</span>
        </div>
        <ol className="mt-8 grid gap-4 text-sm text-[#5f5360]">
          <li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#5c365f] text-xs font-bold text-white">1</span><span>Copy <code className="rounded bg-[#f1ece6] px-1.5 py-0.5">mysql/.env.example</code> to <code className="rounded bg-[#f1ece6] px-1.5 py-0.5">mysql/.env</code>.</span></li>
          <li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#5c365f] text-xs font-bold text-white">2</span><span>Run <code className="rounded bg-[#f1ece6] px-1.5 py-0.5">docker compose --env-file mysql/.env -f docker-compose.option-b.yml up -d</code>.</span></li>
          <li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#5c365f] text-xs font-bold text-white">3</span><span>Copy <code className="rounded bg-[#f1ece6] px-1.5 py-0.5">.env.option-b.example</code> to <code className="rounded bg-[#f1ece6] px-1.5 py-0.5">.env.local</code>, then restart <code className="rounded bg-[#f1ece6] px-1.5 py-0.5">npm run dev</code>.</span></li>
        </ol>
        <div className="mt-8 flex flex-wrap gap-3"><a className="inline-flex rounded-lg bg-[#5c365f] px-4 py-2.5 text-sm font-bold text-white no-underline" href={optionLabel === "Option A" ? "/" : "/option-b"}>Try connection again</a><a className="inline-flex rounded-lg border border-[#d8c9d8] px-4 py-2.5 text-sm font-bold text-[#5c365f] no-underline" href={optionLabel === "Option A" ? "/option-b" : "/"}>Open the other option</a></div>
      </section>
    </main>
  );
}
