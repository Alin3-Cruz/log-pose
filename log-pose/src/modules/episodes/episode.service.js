import { AppError } from '../../middlewares/errorHandler.js';
import { episodeRepository } from './episode.repository.js';

export const episodeService = {
  create: (userId, data) => episodeRepository.insert({ ...data, user_id: userId }),

  list: (userId, query) =>
    episodeRepository.list({ user_id: userId, ...query }),

  get: (userId, id) => {
    const ep = episodeRepository.findById(id, userId);
    if (!ep) throw new AppError('NOT_FOUND', 'Episódio não encontrado', 404);
    return ep;
  },

  update: (userId, id, data) => {
    const ep = episodeRepository.update(id, userId, data);
    if (!ep) throw new AppError('NOT_FOUND', 'Episódio não encontrado', 404);
    return ep;
  },

  remove: (userId, id) => {
    const removed = episodeRepository.remove(id, userId);
    if (!removed) throw new AppError('NOT_FOUND', 'Episódio não encontrado', 404);
  },
};
