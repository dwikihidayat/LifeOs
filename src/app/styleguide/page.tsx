"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  FluxBadge,
  FluxButton,
  FluxCard,
  FluxProgress,
  FluxStatBlock,
  fluxInputClass,
} from "@/components/dashboard/flux";
import {
  BubbleCluster,
  DotMatrix,
  MiniTrend,
  PairedBarChart,
  RingProgress,
  ThickProgressList,
} from "@/components/dashboard/flux-charts";

function contrastRatio(foreground: string, background: string) {
  function luminance(color: string) {
    const match = color.match(/\d+/g);
    if (!match || match.length < 3) return 0;
    const [r, g, b] = match.slice(0, 3).map((value) => {
      const channel = Number(value) / 255;
      return channel <= 0.03928
        ? channel / 12.92
        : Math.pow((channel + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export default function StyleguidePage() {
  const { theme, setTheme } = useTheme();
  const [pairs, setPairs] = React.useState<
    Array<{ name: string; foreground: string; background: string; ratio: number }>
  >([]);

  React.useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const styles = getComputedStyle(document.documentElement);
      const get = (name: string) => styles.getPropertyValue(name).trim();
      const candidates = [
        ["Teks / Canvas", "--foreground", "--canvas"],
        ["Teks sekunder / Canvas", "--text-secondary", "--canvas"],
        ["Teks tersier / Canvas", "--text-tertiary", "--canvas"],
        ["Ink / Lime", "--lime-ink", "--lime"],
        ["Lavender ink / Lavender", "--lavender-ink", "--lavender"],
        ["Teks / Permukaan", "--foreground", "--surface"],
        ["Putih / Charcoal", "--primary-foreground", "--ink"],
      ].map(([name, foreground, background]) => {
        const fg = get(foreground);
        const bg = get(background);
        return { name, foreground: fg, background: bg, ratio: contrastRatio(fg, bg) };
      });
      setPairs(candidates);
    });
    return () => {
      active = false;
    };
  }, [theme]);

  const colors = [
    ["Latar luar", "--app-frame-bg"],
    ["Canvas", "--canvas"],
    ["Permukaan", "--surface"],
    ["Permukaan redup", "--surface-muted"],
    ["Charcoal", "--ink"],
    ["Lime", "--lime"],
    ["Lavender", "--lavender"],
  ] as const;

  return (
    <main className="min-h-screen bg-[var(--app-frame-bg)] p-3 sm:p-5">
      <div className="mx-auto max-w-[1440px] rounded-[32px] bg-[var(--canvas)] p-5 sm:p-8">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[var(--text-secondary)]">Life OS / Sistem desain</p>
            <h1 className="mt-1 text-[36px] font-semibold tracking-[-0.03em] text-[var(--foreground)]">Gaya Flux</h1>
          </div>
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-11 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-[13px] font-semibold text-[var(--foreground)]"
          >
            {theme === "dark" ? "Mode terang" : "Mode gelap"}
          </button>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {colors.map(([label, token]) => (
            <article key={token} className="min-h-32 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-5">
              <div
                className="h-16 rounded-[16px]"
                style={{ background: `var(${token})` }}
              />
              <p className="mt-4 text-[14px] font-semibold text-[var(--foreground)]">{label}</p>
              <code className="mt-1 block text-[12px] text-[var(--text-tertiary)]">{token}</code>
            </article>
          ))}
        </section>

        <section className="mt-4 grid gap-4 lg:grid-cols-12">
          <article className="rounded-[24px] bg-[var(--surface)] p-6 lg:col-span-7">
            <h2 className="text-[20px] font-semibold">Tipografi</h2>
            <p className="mt-2 text-[56px] font-medium leading-none tracking-[-0.04em]">62</p>
            <p className="mt-2 text-[36px] font-semibold">Judul halaman</p>
            <p className="mt-2 text-[16px]">Teks isi 16px untuk bacaan utama.</p>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">Teks sekunder 13px, tetap terbaca.</p>
          </article>

          <FluxCard title="Kartu gelap" icon="activity" tone="dark" className="lg:col-span-5">
            <FluxStatBlock label="Langkah hari ini" value="78" unit="k langkah" tone="dark" />
            <FluxButton variant="lime" className="mt-6">Mulai aktivitas</FluxButton>
          </FluxCard>

          <FluxCard title="Tombol, input, badge, dan progres" icon="settings" className="lg:col-span-12">
            <div className="flex flex-wrap gap-3">
              <FluxButton variant="lime">Primer Lime</FluxButton>
              <FluxButton variant="ink">Primer Charcoal</FluxButton>
              <FluxButton variant="secondary">Sekunder</FluxButton>
              <FluxBadge tone="lime">+5%</FluxBadge>
              <FluxBadge tone="lavender">Sedang</FluxBadge>
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <input aria-label="Contoh pencarian" placeholder="Cari aktivitas..." className={fluxInputClass} />
              <select aria-label="Contoh periode" className={fluxInputClass}>
                <option>Bulanan</option>
                <option>Mingguan</option>
              </select>
            </div>
            <div className="mt-6">
              <FluxProgress value={68} label="Target mingguan" detail="34 dari 50" />
            </div>
          </FluxCard>

          <article className="rounded-[24px] bg-[var(--surface)] p-6 lg:col-span-6">
            <h2 className="text-[20px] font-semibold">Lingkaran bertumpuk</h2>
            <BubbleCluster
              data={[
                { label: "Pemasukan", value: 62, tone: "lime" },
                { label: "Tabungan", value: 40, tone: "lavender" },
                { label: "Pengeluaran", value: 28, tone: "ink" },
              ]}
              unit="%"
              className="mt-3"
            />
          </article>

          <article className="rounded-[24px] bg-[var(--surface)] p-6 lg:col-span-6">
            <h2 className="text-[20px] font-semibold">Matriks titik</h2>
            <DotMatrix
              className="mt-5"
              columns={10}
              data={Array.from({ length: 50 }, (_, index) => ({
                date: `Hari ${index + 1}`,
                value: index % 8 === 0 ? null : (index * 3) % 5,
              }))}
            />
          </article>

          <article className="rounded-[24px] bg-[var(--surface)] p-6 lg:col-span-7">
            <h2 className="text-[20px] font-semibold">Bar berpasangan</h2>
            <PairedBarChart
              className="mt-5"
              data={[
                { label: "Jan", primary: 42, secondary: 28 },
                { label: "Feb", primary: 58, secondary: 36 },
                { label: "Mar", primary: 76, secondary: 48, selected: true },
              ]}
            />
          </article>

          <article className="rounded-[24px] bg-[var(--surface)] p-6 lg:col-span-5">
            <h2 className="text-[20px] font-semibold">Progres tebal</h2>
            <ThickProgressList
              className="mt-5"
              data={[
                { label: "Berjalan", value: 72, detail: "5,8 km" },
                { label: "Latihan", value: 48, detail: "42 menit" },
                { label: "Tidur", value: null, detail: "Belum dicatat" },
              ]}
            />
          </article>

          <article className="rounded-[24px] bg-[var(--surface)] p-6 lg:col-span-5">
            <h2 className="text-[20px] font-semibold">Ring dan tren</h2>
            <div className="mt-4 flex items-center justify-between gap-5">
              <RingProgress value={78} label="Target mingguan" />
              <MiniTrend values={[20, 32, 28, 44, 38, 55, 62]} className="max-w-56" />
            </div>
          </article>
        </section>

        <section className="mt-4 rounded-[24px] bg-[var(--surface)] p-6">
          <h2 className="text-[20px] font-semibold">Hasil kontras</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                  <th className="py-3 font-medium">Pasangan</th>
                  <th className="py-3 font-medium">Rasio</th>
                  <th className="py-3 font-medium">Normal / Besar</th>
                </tr>
              </thead>
              <tbody>
                {pairs.map((pair) => (
                  <tr key={pair.name} className="border-b border-[var(--border)]">
                    <td className="py-3 text-[var(--foreground)]">{pair.name}</td>
                    <td className="py-3 tabular-nums">{pair.ratio.toFixed(2)}:1</td>
                    <td className="py-3">
                      {pair.ratio >= 7 ? "AAA" : pair.ratio >= 4.5 ? "AA" : pair.ratio >= 3 ? "AA besar" : "Gagal"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
