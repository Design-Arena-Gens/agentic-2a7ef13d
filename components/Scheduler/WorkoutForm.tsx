"use client";
import { useEffect, useMemo, useState } from "react";
import { Workout, WorkoutCategory } from "@/lib/types";
import { minutesToTime } from "@/lib/scheduler";
import clsx from "clsx";

const categories: { value: WorkoutCategory; label: string }[] = [
  { value: "strength", label: "Strength" },
  { value: "cardio", label: "Cardio" },
  { value: "classes", label: "Class" },
  { value: "recovery", label: "Recovery" },
];

export function WorkoutForm({
  initial,
  onCancel,
  onSave,
  onDelete,
}: {
  initial: Workout;
  onCancel: () => void;
  onSave: (w: Workout) => void;
  onDelete?: (id: string) => void;
}) {
  const [workout, setWorkout] = useState<Workout>(initial);

  useEffect(() => {
    setWorkout(initial);
  }, [initial]);

  const duration = useMemo(
    () => Math.max(0, workout.endMinutes - workout.startMinutes),
    [workout.endMinutes, workout.startMinutes]
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onCancel}
        aria-hidden
      />
      <div className="relative w-full max-w-md card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {onDelete ? "Edit workout" : "Add workout"}
          </h2>
          <button className="btn btn-outline" onClick={onCancel}>
            Close
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="label">Title</label>
            <input
              className="input mt-1"
              value={workout.title}
              onChange={(e) =>
                setWorkout((w) => ({ ...w, title: e.target.value }))
              }
              placeholder="e.g. Upper body"
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select
              className="input mt-1"
              value={workout.category}
              onChange={(e) =>
                setWorkout((w) => ({
                  ...w,
                  category: e.target.value as WorkoutCategory,
                }))
              }
            >
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start</label>
              <input
                className="input mt-1"
                type="time"
                value={minutesToTime(workout.startMinutes)}
                onChange={(e) => {
                  const [h, m] = e.target.value.split(":").map(Number);
                  const mins = h * 60 + m;
                  setWorkout((w) => ({
                    ...w,
                    startMinutes: mins,
                    endMinutes: Math.max(mins + 30, w.endMinutes),
                  }));
                }}
                step={1800}
              />
            </div>
            <div>
              <label className="label">End</label>
              <input
                className="input mt-1"
                type="time"
                value={minutesToTime(workout.endMinutes)}
                onChange={(e) => {
                  const [h, m] = e.target.value.split(":").map(Number);
                  const mins = h * 60 + m;
                  setWorkout((w) => ({ ...w, endMinutes: mins }));
                }}
                step={1800}
              />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              className="input mt-1 h-24 resize-none"
              value={workout.notes ?? ""}
              onChange={(e) =>
                setWorkout((w) => ({ ...w, notes: e.target.value }))
              }
              placeholder="Optional notes"
            />
          </div>
          <div>
            <label className="label">Recurrence</label>
            <select
              className="input mt-1"
              value={workout.recurrence ?? "none"}
              onChange={(e) =>
                setWorkout((w) => ({
                  ...w,
                  recurrence: e.target.value as Workout["recurrence"],
                }))
              }
            >
              <option value="none">None</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between">
          {onDelete ? (
            <button
              className={clsx("btn", "btn-outline", "text-red-600") }
              onClick={() => onDelete(workout.id)}
            >
              Delete
            </button>
          ) : (
            <span className="text-sm text-gray-500">
              {duration ? `${Math.round(duration)} min` : null}
            </span>
          )}
          <div className="space-x-2">
            <button className="btn btn-outline" onClick={onCancel}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={() => onSave(workout)}
              disabled={!workout.title.trim() || workout.endMinutes <= workout.startMinutes}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

