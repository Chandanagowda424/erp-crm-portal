import prisma from '../config/db';
import { comparePassword } from '../utils/password';
import { signToken, JwtPayload } from '../utils/jwt';
import { AppError } from '../middleware/errorHandler';

export class AuthService {
  async login(email: string, password: string): Promise<{ token: string; user: Omit<JwtPayload, 'iat' | 'exp'> & { name: string } }> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated. Contact admin.', 403);
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password.', 401);
    }

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = signToken(payload);

    return {
      token,
      user: {
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found.', 404);
    }

    return user;
  }
}

export const authService = new AuthService();
