import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as tasksApi from './api/tasksApi';

vi.mock('./api/tasksApi');

const mockWeeks = [
  {
    weekKey: '2026-12-14',
    weekEndKey: '2026-12-20',
    weekStart: '2026-12-14T00:00:00.000Z',
    weekEnd: '2026-12-20T23:59:59.999Z',
    openCount: 1,
    completedCount: 1,
    totalCount: 2,
    tasks: [
      {
        _id: 'task-1',
        title: 'Finish MERN assignment',
        description: 'Build weekly cards and swipe delete',
        dueDate: '2026-12-16T10:00:00.000Z',
        priority: 'High',
        status: 'in_progress',
      },
      {
        _id: 'task-2',
        title: 'Setup Express API',
        description: 'CRUD + search endpoints',
        dueDate: '2026-12-14T09:00:00.000Z',
        priority: 'Medium',
        status: 'completed',
      },
    ],
  },
];

describe('WeekFlow Mobile UI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    tasksApi.fetchWeeklyTasks.mockResolvedValue({
      weeks: mockWeeks,
      summary: { totalOpen: 1, totalCompleted: 1, totalTasks: 2 },
    });
    tasksApi.searchTasks.mockResolvedValue({
      tasks: mockWeeks[0].tasks,
    });
    tasksApi.createTask.mockResolvedValue({
      task: {
        _id: 'task-3',
        title: 'Deploy app',
        description: 'Verify production build',
        dueDate: '2026-12-18T14:00:00.000Z',
        priority: 'Low',
        status: 'in_progress',
      },
    });
    tasksApi.updateTaskStatus.mockResolvedValue({
      task: { ...mockWeeks[0].tasks[0], status: 'completed' },
    });
    tasksApi.deleteTask.mockResolvedValue({ message: 'Task deleted', id: 'task-1' });
  });

  it('renders weekly summary cards with open and completed counts and expands tasks', async () => {
    render(<App />);

    const card = await screen.findByTestId('week-card-2026-12-14');
    expect(within(card).getByText('1 Open')).toBeInTheDocument();
    expect(within(card).getByText('1 Completed')).toBeInTheDocument();
    expect(screen.getByText('Finish MERN assignment')).toBeInTheDocument();
  });

  it('creates a new task via Add Task modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Finish MERN assignment');
    await user.click(screen.getByRole('button', { name: /add task/i }));

    const titleInput = screen.getByLabelText(/title/i);
    await user.type(titleInput, 'Deploy app');
    await user.click(screen.getByRole('button', { name: /^save$/i }));

    await waitFor(() => {
      expect(tasksApi.createTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Deploy app',
        })
      );
    });
  });

  it('toggles task status and refreshes weekly counts', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Finish MERN assignment');
    const toggleBtn = screen.getByRole('button', {
      name: /mark "finish mern assignment" as completed/i,
    });
    await user.click(toggleBtn);

    await waitFor(() => {
      expect(tasksApi.updateTaskStatus).toHaveBeenCalledWith('task-1', 'completed');
      expect(tasksApi.fetchWeeklyTasks).toHaveBeenCalledTimes(2);
    });
  });

  it('supports swipe-left to delete a task', async () => {
    const user = userEvent.setup();
    render(<App />);

    const taskContainer = await screen.findByTestId('task-item-task-1');
    const cardButton = within(taskContainer).getByText('Finish MERN assignment').closest('[role="button"]');

    fireEvent.pointerDown(cardButton, { clientX: 250, clientY: 20 });
    fireEvent.pointerMove(cardButton, { clientX: 150, clientY: 20 });
    fireEvent.pointerUp(cardButton);

    const deleteBtn = within(taskContainer).getByRole('button', {
      name: /delete finish mern assignment/i,
    });
    await user.click(deleteBtn);

    await waitFor(() => {
      expect(tasksApi.deleteTask).toHaveBeenCalledWith('task-1');
    });
  });

  it('opens search overlay and shows view, edit, and delete actions', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Finish MERN assignment');
    await user.click(screen.getByRole('button', { name: /search tasks/i }));

    const searchInput = await screen.findByLabelText(/search keywords/i);
    await user.type(searchInput, 'MERN');

    await waitFor(() => {
      expect(tasksApi.searchTasks).toHaveBeenCalledWith('MERN');
    });

    expect(screen.getAllByRole('button', { name: /view/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /edit/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /delete/i }).length).toBeGreaterThan(0);
  });
});
