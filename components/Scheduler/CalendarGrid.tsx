"use client";
import { useMemo, useRef, useState } from "react";
import { Workout } from "@/lib/types";
import { clamp, roundToStep } from "@/lib/scheduler";
import clsx from "clsx";

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const ROWS_PER_HOUR = 2; // 30-min slots
const ROW_HEIGHT = 48; // px set in CSS via grid-auto-rows

function eventColorClass(cat: Workout["category"]) {
  switch (cat) {
    case "strength":
      return "event-strength";
    case "cardio":
      return "event-cardio";
    case "classes":
      return "event-classes";
    case "recovery":
      return "event-recovery";
    default:
      return "event-strength";
  }
}

export function CalendarGrid({
  workouts,
  onCreateAt,
  onOpen,
}: {
  workouts: Workout[];
  onCreateAt: (dayIndex: number, startMinutes: number, endMinutes: number) => void;
  onOpen: (w: Workout) => void;
}) {
  const [dragging, setDragging] = useState<{
    dayIndex: number;
    start: number;
    end: number;
  } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const eventsByDay = useMemo(() => {
    const m = new Map<number, Workout[]>();
    for (const w of workouts) {
      if (!m.has(w.dayIndex)) m.set(w.dayIndex, []);
      m.get(w.dayIndex)!.push(w);
    }
    for (const [k, arr] of m) {
      arr.sort((a, b) => a.startMinutes - b.startMinutes);
      m.set(k, arr);
    }
    return m;
  }, [workouts]);

  function positionToMinutes(y: number) {
    const rows = Math.round(y / ROW_HEIGHT);
    const minutes = rows * (60 / ROWS_PER_HOUR);
    return clamp(minutes, 0, 24 * 60);
  }

  function handleMouseDown(dayIndex: number, e: React.MouseEvent) {
    if (!gridRef.current) return;
    const bounds = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - bounds.top;
    const start = roundToStep(positionToMinutes(y), 30);
    setDragging({ dayIndex, start, end: start + 30 });
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (!dragging || !gridRef.current) return;
    const col = (e.target as HTMLElement).closest("[data-col]") as HTMLElement | null;
    if (!col) return;
    const bounds = col.getBoundingClientRect();
    const y = e.clientY - bounds.top;
    const end = roundToStep(positionToMinutes(y), 30);
    setDragging((d) => (d ? { ...d, end: clamp(end, 0, 24 * 60) } : d));
  }

  function handleMouseUp() {
    if (dragging) {
      const start = Math.min(dragging.start, dragging.end);
      const end = Math.max(dragging.start, dragging.end);
      const saneEnd = Math.max(start + 30, end);
      onCreateAt(dragging.dayIndex, start, saneEnd);
      setDragging(null);
    }
  }

  return (
    <div
      className="calendar-grid relative card overflow-hidden"
      ref={gridRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Hours column */}
      <div className="sticky left-0 z-10 bg-gray-50 dark:bg-gray-950">
        {HOURS.map((h) => (
          <div
            key={h}
            className="calendar-cell hour col-span-1"
            style={{ gridRow: `${h * ROWS_PER_HOUR + 1} / span ${ROWS_PER_HOUR}` }}
          >
            <div className="h-full flex items-start justify-end pt-1">{String(h).padStart(2, "0")}:00</div>
          </div>
        ))}
      </div>
      {/* 7 day columns */}
      {Array.from({ length: 7 }, (_, d) => (
        <div
          key={d}
          data-col
          className="relative"
          onMouseDown={(e) => handleMouseDown(d, e)}
          style={{ gridColumn: d + 2 }}
        >
          {/* background grid cells */}
          {Array.from({ length: 24 * ROWS_PER_HOUR }, (_, i) => (
            <div key={i} className="calendar-cell" />
          ))}

          {/* events */}
          {eventsByDay.get(d)?.map((w) => {
            const top = (w.startMinutes / 60) * ROW_HEIGHT * ROWS_PER_HOUR;
            const height =
              ((w.endMinutes - w.startMinutes) / 60) * ROW_HEIGHT * ROWS_PER_HOUR;
            return (
              <div
                key={w.id}
                className={clsx("event cursor-pointer", eventColorClass(w.category))}
                style={{
                  top,
                  height,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen(w);
                }}
              >
                <div className="truncate">{w.title}</div>
              </div>
            );
          })}

          {/* selection preview */}
          {dragging && dragging.dayIndex === d ? (
            <div
              className="absolute left-1 right-1 rounded bg-brand-400/30 border border-brand-400/60"
              style={{
                top:
                  (Math.min(dragging.start, dragging.end) / 60) *
                  ROW_HEIGHT *
                  ROWS_PER_HOUR,
                height:
                  (Math.abs(dragging.end - dragging.start) / 60) *
                  ROW_HEIGHT *
                  ROWS_PER_HOUR,
              }}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}

