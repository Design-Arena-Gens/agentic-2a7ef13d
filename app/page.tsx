"use client";
import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import { CalendarGrid } from "@/components/Scheduler/CalendarGrid";
import { Workout } from "@/lib/types";
import { getMonday, minutesToTime, weekDays } from "@/lib/scheduler";
import { WorkoutForm } from "@/components/Scheduler/WorkoutForm";
import { loadState, removeWorkout, saveState, upsertWorkout } from "@/lib/storage";
import { v4 as uuid } from "uuid";

dayjs.extend(isoWeek);

export default function Page() {
  const [weekStartISO, setWeekStartISO] = useState<string>(() =>
    getMonday().toISOString()
  );
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [editing, setEditing] = useState<Workout | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const persisted = loadState();
    if (persisted) {
      setWeekStartISO(persisted.weekStartISO);
      setWorkouts(persisted.workouts);
    }
    // theme
    setDark(
      typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  }, []);

  useEffect(() => {
    saveState({ weekStartISO, workouts });
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [weekStartISO, workouts, dark]);

  const days = useMemo(() => weekDays(weekStartISO), [weekStartISO]);

  function shiftWeek(delta: number) {
    const next = dayjs(weekStartISO).add(delta, "week").toISOString();
    setWeekStartISO(next);
  }

  function createAt(dayIndex: number, start: number, end: number) {
    setEditing({
      id: uuid(),
      title: "",
      category: "strength",
      dayIndex,
      startMinutes: start,
      endMinutes: end,
      recurrence: "none",
    });
  }

  function save(w: Workout) {
    setWorkouts((prev) => upsertWorkout(prev, w));
    if (w.recurrence === "weekly") {
      // For recurrence, just store the flag; UI will show in each week via duplication logic
      // Keep minimal: duplication is not applied here to avoid infinite growth.
    }
    setEditing(null);
  }

  function remove(id: string) {
    setWorkouts((prev) => removeWorkout(prev, id));
    setEditing(null);
  }

  return (
    <main className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Gym Planner</h1>
          <p className="text-sm text-gray-500">
            Plan your week. Click and drag to add workouts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-outline" onClick={() => shiftWeek(-1)}>
            ? Previous
          </button>
          <button
            className="btn btn-outline"
            onClick={() => setWeekStartISO(getMonday().toISOString())}
          >
            This week
          </button>
          <button className="btn btn-outline" onClick={() => shiftWeek(1)}>
            Next ?
          </button>
          <button
            className="btn btn-primary"
            onClick={() =>
              setEditing({
                id: uuid(),
                title: "",
                category: "strength",
                dayIndex: dayjs().isoWeekday() - 1,
                startMinutes: 18 * 60,
                endMinutes: 19 * 60,
                recurrence: "none",
              })
            }
          >
            Quick add
          </button>
          <button
            className="btn btn-outline"
            onClick={() => setDark((d) => !d)}
            title="Toggle dark mode"
            aria-label="Toggle dark mode"
          >
            {dark ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-7 gap-2">
        {days.map((d, i) => (
          <div key={d.iso} className="text-center text-sm font-medium">
            {d.label}
          </div>
        ))}
      </div>

      <CalendarGrid workouts={workouts} onCreateAt={createAt} onOpen={setEditing} />

      <footer className="text-center text-xs text-gray-500">
        Tip: Click a workout to edit. Times use 30-minute steps.
      </footer>

      {editing ? (
        <WorkoutForm
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={save}
          onDelete={(id) => remove(id)}
        />
      ) : null}
    </main>
  );
}

