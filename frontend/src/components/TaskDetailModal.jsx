import { Calendar, CheckCircle2, CircleDashed, Flag, Pencil, Trash2, X } from 'lucide-react';
import { formatTaskDateTime } from '../utils/dateUtils';

export default function TaskDetailModal({
  task,
  onClose,
  onEdit,
  onDelete,
  onToggleStatus,
}) {
  if (!task) return null;
  const isCompleted = task.status === 'completed';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isCompleted
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <CircleDashed className="h-3.5 w-3.5" />
            )}
            {isCompleted ? 'Completed' : 'In Progress'}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2
          id="task-detail-title"
          className="mt-3 text-xl font-bold leading-snug text-slate-900"
        >
          {task.title}
        </h2>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1">
            <Calendar className="h-3.5 w-3.5 text-indigo-500" />
            {formatTaskDateTime(task.dueDate)}
          </span>
          {task.priority && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1">
              <Flag className="h-3.5 w-3.5 text-amber-500" />
              {task.priority} Priority
            </span>
          )}
        </div>

        <div className="mt-4 rounded-2xl bg-slate-50 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Description
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {task.description || 'No description added.'}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={async () => {
              await onToggleStatus(task);
              onClose();
            }}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {isCompleted ? 'Mark In Progress' : 'Mark Completed'}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(task);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={async () => {
              await onDelete(task._id);
              onClose();
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
