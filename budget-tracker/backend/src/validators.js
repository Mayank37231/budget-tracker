import { z } from 'zod';

export const TransactionSchema = z.object({
  amount: z.number().positive(),
  currency: z.enum(['USD','INR']),
  category: z.enum(['Food','Travel','Utilities','Other']),
  description: z.string().max(100).optional().or(z.literal('')),
});
