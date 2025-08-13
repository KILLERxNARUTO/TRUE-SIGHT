import { prisma } from '../config/prisma';
import { userRepository } from '../repositories/userRepository';
import { hashPassword, verifyPassword } from '../utils/password';
import { generateAccessToken, generateRefreshToken, hashToken } from './tokenService';
import dayjs from 'dayjs';

export const authService = {
  async register(email: string, password: string, name: string, role: 'MENTOR' | 'MENTEE') {
    const exists = await userRepository.findByEmail(email);
    if (exists) throw Object.assign(new Error('Email already in use'), { status: 400 });

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword(password),
        role,
        name,
        profile: role === 'MENTOR' ? { create: {} } : undefined,
      },
    });

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id, user.role);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt: dayjs().add(7, 'day').toDate(),
      },
    });

    return { user, accessToken, refreshToken };
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash)
      throw Object.assign(new Error('Invalid credentials'), { status: 401 });

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) throw Object.assign(new Error('Invalid credentials'), { status: 401 });

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id, user.role);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(refreshToken),
        expiresAt: dayjs().add(7, 'day').toDate(),
      },
    });

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return { user, accessToken, refreshToken };
  },
};