import { ChevronDown, CheckCircle2, CircleDashed, Plus } from 'lucide-react';
import { formatWeekRange, getRelativeWeekLabel } from '../utils/dateUtils';
import SwipeableTaskItem from './SwipeableTaskItem';

export default function WeekSummaryCard({
  week,
  isExpanded,
  isCurrentWeek,
  onToggleExpand,
  onToggleTaskStatus,
  onEditTask,
  onDeleteTask,
  onAddTaskForWeek,
}) {
  const { weekKey, weekEndKey, openCount, completedCount, totalCount, tasks } = week;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const relativeLabel = getRelativeWeekLabel(weekKey);
  const dateRange = formatWeekRange(weekKey, weekEndKey);

  return (
    <section
      className={`overflow-hidden rounded-2xl border bg-white transition-shadow ${
        isCurrentWeek
          ? 'border-indigo-200 shadow-sm ring-1 ring-indigo-100'
          : 'border-slate-200/90 shadow-2xs'
      }`}
      data-testid={`week-card-${weekKey}`}
    >
      {/* Summary Header (tap to expand/collapse) */}
      <button
        type="button"
        onClick={() => onToggleExpand(weekKey)}
        aria-expanded={isExpanded}
        className="w-full px-4 py-3.5 text-left transition hover:bg-slate-50/70 active:bg-slate-50"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isCurrentWeek
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {relativeLabel}
              </span>
              <span className="text-[11px] font-medium text-slate-400">Mon – Sun</span>
            </div>
            <h3 className="mt-1.5 text-base font-bold tracking-tight text-slate-900">
              {dateRange}
            </h3>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <span className="text-xs font-bold text-indigo-600">{progressPct}%</span>
            <ChevronDown
              className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${
                isExpanded ? 'rotate-180 text-indigo-600' : ''
              }`}
            />
          </div>
        </div>

        {/* Open vs Completed Counts + Progress Bar */}
        <div className="mt-3 flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <CircleDashed className="h-3.5 w-3.5 text-amber-600" />
            <span>{openCount} Open</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>{completedCount} Completed</span>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </button>

      {/* Expanded Task List */}
      {isExpanded && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-3 py-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[11px] font-medium text-slate-400">
              Swipe left on a task to delete
            </span>
            <button
              type="button"
              onClick={() => onAddTaskForWeek(weekKey)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add here
            </button>
          </div>

          <div className="space-y-2.5">
            {tasks.map((task) => (
              <SwipeableTaskItem
                key={task._id}
                task={task}
                onToggleStatus={onToggleTaskStatus}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
