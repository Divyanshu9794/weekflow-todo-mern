import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  CircleDashed,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  createTask,
  deleteTask,
  fetchWeeklyTasks,
  updateTask,
  updateTaskStatus,
} from './api/tasksApi';
import { getLocalWeekKey, parseYMD } from './utils/dateUtils';
import WeekSummaryCard from './components/WeekSummaryCard';
import TaskFormModal from './components/TaskFormModal';
import SearchOverlay from './components/SearchOverlay';
import TaskDetailModal from './components/TaskDetailModal';

export default function App() {
  const [weeks, setWeeks] = useState([]);
  const [summary, setSummary] = useState({
    totalOpen: 0,
    totalCompleted: 0,
    totalTasks: 0,
  });
  const [expandedWeeks, setExpandedWeeks] = useState(() => new Set());
  const hasInitializedExpansion = useRef(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultTaskDate, setDefaultTaskDate] = useState(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchRefreshToken, setSearchRefreshToken] = useState(0);
  const [viewingTask, setViewingTask] = useState(null);

  const currentWeekKey = getLocalWeekKey(new Date());

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const loadWeeks = useCallback(async () => {
    setError('');
    try {
      const data = await fetchWeeklyTasks();
      const loadedWeeks = data.weeks || [];
      setWeeks(loadedWeeks);
      setSummary(
        data.summary || {
          totalOpen: 0,
          totalCompleted: 0,
          totalTasks: 0,
        }
      );

      if (!hasInitializedExpansion.current && loadedWeeks.length > 0) {
        hasInitializedExpansion.current = true;
        const hasCurrent = loadedWeeks.some((w) => w.weekKey === currentWeekKey);
        const initialKey = hasCurrent ? currentWeekKey : loadedWeeks[0].weekKey;
        setExpandedWeeks(new Set([initialKey]));
      }
    } catch (err) {
      setError(err.message || 'Unable to load weekly tasks.');
    } finally {
      setLoading(false);
    }
  }, [currentWeekKey]);

  useEffect(() => {
    loadWeeks();
  }, [loadWeeks]);

  function handleToggleExpand(weekKey) {
    setExpandedWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(weekKey)) {
        next.delete(weekKey);
      } else {
        next.add(weekKey);
      }
      return next;
    });
  }

  function openCreateModal(weekKey = null) {
    setEditingTask(null);
    if (weekKey) {
      const monday = parseYMD(weekKey);
      monday.setHours(9, 0, 0, 0);
      setDefaultTaskDate(monday);
    } else {
      const now = new Date();
      now.setMinutes(0, 0, 0);
      now.setHours(now.getHours() + 1);
      setDefaultTaskDate(now);
    }
    setFormOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setDefaultTaskDate(null);
    setFormOpen(true);
  }

  async function handleSaveTask(payload, taskId) {
    if (taskId) {
      const res = await updateTask(taskId, payload);
      const updatedWeekKey = getLocalWeekKey(res.task.dueDate);
      setExpandedWeeks((prev) => new Set(prev).add(updatedWeekKey));
      showToast('Task updated');
    } else {
      const res = await createTask(payload);
      const createdWeekKey = getLocalWeekKey(res.task.dueDate);
      setExpandedWeeks((prev) => new Set(prev).add(createdWeekKey));
      showToast('Task added to week');
    }
    setSearchRefreshToken((n) => n + 1);
    await loadWeeks();
  }

  async function handleToggleStatus(task) {
    const nextStatus = task.status === 'completed' ? 'in_progress' : 'completed';
    try {
      await updateTaskStatus(task._id, nextStatus);
      setSearchRefreshToken((n) => n + 1);
      await loadWeeks();
      showToast(
        nextStatus === 'completed' ? 'Marked as completed' : 'Moved to in progress'
      );
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      await deleteTask(taskId);
      setSearchRefreshToken((n) => n + 1);
      await loadWeeks();
      showToast('Task deleted');
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  }

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const overallProgress =
    summary.totalTasks > 0
      ? Math.round((summary.totalCompleted / summary.totalTasks) * 100)
      : 0;

  return (
    <div className="flex min-h-dvh justify-center bg-slate-100">
      <div className="relative flex min-h-dvh w-full max-w-lg flex-col bg-slate-50 md:my-6 md:min-h-[calc(100dvh-3rem)] md:overflow-hidden md:rounded-3xl md:border md:border-slate-200/80 md:shadow-xl">
        {/* Top Mobile Header */}
        <header className="rounded-b-[28px] bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 px-5 pt-5 pb-6 text-white shadow-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
                <CalendarCheck2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-indigo-100">
                  {todayFormatted}
                </p>
                <h1 className="text-xl font-bold tracking-tight">WeekFlow</h1>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search tasks"
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur-xs transition hover:bg-white/25 active:scale-95"
            >
              <Search className="h-5 w-5" />
            </button>
          </div>

          {/* Weekly Progress Summary Strip */}
          <div className="mt-5 rounded-2xl bg-white/12 p-3.5 backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs font-medium text-indigo-100">
              <span>Overall Weekly Progress</span>
              <span className="font-bold text-white">{overallProgress}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-emerald-300 transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            <div className="mt-3 flex items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-2.5 py-1">
                <CircleDashed className="h-3.5 w-3.5 text-amber-200" />
                {summary.totalOpen} Open
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-2.5 py-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-200" />
                {summary.totalCompleted} Completed
              </span>
            </div>
          </div>
        </header>

        {/* Main Weekly Cards Feed */}
        <main className="flex-1 px-4 pt-5 pb-24">
          <div className="mb-3 flex items-center justify-between px-0.5">
            <h2 className="text-sm font-bold tracking-wide text-slate-700 uppercase">
              Weekly Overview
            </h2>
            <span className="text-xs font-medium text-slate-400">
              {weeks.length} {weeks.length === 1 ? 'week' : 'weeks'}
            </span>
          </div>

          {error && (
            <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              <span>{error}</span>
              <button
                type="button"
                onClick={loadWeeks}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 font-semibold text-rose-800 hover:bg-rose-200"
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="h-4 w-24 rounded-full bg-slate-200" />
                  <div className="mt-3 h-5 w-44 rounded-lg bg-slate-200" />
                  <div className="mt-4 flex gap-2">
                    <div className="h-6 w-20 rounded-xl bg-slate-100" />
                    <div className="h-6 w-24 rounded-xl bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : weeks.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <CalendarCheck2 className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                No tasks scheduled yet
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Create your first task and WeekFlow will organize it into Monday–Sunday weekly cards automatically.
              </p>
              <button
                type="button"
                onClick={() => openCreateModal()}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Add Task
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {weeks.map((week) => (
                <WeekSummaryCard
                  key={week.weekKey}
                  week={week}
                  isExpanded={expandedWeeks.has(week.weekKey)}
                  isCurrentWeek={week.weekKey === currentWeekKey}
                  onToggleExpand={handleToggleExpand}
                  onToggleTaskStatus={handleToggleStatus}
                  onEditTask={openEditModal}
                  onDeleteTask={handleDeleteTask}
                  onAddTaskForWeek={openCreateModal}
                />
              ))}
            </div>
          )}
        </main>

        {/* Floating Add Task CTA */}
        <div className="pointer-events-none fixed right-0 bottom-5 left-0 z-30 flex justify-center px-4 md:bottom-10">
          <div className="flex w-full max-w-lg justify-end px-1">
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95"
            >
              <Plus className="h-5 w-5" />
              Add Task
            </button>
          </div>
        </div>

        {/* Toast Feedback */}
        {toast && (
          <div className="pointer-events-none fixed bottom-22 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-lg">
            {toast}
          </div>
        )}

        {/* Search Overlay */}
        <SearchOverlay
          isOpen={searchOpen}
          refreshToken={searchRefreshToken}
          onClose={() => setSearchOpen(false)}
          onViewTask={(task) => setViewingTask(task)}
          onEditTask={(task) => openEditModal(task)}
          onDeleteTask={handleDeleteTask}
        />

        {/* Task View Modal (from Search) */}
        <TaskDetailModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
          onEdit={(task) => openEditModal(task)}
          onDelete={handleDeleteTask}
          onToggleStatus={handleToggleStatus}
        />

        {/* Create / Edit Task Modal */}
        <TaskFormModal
          isOpen={formOpen}
          initialTask={editingTask}
          defaultDate={defaultTaskDate}
          onClose={() => {
            setFormOpen(false);
            setEditingTask(null);
          }}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      </div>
    </div>
  );
}
