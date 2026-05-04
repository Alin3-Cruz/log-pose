import { db } from '../../config/db.js';

const findOwned = (id, userId) => {
  const ep = db.episodes.get(id);
  return ep && ep.user_id === userId ? ep : null;
};

export const episodeRepository = {
  insert: (data) => {
    const id = ++db.seq.episode;
    const ep = {
      id,
      user_id: data.user_id,
      anime: data.anime,
      title: data.title,
      season: data.season ?? 1,
      number: data.number,
      status: data.status ?? 'EM_ANDAMENTO',
      watched_at: data.watched_at ?? null,
      notes: data.notes ?? null,
      created_at: new Date().toISOString(),
    };
    db.episodes.set(id, ep);
    return ep;
  },

  findById: (id, userId) => findOwned(id, userId),

  list: ({ user_id, status, anime, page, pageSize }) => {
    const animeQ = anime ? anime.toLowerCase() : null;
    const all = [];
    for (const ep of db.episodes.values()) {
      if (ep.user_id !== user_id) continue;
      if (status && ep.status !== status) continue;
      if (animeQ && !ep.anime.toLowerCase().includes(animeQ)) continue;
      all.push(ep);
    }
    all.sort((a, b) => {
      if (a.anime !== b.anime) return a.anime.localeCompare(b.anime);
      if (a.season !== b.season) return a.season - b.season;
      return a.number - b.number;
    });
    const total = all.length;
    const offset = (page - 1) * pageSize;
    const rows = all.slice(offset, offset + pageSize);
    return { rows, total };
  },

  update: (id, userId, data) => {
    const ep = findOwned(id, userId);
    if (!ep) return null;
    const next = { ...ep, ...data, id: ep.id, user_id: ep.user_id };
    db.episodes.set(id, next);
    return next;
  },

  remove: (id, userId) => {
    const ep = findOwned(id, userId);
    if (!ep) return false;
    db.episodes.delete(id);
    return true;
  },
};
