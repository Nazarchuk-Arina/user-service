import jwt from 'jsonwebtoken';
import config from '../config';
import { JwtPayload, UserRole } from '../types';

export const generateToken = (payload: { id: string; email: string; role: UserRole }): string => {
  return jwt.sign(
    { sub: payload.id, email: payload.email, role: payload.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn } as jwt.SignOptions
  );
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, config.jwt.secret) as JwtPayload;
};
