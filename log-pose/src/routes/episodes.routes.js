import { Router } from 'express';
import { authRequired } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { episodeController } from '../modules/episodes/episode.controller.js';
import {
  createEpisodeSchema,
  updateEpisodeSchema,
  listEpisodesQuerySchema,
  idParamSchema,
} from '../modules/episodes/episode.schema.js';

export const episodesRoutes = Router();

episodesRoutes.use(authRequired);

episodesRoutes.get('/', validate(listEpisodesQuerySchema, 'query'), episodeController.list);
episodesRoutes.post('/', validate(createEpisodeSchema), episodeController.create);
episodesRoutes.get('/:id', validate(idParamSchema, 'params'), episodeController.get);
episodesRoutes.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateEpisodeSchema),
  episodeController.update
);
episodesRoutes.delete('/:id', validate(idParamSchema, 'params'), episodeController.remove);
