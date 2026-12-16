import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Eye, Pencil, Search, Trash2, X } from 'lucide-react';
import { searchTasks } from '../api/tasksApi';
import { formatTaskDateTime } from '../utils/dateUtils';

export default function SearchOverlay({
  isOpen,
  refreshToken,
  onClose,
  onViewTask,
  onEditTask,
  onDeleteTask,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await searchTasks(query);
        if (!cancelled) {
          setResults(data.tasks || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Search failed');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, query, refreshToken]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-center bg-slate-100/90 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Search tasks"
    >
      <div className="flex h-full w-full max-w-lg flex-col bg-slate-50 md:my-6 md:h-[calc(100dvh-3rem)] md:rounded-3xl md:border md:border-slate-200 md:shadow-xl">
        {/* Top search bar */}
        <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-3 md:rounded-t-3xl">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to home"
            className="rounded-full p-2 text-slate-600 transition hover:bg-slate-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks by title or description..."
              autoFocus
              aria-label="Search keywords"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-9 pl-9 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {error && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-500">
            <span>
              {loading
                ? 'Searching...'
                : `${results.length} ${results.length === 1 ? 'task' : 'tasks'} found`}
            </span>
            {query.trim() && <span>Query: “{query.trim()}”</span>}
          </div>

          {!loading && results.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
              <Search className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No matching tasks
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try another keyword from a task title or description.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {results.map((task) => {
                const isCompleted = task.status === 'completed';
                return (
                  <div
                    key={task._id}
                    className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h4
                          className={`text-sm font-semibold ${
                            isCompleted
                              ? 'text-slate-400 line-through'
                              : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {task.description}
                          </p>
                        )}
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isCompleted
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {isCompleted ? 'Completed' : 'In Progress'}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <Calendar className="h-3 w-3 text-indigo-500" />
                        {formatTaskDateTime(task.dueDate)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewTask(task)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                        >
                          <Eye className="h-3 w-3" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
