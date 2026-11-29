"use client";

import * as React from "react";
import { useDashboard } from "@/components/dashboard/store";
import {
  ConfirmModal,
  EmptyState,
  Modal,
  NotificationToast,
  PageHeader,
  Progress,
  SectionTitle,
  inputClass,
  selectClass,
} from "@/components/dashboard/ui";
import { BubbleCluster, PairedBarChart } from "@/components/dashboard/flux-charts";
import { FluxButton, FluxCard, FluxStatBlock } from "@/components/dashboard/flux";
import { Icon } from "@/components/dashboard/icons";
import { useCurrentDate } from "@/hooks/use-current-date";

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function FinancePage() {
  const { transactions, addTransaction, deleteTransaction } = useDashboard();
  const now = useCurrentDate();
  const [addOpen, setAddOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState("Food");
  const [amount, setAmount] = React.useState("");
  const [type, setType] = React.useState<"income" | "expense">("expense");

  // Modal and Notification states
  const [transactionToDelete, setTransactionToDelete] = React.useState<
    (typeof transactions)[number] | null
  >(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
  const expenses = Math.abs(
    transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + transaction.amount, 0),
  );
  const balance = income - expenses;
  const year = now?.getFullYear() ?? 0;
  const monthlyFinanceData = monthLabels.map((label, month) => {
    if (!now) return { month: label, income: 0, expense: 0 };
    const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
    const monthTx = transactions.filter((t) => t.dateKey?.startsWith(monthKey));
    const inc = monthTx
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const exp = Math.abs(
      monthTx
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0),
    );
    return { month: label, income: inc, expense: exp };
  });
  const categorySpending = Object.entries(
    transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce<Record<string, number>>((totals, transaction) => {
        totals[transaction.category] =
          (totals[transaction.category] ?? 0) + Math.abs(transaction.amount);
        return totals;
      }, {}),
  )
    .map(([name, spent]) => ({
      name,
      spent,
      percent: expenses ? Math.round((spent / expenses) * 100) : 0,
    }))
    .sort((a, b) => b.spent - a.spent);

  const savingsRate = income
    ? Math.max(0, Math.round(((income - expenses) / income) * 100))
    : 0;

  function submitTransaction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(amount);
    if (!name.trim() || Number.isNaN(parsed) || parsed <= 0) return;
    const cleanName = name.trim();
    addTransaction({ name: cleanName, category, amount: parsed, type });
    setToastMessage(`Transaction "${cleanName}" for Rp ${parsed.toLocaleString()} recorded.`);
    setName("");
    setAmount("");
    setCategory("Food");
    setType("expense");
    setAddOpen(false);
  }

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Keuangan"
        accent=""
        description="Monitor your financial health, track monthly spending habits, and manage budgets."
      >
        <FluxButton
          variant="lime"
          onClick={() => setAddOpen(true)}
        >
          <Icon name="plus" size={14} />
          <span>Add Transaction</span>
        </FluxButton>
      </PageHeader>

      {/* Finance Statistics (Open KPI Summary Bar) */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FluxCard title="Saldo bersih" icon="finance" className="min-h-40">
          <FluxStatBlock label="Kumulatif" value={balance === 0 ? "-" : `Rp ${Math.round(balance).toLocaleString("id-ID")}`} />
        </FluxCard>
        <FluxCard title="Pemasukan" icon="trendingUp" className="min-h-40">
          <FluxStatBlock label="Total" value={`Rp ${Math.round(income).toLocaleString("id-ID")}`} />
        </FluxCard>
        <FluxCard title="Pengeluaran" icon="wallet" className="min-h-40">
          <FluxStatBlock label="Total" value={`Rp ${Math.round(expenses).toLocaleString("id-ID")}`} />
        </FluxCard>
        <FluxCard title="Tabungan" icon="star" tone="dark" className="min-h-40">
          <FluxStatBlock label="Tingkat" value={income ? savingsRate : "-"} unit={income ? "%" : undefined} tone="dark" />
        </FluxCard>
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Main Cash Flow & Transactions (8 cols) */}
        <section className="border border-border/60 bg-card/90 p-5 sm:p-6 shadow-xs xl:col-span-8 rounded-2xl">
          <SectionTitle
            title="Monthly Cash Flow"
          />

          <PairedBarChart
            data={monthlyFinanceData.map((item, index) => ({
              label: item.month,
              primary: item.income,
              secondary: item.expense,
              selected: index === monthlyFinanceData.length - 1,
            }))}
            primaryLabel="Pemasukan"
            secondaryLabel="Pengeluaran"
          />

          <div className="mt-6">
            <SectionTitle
              title="Recent Transactions"
              action={`${transactions.length} entries`}
              onAction={() => undefined}
            />
            <div className="divide-y divide-border/50">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="group flex items-center gap-2 py-2.5 sm:gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-foreground">
                      {transaction.name}
                    </p>
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {transaction.category} · {transaction.date}
                    </p>
                  </div>
                  <span className="hidden rounded-md border border-border/60 bg-muted/60 px-2 py-0.5 text-[10px] font-bold text-muted-foreground sm:inline-flex">
                    {transaction.category}
                  </span>
                  <span
                    className={`min-w-20 shrink-0 whitespace-nowrap text-right text-[11px] font-extrabold tabular-nums sm:min-w-24 sm:text-xs ${
                      transaction.type === "income"
                        ? "text-[#20D646]"
                        : "text-foreground"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "−"}Rp{" "}
                    {Math.abs(transaction.amount).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTransactionToDelete(transaction)}
                    aria-label={`Delete ${transaction.name}`}
                    className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-[10px] font-bold text-muted-foreground/70 hover:bg-[#F25334]/10 hover:text-[#F25334] transition-colors"
                  >
                    <Icon name="trash" size={11} />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                </div>
              ))}
              {transactions.length === 0 ? (
                <EmptyState
                  title="Belum ada transaksi"
                  description="Catat pemasukan atau pengeluaran pertama untuk melihat ringkasan keuangan."
                  icon="finance"
                  actionLabel="Catat transaksi pertama"
                  onAction={() => setAddOpen(true)}
                />
              ) : null}
            </div>
          </div>
        </section>

        {/* Breakdown Sidebar (4 cols) */}
        <aside className="space-y-4 xl:col-span-4">
          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Spending Breakdown" />
            {categorySpending.length ? (
              <>
                <BubbleCluster
                  data={categorySpending.slice(0, 4).map((category, index) => ({
                    label: category.name,
                    value: category.spent,
                    tone: index === 0 ? "lime" : index === 1 ? "lavender" : "ink",
                  }))}
                  unit="Rp"
                  className="mb-4"
                />
                <div className="space-y-3 border-t border-border/50 pt-4">
                  {categorySpending.map((category) => (
                    <div key={category.name}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-bold text-foreground">{category.name}</span>
                        <span className="font-bold tabular-nums text-muted-foreground">
                          Rp {Math.round(category.spent).toLocaleString()} ({category.percent}%)
                        </span>
                      </div>
                      <Progress value={category.percent} height="h-1.5" barClassName="bg-[#F25334]" />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                title="Belum ada pengeluaran"
                description="Data pengeluaran akan muncul setelah transaksi dicatat."
                icon="wallet"
              />
            )}
          </section>

          <section className="glass-surface border border-border/60 p-5 shadow-xs rounded-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#204BD8]">
              Financial Summary
            </p>
            <h3 className="mt-1 text-base font-bold text-foreground">
              Savings & Cash Flow
            </h3>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Your current savings rate is <strong className="font-bold text-foreground">{savingsRate}%</strong> with a total recorded surplus of <strong className="font-bold text-foreground">Rp {Math.round(balance).toLocaleString()}</strong>.
            </p>
          </section>
        </aside>
      </div>

      {/* Add Transaction Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Transaction"
      >
        <form onSubmit={submitTransaction} className="space-y-4">
          <div>
            <label
              htmlFor="transaction-name"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Description
            </label>
            <input
              id="transaction-name"
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g., Grocery Shopping"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="transaction-category"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Category
              </label>
              <select
                id="transaction-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={selectClass}
              >
                <option value="Food">Food</option>
                <option value="Workspace">Workspace</option>
                <option value="Transport">Transport</option>
                <option value="Learning">Learning</option>
                <option value="Savings">Savings</option>
                <option value="Income">Income</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="transaction-type"
                className="mb-1 block text-xs font-bold text-foreground"
              >
                Type
              </label>
              <select
                id="transaction-type"
                value={type}
                onChange={(event) =>
                  setType(event.target.value as "income" | "expense")
                }
                className={selectClass}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>
          <div>
            <label
              htmlFor="transaction-amount"
              className="mb-1 block text-xs font-bold text-foreground"
            >
              Amount (Rp)
            </label>
            <input
              id="transaction-amount"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-border/50">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-border px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#204BD8] px-4 py-2 text-xs font-bold text-white hover:bg-[#204BD8]/90 transition-colors shadow-xs"
            >
              <Icon name="plus" size={14} />
              <span>Add Entry</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Transaction Confirmation Modal */}
      <ConfirmModal
        open={Boolean(transactionToDelete)}
        onClose={() => setTransactionToDelete(null)}
        onConfirm={() => {
          if (transactionToDelete) {
            deleteTransaction(transactionToDelete.id);
            setToastMessage(
              `Transaction "${transactionToDelete.name}" deleted.`,
            );
          }
        }}
        title="Delete Transaction?"
        description={`Are you sure you want to delete the transaction "${transactionToDelete?.name}" for Rp ${Math.abs(transactionToDelete?.amount ?? 0).toLocaleString()}?`}
        confirmLabel="Yes, Delete"
        cancelLabel="Cancel"
        variant="danger"
        icon="trash"
      />

      {/* Action Notification Toast */}
      <NotificationToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
