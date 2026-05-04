import { db } from '../../config/db.js';

const publicView = (u) => u && {
  id: u.id, name: u.name, email: u.email, created_at: u.created_at,
};

export const userRepository = {
  insert: ({ name, email, password }) => {
    const id = ++db.seq.user;
    const user = { id, name, email, password, created_at: new Date().toISOString() };
    db.users.set(id, user);
    db.usersByEmail.set(email, user);
    return publicView(user);
  },
  findByEmail: (email) => db.usersByEmail.get(email) || null,
  findById: (id) => publicView(db.users.get(id)),
};
