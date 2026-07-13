"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { DashboardData } from "@/lib/dashboard-types";

type IconName =
  | "grid"
  | "layers"
  | "clock"
  | "bell"
  | "settings"
  | "plus"
  | "arrow"
  | "check"
  | "x"
  | "spark"
  | "info"
  | "box"
  | "trend"
  | "leaf";

function Icon({ name, size = 20, stroke = 1.9 }: { name: IconName; size?: number; stroke?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: stroke,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const paths: Record<IconName, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.3 2" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.8 1.8 0 0 0 .36 1.98l.06.06-2.12 2.12-.06-.06a1.8 1.8 0 0 0-1.98-.36 1.8 1.8 0 0 0-1.1 1.65v.09h-3v-.09a1.8 1.8 0 0 0-1.1-1.65 1.8 1.8 0 0 0-1.98.36l-.06.06-2.12-2.12.06-.06A1.8 1.8 0 0 0 6.76 15a1.8 1.8 0 0 0-1.65-1.1H5v-3h.11a1.8 1.8 0 0 0 1.65-1.1 1.8 1.8 0 0 0-.36-1.98l-.06-.06 2.12-2.12.06.06a1.8 1.8 0 0 0 1.98.36H10.5A1.8 1.8 0 0 0 11.6 4.4v-.09h3v.09a1.8 1.8 0 0 0 1.1 1.65 1.8 1.8 0 0 0 1.98-.36l.06-.06 2.12 2.12-.06.06a1.8 1.8 0 0 0-.36 1.98v.01a1.8 1.8 0 0 0 1.65 1.1H21v3h-.11A1.8 1.8 0 0 0 19.4 15Z" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h13" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    x: <><path d="m6 6 12 12M18 6 6 18" /></>,
    spark: <><path d="m12 3-1.4 5.6L5 10l5.6 1.4L12 17l1.4-5.6L19 10l-5.6-1.4L12 3Z" /><path d="m19 16-.7 2.3L16 19l2.3.7L19 22l.7-2.3L22 19l-2.3-.7L19 16Z" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    box: <><path d="m21 8-9 5-9-5 9-5 9 5Z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></>,
    trend: <><path d="M4 19V5M4 19h16" /><path d="m7 15 4-4 3 2 5-6" /></>,
    leaf: <><path d="M20 4C10 4 4 8.5 4 15c0 3.2 2.2 5 5 5C15.5 20 20 13 20 4Z" /><path d="M4 20c2-5 6-8 11-10" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

const statusClass = {
  Healthy: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Watch: "bg-amber-50 text-amber-700 ring-amber-100",
  Low: "bg-rose-50 text-rose-700 ring-rose-100",
  Good: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  Critical: "bg-rose-50 text-rose-700 ring-rose-100",
};

const alertStyle = {
  critical: "border-rose-200 bg-rose-50/65 text-rose-800",
  warning: "border-amber-200 bg-amber-50/70 text-amber-800",
  info: "border-sky-200 bg-sky-50/70 text-sky-800",
};

function MetricCard({ label, value, detail, icon, tone }: { label: string; value: string; detail: string; icon: IconName; tone: "plum" | "orange" | "mint" | "gold" }) {
  const tones = {
    plum: "bg-[#5c365f] text-white shadow-[0_18px_35px_rgba(92,54,95,.17)]",
    orange: "bg-[#f5a155] text-[#3d2513]",
    mint: "bg-[#aee4d0] text-[#173c36]",
    gold: "bg-[#f6d577] text-[#44370d]",
  };
  return (
    <article className={`metric-card ${tones[tone]}`}>
      <div className="metric-card__top"><span>{label}</span><span className="metric-icon"><Icon name={icon} size={18} /></span></div>
      <p className="metric-value">{value}</p>
      <p className="metric-detail">{detail}</p>
    </article>
  );
}

export default function InventoryDashboard({ data }: { data: DashboardData }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [quantity, setQuantity] = useState(data.scenario.code === "B" ? "300" : "120");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busyAlert, setBusyAlert] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const filteredBatches = useMemo(
    () => data.batches.filter((batch) => `${batch.materialName} ${batch.batchCode} ${batch.supplier}`.toLowerCase().includes(search.toLowerCase())),
    [data.batches, search],
  );
  const coverageMax = Math.max(...data.materials.map((material) => material.coverageDays ?? 0), 30);

  async function runProduction() {
    setIsSaving(true);
    setMessage(null);
    try {
      const response = await fetch(data.scenario.productionEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: data.scenario.productName,
          productCode: data.scenario.productCode,
          outputQuantity: Number(quantity),
          createdBy: data.scenario.ownerName,
        }),
      });
      const payload = (await response.json()) as { runCode?: string; allocation?: unknown[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "The production run could not be recorded.");
      setModalOpen(false);
      setMessage({ type: "success", text: `${payload.runCode} completed safely for ${data.scenario.productName} — the FIFO transaction was committed.` });
      router.refresh();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Something went wrong." });
    } finally {
      setIsSaving(false);
    }
  }

  async function dismissAlert(id: number) {
    setBusyAlert(id);
    try {
      await fetch(`${data.scenario.alertEndpointPrefix}/${id}/resolve`, { method: "PATCH" });
      router.refresh();
    } finally {
      setBusyAlert(null);
    }
  }

  return (
    <main className="app-shell">
      {data.demoMode && (
        <div className="demo-ribbon">
          <span className="demo-pulse" />
          <span>DEMO MODE</span>
          <span className="demo-note">In-memory sample data · Connect MySQL for persistence</span>
          <a href="https://github.com/dino/freshflow/blob/main/mysql/README.md" target="_blank" rel="noreferrer" className="demo-link">Setup guide →</a>
        </div>
      )}
      <aside className="sidebar">
        <div className="brand-mark"><div className="brand-symbol"><Icon name="leaf" size={21} /></div><span>fresh<span>flow</span></span></div>
        <div className="workspace-chip" aria-label={`Active demo scenario: ${data.scenario.optionLabel}, ${data.scenario.name}`}><span className="workspace-dot" /> {data.scenario.optionLabel} · {data.scenario.name} <Icon name="arrow" size={14} /></div>
        <nav className="nav-list" aria-label="Primary navigation">
          <a className="nav-item nav-item--active" href="#overview"><Icon name="grid" /> Overview</a>
          <a className="nav-item" href="#materials"><Icon name="layers" /> Materials</a>
          <a className="nav-item" href="#batches"><Icon name="box" /> Batches <span className="nav-count">{data.batches.length}</span></a>
          <a className="nav-item" href="#aging"><Icon name="clock" /> Shelf life</a>
          <a className="nav-item" href="#alerts"><Icon name="bell" /> Alerts <span className="nav-count nav-count--alert">{data.alerts.length}</span></a>
        </nav>
        <div className="sidebar-footer">
          <a className="nav-item" href="#sources"><Icon name="info" /> Demo data</a>
          <a className="nav-item" href="#overview"><Icon name="settings" /> Settings</a>
          <div className="user-card"><div className="user-avatar">{data.scenario.ownerName.slice(0, 2).toUpperCase()}</div><div><strong>{data.scenario.ownerName}</strong><span>Operations intern</span></div><button aria-label={`${data.scenario.ownerName}'s account options`}>•••</button></div>
        </div>
      </aside>

      <section className="content-area">
        <header className="topbar" id="overview">
          <div><p className="eyebrow">{data.scenario.ownerName}’s inventory command center</p><h1>Good morning, {data.scenario.ownerName} <span aria-hidden="true">✦</span></h1><p className="subtle">Here’s what needs your attention in {data.scenario.optionLabel}: the {data.scenario.name}.</p></div>
          <div className="topbar-actions"><span className="sync-status"><i /> Updated {data.lastRefresh}</span><button className="icon-button" aria-label="Notifications"><Icon name="bell" size={19} /><b>{data.alerts.length}</b></button><button className="primary-button" onClick={() => setModalOpen(true)}><Icon name="plus" size={18} /> Record production</button></div>
        </header>

        {message && <div className={`toast toast--${message.type}`} role="status"><Icon name={message.type === "success" ? "check" : "info"} size={19} /><span>{message.text}</span><button onClick={() => setMessage(null)} aria-label="Dismiss message"><Icon name="x" size={17} /></button></div>}

        <section className="metrics-grid" aria-label="Inventory snapshot">
          <MetricCard label="Materials on hand" value={String(data.totals.activeMaterials)} detail={data.scenario.code === "A" ? `${data.totals.totalOnHand.toLocaleString()} kg tracked across active stock` : `${data.batches.length} open batches across mixed units`} icon="layers" tone="plum" />
          <MetricCard label="Requires attention" value={String(data.totals.attentionCount)} detail="Low cover or a batch approaching expiry" icon="bell" tone="orange" />
          <MetricCard label="FIFO ready" value={`${data.batches.length}`} detail="Open batches automatically ordered oldest first" icon="box" tone="mint" />
          <MetricCard label="Priority-use stock" value={data.scenario.code === "A" ? `${data.totals.expiringValue.toLocaleString()} kg` : `${data.batches.filter((batch) => batch.daysRemaining <= 14).length} batches`} detail="Stock in batches expiring within 14 days" icon="clock" tone="gold" />
        </section>

        <section className="board-grid" id="materials">
          <article className="panel stock-panel">
            <div className="panel-heading"><div><p className="eyebrow">Consumption-aware</p><h2>Stock cover</h2><p>Projected days remaining from the last 14 days of use.</p></div><span className="panel-note"><Icon name="trend" size={17} /> Rolling average</span></div>
            <div className="stock-chart">
              {data.materials.map((material) => {
                const height = Math.max(11, Math.min(100, ((material.coverageDays ?? 0) / coverageMax) * 100));
                const barTone = material.status === "Low" ? "bar--low" : material.status === "Watch" ? "bar--watch" : "bar--healthy";
                return <div className="stock-column" key={material.id} title={`${material.name}: ${material.coverageDays ?? 0} days cover`}><div className="bar-track"><div className={`coverage-bar ${barTone}`} style={{ height: `${height}%` }}><span>{material.coverageDays ?? "–"}d</span></div></div><p>{material.name.split(" ").slice(-1)[0]}</p></div>;
              })}
            </div>
            <div className="chart-footer"><span><i className="legend-dot legend-dot--healthy" /> Healthy cover</span><span><i className="legend-dot legend-dot--watch" /> Reorder window</span><button onClick={() => document.getElementById("aging")?.scrollIntoView({ behavior: "smooth" })}>View ageing <Icon name="arrow" size={15} /></button></div>
          </article>

          <article className="panel action-panel">
            <div className="action-panel__art"><div className="spark-orbit spark-orbit--one" /><div className="spark-orbit spark-orbit--two" /><div className="fifo-orb"><Icon name="spark" size={27} /></div></div>
            <p className="eyebrow">Next best action</p><h2>Protect the oldest batches</h2><p>Run the suggested {data.scenario.productName} order and FreshFlow will lock and consume stock in strict FIFO order.</p>
            <button className="dark-button" onClick={() => setModalOpen(true)}>Run FIFO simulation <Icon name="arrow" size={17} /></button>
            <div className="action-panel__foot"><Icon name="check" size={16} /> Transaction-safe · Auditable</div>
          </article>
        </section>

        <section className="panel table-panel" id="batches">
          <div className="panel-heading table-heading"><div><p className="eyebrow">Batch queue</p><h2>Ageing &amp; expiry watch</h2><p>Every issue starts with the earliest received open batch.</p></div><div className="table-tools"><label className="search-field"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find batch or material" aria-label="Find batch or material" /></label><button className="text-button">All batches <span>⌄</span></button></div></div>
          <div className="table-scroll"><table><thead><tr><th>Material / batch</th><th>Supplier</th><th>Received</th><th>Remaining</th><th>Remaining useful life</th><th>Status</th></tr></thead><tbody>{filteredBatches.map((batch) => <tr key={batch.id}><td><div className="batch-name"><div className="batch-icon"><Icon name="box" size={17} /></div><div><strong>{batch.materialName}</strong><span>{batch.batchCode}</span></div></div></td><td>{batch.supplier}</td><td>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${batch.receivedAt}T00:00:00`))}</td><td><strong>{batch.quantityRemaining} {batch.unit}</strong></td><td><div className="rul-cell"><strong>{Math.max(0, batch.daysRemaining)} days</strong><div className="rul-track"><i className={batch.health === "Critical" ? "rul--critical" : batch.health === "Watch" ? "rul--watch" : "rul--good"} style={{ width: `${Math.max(10, Math.min(100, (Math.max(0, batch.daysRemaining) / 100) * 100))}%` }} /></div><span>Expires {batch.expiryDate}</span></div></td><td><span className={`status-pill ${statusClass[batch.health]}`}>{batch.health}</span></td></tr>)}</tbody></table>{filteredBatches.length === 0 && <div className="empty-state">No open batches match “{search}”.</div>}</div>
        </section>

        <section className="lower-grid" id="aging">
          <article className="panel fifo-panel"><div className="panel-heading"><div><p className="eyebrow">Transparent allocation</p><h2>FIFO engine preview</h2></div><span className="fifo-label">Oldest → newest</span></div><div className="fifo-list">{data.fifoPreview.slice(0, 3).map((item) => <div className="fifo-row" key={item.material}><div className="fifo-material"><div className="material-dot" /><div><strong>{item.material}</strong><span>Next issue: {item.amount} {item.unit}</span></div></div><div className="fifo-steps">{item.steps.map((step, index) => <span key={step.batchCode} className={index === 0 ? "fifo-step fifo-step--first" : "fifo-step"}>{step.batchCode} <b>{step.amount}{item.unit}</b></span>)}</div></div>)}</div></article>
          <article className="panel source-panel" id="sources"><div className="source-icon"><Icon name="leaf" size={23} /></div><p className="eyebrow">Portfolio-safe data</p><h2>Use public sources, not factory records.</h2><p>This workspace is seeded with fictional batch and consumption numbers. When expanding it, link raw-material nutrition reference data from USDA FoodData Central and keep operational quantities simulated.</p><a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">Explore the free source <Icon name="arrow" size={15} /></a></article>
        </section>

        <section className="panel alerts-panel" id="alerts"><div className="panel-heading"><div><p className="eyebrow">Observer notifications</p><h2>Procurement inbox</h2><p>Generated after inventory changes by the alert policy.</p></div><span className="notification-count">{data.alerts.length} open</span></div><div className="alert-list">{data.alerts.length ? data.alerts.map((alert) => <article className={`alert-row ${alertStyle[alert.severity]}`} key={alert.id}><div className="alert-icon"><Icon name={alert.type === "near_expiry" ? "clock" : "bell"} size={18} /></div><div><strong>{alert.title}</strong><p>{alert.message}</p><span>{alert.createdAt}</span></div><button className="resolve-button" disabled={busyAlert === alert.id} onClick={() => dismissAlert(alert.id)}>{busyAlert === alert.id ? "Resolving…" : "Mark reviewed"}</button></article>) : <div className="alerts-clear"><Icon name="check" size={20} /> All alerts are reviewed. Nice work.</div>}</div></section>
      </section>

      {modalOpen && <div className="modal-backdrop" role="presentation"><section className="production-modal" role="dialog" aria-modal="true" aria-labelledby="production-title"><button className="modal-close" onClick={() => setModalOpen(false)} aria-label="Close production form"><Icon name="x" /></button><div className="modal-icon"><Icon name="spark" size={24} /></div><p className="eyebrow">Production simulator</p><h2 id="production-title">Record a FIFO-safe run</h2><p>{data.scenario.productName} will consume its recipe from the oldest available batch, inside one database transaction.</p><label className="form-label">Finished product <span>{data.scenario.productName}</span></label><label className="form-label">Output quantity ({data.scenario.outputUnit})<input type="number" min="1" max={data.scenario.code === "B" ? "50000" : "5000"} step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label><div className="recipe-preview"><span>Recipe engine</span><p>{data.scenario.recipeSummary}</p></div><button className="primary-button modal-submit" disabled={isSaving || !quantity} onClick={runProduction}>{isSaving ? "Locking batches…" : `Confirm ${data.scenario.optionLabel} FIFO run`}<Icon name="arrow" size={17} /></button></section></div>}
    </main>
  );
}
