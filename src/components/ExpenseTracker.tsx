"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { supabase } from "../../supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import type { Expense, ExpenseType } from "@/types/database";
import { LoadingSpinner } from "./LoadingSpinner";

const CATEGORIES = ["餐饮", "交通", "购物", "娱乐", "居住", "工资", "其他"] as const;

const today = () => new Date().toISOString().slice(0, 10);

function formatAmount(amount: number, type: ExpenseType) {
  const prefix = type === "income" ? "+" : "-";
  return `${prefix}¥${amount.toFixed(2)}`;
}

export function ExpenseTracker() {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [type, setType] = useState<ExpenseType>("expense");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [date, setDate] = useState(today());
  const [remark, setRemark] = useState("");

  const fetchExpenses = useCallback(async () => {
    setError(null);
    const { data, error: fetchError } = await supabase
      .from("expenses")
      .select("*")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setExpenses((data as Expense[]) ?? []);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      await fetchExpenses();
      if (!cancelled) setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [fetchExpenses]);

  const summary = useMemo(() => {
    return expenses.reduce(
      (acc, item) => {
        const value = Number(item.amount);
        if (item.type === "income") acc.income += value;
        else acc.expense += value;
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [expenses]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!parsed || parsed <= 0) {
      setError("请输入有效金额");
      return;
    }

    if (!user) return;

    setSubmitting(true);
    setError(null);

    const { error: insertError } = await supabase.from("expenses").insert({
      user_id: user.id,
      amount: parsed,
      type,
      category,
      date,
      remark: remark.trim() || null,
    });

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setAmount("");
    setRemark("");
    setLoading(true);
    await fetchExpenses();
    setLoading(false);
  }

  async function handleDelete(id: string) {
    setSubmitting(true);
    setError(null);

    const { error: deleteError } = await supabase
      .from("expenses")
      .delete()
      .eq("id", id);

    setSubmitting(false);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setLoading(true);
    await fetchExpenses();
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted">总收入</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">
            ¥{summary.income.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted">总支出</p>
          <p className="mt-1 text-lg font-semibold text-rose-600">
            ¥{summary.expense.toFixed(2)}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-card p-4 shadow-sm md:p-6"
      >
        <h2 className="mb-4 text-sm font-semibold">添加账单</h2>

        <div className="mb-4 flex rounded-lg border border-border p-1">
          {(["expense", "income"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition-colors ${
                type === t
                  ? t === "income"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-700"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {t === "income" ? "收入" : "支出"}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-muted">金额</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted">分类</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted">日期</span>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs text-muted">备注（可选）</span>
            <input
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="例如：午餐、地铁卡充值"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </label>
        </div>

        {error && (
          <p className="mt-3 text-sm text-rose-600" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Plus className="h-4 w-4" aria-hidden />
          )}
          {submitting ? "保存中…" : "添加账单"}
        </button>
      </form>

      <section className="rounded-2xl border border-border bg-card shadow-sm">
        <h2 className="border-b border-border px-4 py-3 text-sm font-semibold md:px-6">
          账单列表
        </h2>

        {loading ? (
          <LoadingSpinner label="正在同步账单…" />
        ) : expenses.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted md:px-6">
            暂无账单，添加第一笔记录吧
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {expenses.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 px-4 py-3 md:px-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{item.category}</span>
                    <span className="rounded bg-stone-100 px-1.5 py-0.5 text-xs text-muted">
                      {item.date}
                    </span>
                  </div>
                  {item.remark && (
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {item.remark}
                    </p>
                  )}
                </div>
                <span
                  className={`shrink-0 text-sm font-semibold ${
                    item.type === "income" ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {formatAmount(Number(item.amount), item.type)}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  disabled={submitting}
                  className="shrink-0 rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                  aria-label="删除账单"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
