import { z } from 'zod';

export const STATUS = ['EM_ANDAMENTO', 'FINALIZADO'];

export const createEpisodeSchema = z.object({
  anime: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(200),
  season: z.number().int().min(1).max(99).default(1),
  number: z.number().int().min(1).max(9999),
  status: z.enum(STATUS).default('EM_ANDAMENTO'),
  watched_at: z.string().datetime().optional().nullable(),
  notes: z.string().max(1000).optional().nullable(),
});

export const updateEpisodeSchema = createEpisodeSchema.partial();

export const listEpisodesQuerySchema = z.object({
  status: z.enum(STATUS).optional(),
  anime: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
