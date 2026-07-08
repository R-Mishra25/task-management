import { z } from 'zod';

const VALID_STATUSES = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const VALID_CATEGORIES = [
  'Study',
  'Development',
  'Office',
  'Personal',
  'Health',
  'Finance',
  'Others',
];

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
    description: z.string().max(2000).optional().default(''),
    category: z.enum(VALID_CATEGORIES).optional().default('Others'),
    priority: z.enum(VALID_PRIORITIES).optional().default('Medium'),
    status: z.enum(VALID_STATUSES).optional().default('Pending'),
    startDate: z.string().optional().nullable().transform((v) => (v ? new Date(v) : null)),
    dueDate: z.string().optional().nullable().transform((v) => (v ? new Date(v) : null)),
    notes: z.string().max(5000).optional().default(''),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200).optional(),
    description: z.string().max(2000).optional(),
    category: z.enum(VALID_CATEGORIES).optional(),
    priority: z.enum(VALID_PRIORITIES).optional(),
    status: z.enum(VALID_STATUSES).optional(),
    startDate: z.string().optional().nullable().transform((v) => (v ? new Date(v) : null)),
    dueDate: z.string().optional().nullable().transform((v) => (v ? new Date(v) : null)),
    notes: z.string().max(5000).optional(),
    archived: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid task ID'),
  }),
  query: z.object({}),
});

export const taskIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid task ID'),
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(VALID_STATUSES),
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid task ID'),
  }),
  query: z.object({}),
});

export const updatePrioritySchema = z.object({
  body: z.object({
    priority: z.enum(VALID_PRIORITIES),
  }),
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid task ID'),
  }),
  query: z.object({}),
});

export const taskQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    status: z.enum(VALID_STATUSES).optional(),
    priority: z.enum(VALID_PRIORITIES).optional(),
    category: z.enum(VALID_CATEGORIES).optional(),
    archived: z
      .string()
      .optional()
      .transform((v) => {
        if (v === undefined) return undefined;
        if (v === 'true') return true;
        if (v === 'false') return false;
        return undefined;
      }),
    sortBy: z
      .enum(['newest', 'oldest', 'dueDate', 'priority', 'recentlyUpdated'])
      .optional()
      .default('newest'),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    page: z
      .string()
      .optional()
      .transform((v) => (v ? parseInt(v, 10) : 1)),
    limit: z
      .string()
      .optional()
      .transform((v) => (v ? Math.min(parseInt(v, 10), 100) : 100)),
  }),
  body: z.object({}).optional(),
  params: z.object({}).optional(),
});
