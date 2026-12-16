import mongoose from 'mongoose';

export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['in_progress', 'completed'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Date & time is required'],
    },
    priority: {
      type: String,
      enum: {
        values: [...PRIORITIES, null],
        message: 'Priority must be Low, Medium, High, or empty',
      },
      default: null,
      set: (val) => (val === '' || val === undefined ? null : val),
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Status must be in_progress or completed',
      },
      default: 'in_progress',
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ dueDate: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ title: 'text', description: 'text' });

const Task = mongoose.model('Task', taskSchema);

export default Task;
