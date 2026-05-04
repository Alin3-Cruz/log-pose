import { episodeService } from './episode.service.js';

export const episodeController = {
  create: (req, res, next) => {
    try {
      res.status(201).json(episodeService.create(req.user.id, req.body));
    } catch (err) { next(err); }
  },

  list: (req, res, next) => {
    try {
      const { rows, total } = episodeService.list(req.user.id, req.query);
      res.json({
        data: rows,
        page: req.query.page,
        pageSize: req.query.pageSize,
        total,
      });
    } catch (err) { next(err); }
  },

  get: (req, res, next) => {
    try {
      res.json(episodeService.get(req.user.id, req.params.id));
    } catch (err) { next(err); }
  },

  update: (req, res, next) => {
    try {
      res.json(episodeService.update(req.user.id, req.params.id, req.body));
    } catch (err) { next(err); }
  },

  remove: (req, res, next) => {
    try {
      episodeService.remove(req.user.id, req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  },
};
