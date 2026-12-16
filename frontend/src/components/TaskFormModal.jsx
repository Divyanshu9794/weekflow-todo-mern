import { useEffect, useState } from 'react';
import { Calendar, Clock, Trash2, X } from 'lucide-react';
import {
  combineDateAndTime,
  toDateInputValue,
  toTimeInputValue,
} from '../utils/dateUtils';

const PRIORITIES = [
  { label: 'None', value: '' },
  { label: 'Low', value: 'Low' },
  { label: 'Medium', value: 'Medium' },
  { label: 'High', value: 'High' },
];

export default function TaskFormModal({
  isOpen,
  initialTask,
  defaultDate,
  onClose,
  onSave,
  onDelete,
}) {
  const isEditing = Boolean(initialTask?._id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('in_progress');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSubmitting(false);

    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setDate(toDateInputValue(initialTask.dueDate));
      setTime(toTimeInputValue(initialTask.dueDate));
      setPriority(initialTask.priority || '');
      setStatus(initialTask.status || 'in_progress');
    } else {
      const seedDate = defaultDate || new Date();
      setTitle('');
      setDescription('');
      setDate(toDateInputValue(seedDate));
      setTime(toTimeInputValue(seedDate));
      setPriority('');
      setStatus('in_progress');
    }
  }, [isOpen, initialTask, defaultDate]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      return;
    }
    if (!date || !time) {
      setError('Please choose both date and time.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const dueDate = combineDateAndTime(date, time);
      await onSave(
        {
          title: trimmedTitle,
          description: description.trim(),
          dueDate,
          priority: priority || null,
          ...(isEditing ? { status } : {}),
        },
        initialTask?._id
      );
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save task.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-center justify-between">
          <h2 id="task-form-title" className="text-lg font-bold text-slate-900">
            {isEditing ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Review sprint deliverables"
              maxLength={200}
              autoFocus
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Description <span className="font-normal lowercase text-slate-400">(optional)</span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, links, or checklist details..."
              maxLength={2000}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-date"
                className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label
                htmlFor="task-time"
                className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                <Clock className="h-3.5 w-3.5 text-indigo-500" />
                Time <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Priority <span className="font-normal lowercase text-slate-400">(optional)</span>
            </span>
            <div className="grid grid-cols-4 gap-2">
              {PRIORITIES.map((opt) => {
                const selected = priority === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setPriority(opt.value)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      selected
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status toggle when editing */}
          {isEditing && (
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('in_progress')}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    status === 'in_progress'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  In Progress
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('completed')}
                  className={`rounded-xl border py-2 text-xs font-semibold transition ${
                    status === 'completed'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  Completed
                </button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-2">
            {isEditing && onDelete && (
              <button
                type="button"
                onClick={async () => {
                  setSubmitting(true);
                  await onDelete(initialTask._id);
                  onClose();
                }}
                disabled={submitting}
                aria-label="Delete task"
                className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-[1.5] rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
