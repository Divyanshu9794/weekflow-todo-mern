import Task from '../models/Task.js';

function atOffsetFromMonday(baseDate, dayOffset, hour, minute) {
  const d = new Date(baseDate);
  const currentDay = d.getDay(); // 0=Sun, 1=Mon
  const daysSinceMonday = (currentDay + 6) % 7;
  d.setDate(d.getDate() - daysSinceMonday + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export async function seedSampleTasksIfEmpty() {
  const count = await Task.countDocuments();
  if (count > 0) return;

  const now = new Date();
  const sampleTasks = [
    // Last Week
    {
      title: 'Finalize Q4 product roadmap',
      description: 'Review sprint deliverables and align timeline with design and QA.',
      dueDate: atOffsetFromMonday(now, -6, 10, 0),
      priority: 'High',
      status: 'completed',
    },
    {
      title: 'Grocery & pantry restock',
      description: 'Coffee beans, oat milk, fresh fruits, and sparkling water.',
      dueDate: atOffsetFromMonday(now, -4, 18, 30),
      priority: 'Low',
      status: 'completed',
    },
    {
      title: 'Pay monthly internet bill',
      description: 'Download receipt for reimbursement.',
      dueDate: atOffsetFromMonday(now, -2, 12, 0),
      priority: 'Medium',
      status: 'in_progress',
    },

    // This Week
    {
      title: 'Design weekly sprint wireframe',
      description: 'Create mobile-first layout for task summary cards and swipe actions.',
      dueDate: atOffsetFromMonday(now, 0, 9, 30),
      priority: 'High',
      status: 'completed',
    },
    {
      title: 'Build Express & MongoDB task API',
      description: 'Implement CRUD endpoints, search filter, and Monday–Sunday week grouping.',
      dueDate: atOffsetFromMonday(now, 1, 14, 0),
      priority: 'High',
      status: 'completed',
    },
    {
      title: 'Team standup & PR review',
      description: 'Review frontend pull requests and discuss responsive breakpoints.',
      dueDate: atOffsetFromMonday(now, 2, 11, 0),
      priority: 'Medium',
      status: 'in_progress',
    },
    {
      title: 'Evening gym session',
      description: '45 mins strength training + stretching.',
      dueDate: atOffsetFromMonday(now, 3, 19, 0),
      priority: 'Low',
      status: 'in_progress',
    },
    {
      title: 'Prepare demo presentation',
      description: 'Record walkthrough of create, edit, swipe-delete, and search flows.',
      dueDate: atOffsetFromMonday(now, 4, 16, 30),
      priority: 'High',
      status: 'in_progress',
    },

    // Next Week
    {
      title: 'Dentist checkup appointment',
      description: 'Arrive 10 minutes early at Downtown Dental Clinic.',
      dueDate: atOffsetFromMonday(now, 7, 10, 15),
      priority: 'Medium',
      status: 'in_progress',
    },
    {
      title: 'Plan weekend hike',
      description: 'Check trail weather forecast and pack water & snacks.',
      dueDate: atOffsetFromMonday(now, 12, 8, 0),
      priority: 'Low',
      status: 'in_progress',
    },
  ];

  await Task.insertMany(sampleTasks);
  console.log(`Seeded ${sampleTasks.length} sample tasks across 3 weeks`);
}
