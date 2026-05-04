import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { userRepository } from './user.repository.js';

export const userService = {
  async register({ name, email, password }) {
    if (userRepository.findByEmail(email)) {
      throw new AppError('EMAIL_TAKEN', 'E-mail já cadastrado', 409);
    }
    const hash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
    return userRepository.insert({ name, email, password: hash });
  },

  async login({ email, password }) {
    const user = userRepository.findByEmail(email);
    if (!user) throw new AppError('INVALID_CREDENTIALS', 'E-mail ou senha inválidos', 401);

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new AppError('INVALID_CREDENTIALS', 'E-mail ou senha inválidos', 401);

    const token = jwt.sign(
      { sub: user.id, email: user.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES }
    );

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email },
    };
  },
};
