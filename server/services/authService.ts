import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { storage } from '../storage';
import type { AdminUser } from '@shared/schema';

const JWT_SECRET = process.env.SESSION_SECRET || 'fallback-secret-key';
const SALT_ROUNDS = 12;

export class AuthService {
  async login(email: string, password: string): Promise<{ token: string; user: Omit<AdminUser, 'password'> } | null> {
    const user = await storage.getAdminUserByEmail(email);
    if (!user) {
      return null;
    }
    
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return null;
    }
    
    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '8h' }
    );
    
    const { password: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }
  
  async createAdminUser(email: string, password: string, name?: string): Promise<Omit<AdminUser, 'password'>> {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await storage.createAdminUser({
      email,
      password: hashedPassword,
      name,
      role: 'admin'
    });
    
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  
  verifyToken(token: string): { sub: string; email: string; role: string } | null {
    try {
      return jwt.verify(token, JWT_SECRET) as { sub: string; email: string; role: string };
    } catch {
      return null;
    }
  }
}

export const authService = new AuthService();
