// Storage em memória — dados vivem enquanto o processo está de pé.
// Reinício do servidor zera tudo. Ideal para demo, dev e testes.

export const db = {
  users: new Map(),         // id -> user
  usersByEmail: new Map(),  // email -> user
  episodes: new Map(),      // id -> episode
  seq: { user: 0, episode: 0 },
};

export function initDb() {
  // Nada a fazer: as estruturas em memória já estão prontas no boot.
}

export function resetDb() {
  db.users.clear();
  db.usersByEmail.clear();
  db.episodes.clear();
  db.seq.user = 0;
  db.seq.episode = 0;
}
