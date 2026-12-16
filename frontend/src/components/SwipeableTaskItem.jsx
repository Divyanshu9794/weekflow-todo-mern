import { useRef, useState } from 'react';
import { Calendar, Check, Flag, Trash2 } from 'lucide-react';
import { formatTaskDateTime } from '../utils/dateUtils';

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const DELETE_REVEAL_WIDTH = 84;

export default function SwipeableTaskItem({
  task,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({
    active: false,
    startX: 0,
    startY: 0,
    initialOffset: 0,
    moved: false,
    horizontalLock: null,
  });

  const isCompleted = task.status === 'completed';

  function handlePointerDown(e) {
    // Ignore drag start from buttons/checkbox
    if (e.target.closest('button')) return;

    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      initialOffset: offsetX,
      moved: false,
      horizontalLock: null,
    };
    setIsDragging(true);
  }

  function handlePointerMove(e) {
    if (!dragState.current.active) return;

    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;

    if (dragState.current.horizontalLock === null) {
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        dragState.current.horizontalLock = Math.abs(dx) >= Math.abs(dy);
      }
    }

    if (!dragState.current.horizontalLock) return;

    if (Math.abs(dx) > 4) {
      dragState.current.moved = true;
    }

    const nextOffset = Math.max(
      -DELETE_REVEAL_WIDTH - 12,
      Math.min(0, dragState.current.initialOffset + dx)
    );
    setOffsetX(nextOffset);
  }

  function finishDrag() {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);

    if (offsetX <= -DELETE_REVEAL_WIDTH / 2) {
      setOffsetX(-DELETE_REVEAL_WIDTH);
    } else {
      setOffsetX(0);
    }
  }

  function handleCardClick() {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    if (offsetX < 0) {
      setOffsetX(0);
      return;
    }
    onEdit(task);
  }

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-rose-500 shadow-xs"
      data-testid={`task-item-${task._id}`}
    >
      {/* Delete action revealed when swiped left */}
      <div className="absolute inset-y-0 right-0 flex w-[84px] items-center justify-center bg-rose-500">
        <button
          type="button"
          onClick={() => onDelete(task._id)}
          aria-label={`Delete ${task.title}`}
          className="flex h-full w-full flex-col items-center justify-center gap-1 text-white transition hover:bg-rose-600 active:bg-rose-700"
        >
          <Trash2 className="h-4 w-4" />
          <span className="text-[11px] font-semibold tracking-wide">Delete</span>
        </button>
      </div>

      {/* Foreground task card */}
      <div
        role="button"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEdit(task);
          }
        }}
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`swipe-card relative z-10 flex w-full cursor-pointer items-start gap-3 rounded-2xl border px-3.5 py-3 select-none ${
          isCompleted
            ? 'border-slate-200/80 bg-slate-50/95'
            : 'border-slate-200 bg-white hover:border-indigo-200'
        }`}
      >
        {/* Status toggle button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleStatus(task);
          }}
          aria-label={
            isCompleted
              ? `Mark "${task.title}" as in progress`
              : `Mark "${task.title}" as completed`
          }
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
            isCompleted
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-slate-300 bg-white text-transparent hover:border-indigo-500'
          }`}
        >
          <Check className="h-3 w-3 stroke-[3]" />
        </button>

        {/* Task details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h4
              className={`text-sm font-semibold leading-snug break-words ${
                isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'
              }`}
            >
              {task.title}
            </h4>

            {task.priority && (
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                  PRIORITY_STYLES[task.priority] || ''
                }`}
              >
                <Flag className="h-2.5 w-2.5" />
                {task.priority}
              </span>
            )}
          </div>

          {task.description && (
            <p
              className={`mt-1 line-clamp-2 text-xs leading-relaxed ${
                isCompleted ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-indigo-500" />
              {formatTaskDateTime(task.dueDate)}
            </span>
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                isCompleted
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              {isCompleted ? 'Completed' : 'In Progress'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
