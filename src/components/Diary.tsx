"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { supabase } from "../../supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import type { Diary as DiaryEntry } from "@/types/database";
import { LoadingSpinner } from "./LoadingSpinner";

const MOODS = [
  { value: "开心", emoji: "😊" },
  { value: "平静", emoji: "😌" },
  { value: "难过", emoji: "😢" },
  { value: "焦虑", emoji: "😤" },
  { value: "兴奋", emoji: "🤩" },
] as const;

const today = () => new Date().toISOString().slice(0, 10);

export function Diary() {
  const { user } = useAuth();
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(today());
  const [mood, setMood] = useState<string>(MOODS[0].value);
  const [content, setContent] = useState("");

  const fetchDiaries = useCallback(async () => {
    setError(null);
    const { data, error: fetchError } = await supabase
      .from("diaries")
      .select("*")
      .order("date", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setDiaries((data as DiaryEntry[]) ?? []);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      await fetchDiaries();
      if (!cancelled) setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [fetchDiaries]);

  useEffect(() => {
    const existing = diaries.find((d) => d.date === date);
    if (existing) {
      setContent(existing.content);
      setMood(existing.mood ?? MOODS[0].value);
    } else {
      setContent("");
      setMood(MOODS[0].value);
    }
  }, [date, diaries]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setError("请填写日记内容");
      return;
    }

    if (!user) return;

    setSubmitting(true);
    setError(null);

    const existing = diaries.find((d) => d.date === date);

    if (existing) {
      const { error: updateError } = await supabase
        .from("diaries")
        .update({ content: trimmed, mood })
        .eq("id", existing.id);

      setSubmitting(false);

      if (updateError) {
        setError(updateError.message);
        return;
      }
    } else {
      const { error: insertError } = await supabase.from("diaries").insert({
        user_id: user.id,
        content: trimmed,
        mood,
        date,
      });

      setSubmitting(false);

      if (insertError) {
        setError(insertError.message);
        return;
      }
    }

    setLoading(true);
    await fetchDiaries();
    setLoading(false);
  }

  function handleSelectDiary(entry: DiaryEntry) {
    setDate(entry.date);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-border bg-card p-4 shadow-sm md:p-6"
      >
        <h2 className="mb-4 text-sm font-semibold">写日记</h2>

        <div className="mb-4 grid gap-3 sm:grid-cols-2">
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
          <fieldset>
            <legend className="mb-1 block text-xs text-muted">心情</legend>
            <div className="flex flex-wrap gap-2">
              {MOODS.map(({ value, emoji }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMood(value)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    mood === value
                      ? "bg-accent-soft text-accent ring-2 ring-accent/30"
                      : "bg-stone-100 text-muted hover:bg-stone-200"
                  }`}
                >
                  {emoji} {value}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs text-muted">内容</span>
          <textarea
            required
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="今天发生了什么？"
            className="w-full resize-y rounded-lg border border-border px-3 py-2 text-sm leading-relaxed outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </label>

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
            <Save className="h-4 w-4" aria-hidden />
          )}
          {submitting ? "保存中…" : "保存日记"}
        </button>
      </form>

      <section className="rounded-2xl border border-border bg-card shadow-sm">
        <h2 className="border-b border-border px-4 py-3 text-sm font-semibold md:px-6">
          历史日记
        </h2>

        {loading ? (
          <LoadingSpinner label="正在同步日记…" />
        ) : diaries.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted md:px-6">
            还没有日记，写下第一篇吧
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {diaries.map((entry) => {
              const moodItem = MOODS.find((m) => m.value === entry.mood);
              const isSelected = entry.date === date;

              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectDiary(entry)}
                    className={`w-full px-4 py-3 text-left transition-colors md:px-6 ${
                      isSelected ? "bg-accent-soft/50" : "hover:bg-stone-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{entry.date}</span>
                      {entry.mood && (
                        <span className="rounded bg-stone-100 px-1.5 py-0.5 text-xs text-muted">
                          {moodItem?.emoji} {entry.mood}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">
                      {entry.content}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
