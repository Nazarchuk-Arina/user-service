import { UserRepository } from '../repositories/user.repository';
import { User } from '../models/user.model';
import { UserRole, UserStatus } from '../types';
import { ApiError } from '../utils/api-error';
import { generateToken } from '../utils/jwt';

export interface RegisterDto {
  fullName: string;
  birthDate: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: Omit<User, 'password'>;
}

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const emailTaken = await this.userRepository.emailExists(dto.email);
    if (emailTaken) {
      throw ApiError.conflict(`Email "${dto.email}" is already registered`);
    }

    const user = await this.userRepository.create({
      fullName: dto.fullName,
      birthDate: dto.birthDate,
      email: dto.email.toLowerCase(),
      password: dto.password,
      role: dto.role ?? UserRole.USER,
      status: UserStatus.ACTIVE,
    });

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    return { token, user: user.toJSON() as unknown as Omit<User, 'password'> };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(dto.email.toLowerCase());
    if (!user) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    const isMatch = await user.comparePassword(dto.password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    if (user.status === UserStatus.BLOCKED) {
      throw ApiError.forbidden('Your account has been blocked');
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    return { token, user: user.toJSON() as unknown as Omit<User, 'password'> };
  }

  async getUserById(targetId: string, requesterId: string, requesterRole: UserRole): Promise<User> {
    const isAdmin = requesterRole === UserRole.ADMIN;
    const isSelf = requesterId === targetId;

    if (!isAdmin && !isSelf) {
      throw ApiError.forbidden('Access denied');
    }

    const user = await this.userRepository.findById(targetId);
    if (!user) {
      throw ApiError.notFound(`User with id "${targetId}" not found`);
    }

    return user;
  }

  async getAllUsers(requesterRole: UserRole): Promise<User[]> {
    if (requesterRole !== UserRole.ADMIN) {
      throw ApiError.forbidden('Only admins can list users');
    }
    return this.userRepository.findAll();
  }

  async blockUser(targetId: string, requesterId: string, requesterRole: UserRole): Promise<User> {
    const isAdmin = requesterRole === UserRole.ADMIN;
    const isSelf = requesterId === targetId;

    if (!isAdmin && !isSelf) {
      throw ApiError.forbidden('Access denied');
    }

    const user = await this.userRepository.findById(targetId);
    if (!user) {
      throw ApiError.notFound(`User with id "${targetId}" not found`);
    }

    if (user.status === UserStatus.BLOCKED) {
      throw ApiError.badRequest('User is already blocked');
    }

    user.status = UserStatus.BLOCKED;
    return this.userRepository.save(user);
  }
}
