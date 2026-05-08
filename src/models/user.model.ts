import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import bcrypt from 'bcryptjs';
import config from '../config';
import { UserRole, UserStatus } from '../types';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  fullName!: string;

  @Column({ name: 'birth_date', type: 'varchar' }) // stored as ISO string for SQLite compat
  birthDate!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password!: string;

  @Column({
    type: 'varchar',
    enum: UserRole,
    default: UserRole.USER,
  })
  role!: UserRole;

  @Column({
    type: 'varchar',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status!: UserStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword(): Promise<void> {
    // Only hash if password was explicitly modified (not loaded from DB)
    if (this.password && !this.password.startsWith('$2')) {
      this.password = await bcrypt.hash(this.password, config.bcrypt.saltRounds);
    }
  }

  async comparePassword(plain: string): Promise<boolean> {
    return bcrypt.compare(plain, this.password);
  }

  toJSON(): Omit<User, 'password' | 'hashPassword' | 'comparePassword' | 'toJSON'> {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...rest } = this as User & { password: string };
    return rest;
  }
}
