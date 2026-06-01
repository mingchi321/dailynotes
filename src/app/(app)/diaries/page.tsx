import { BookOpen } from "lucide-react";
import { Diary } from "@/components/Diary";

export default function DiariesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8 md:py-10">
      <div className="mb-8 hidden md:block">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft">
            <BookOpen className="h-5 w-5 text-accent" aria-hidden />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">日记本</h1>
            <p className="text-sm text-muted">记录心情与每一天的故事</p>
          </div>
        </div>
      </div>

      <Diary />
    </div>
  );
}
