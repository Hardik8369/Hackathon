import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { QueryFailedError, Repository } from 'typeorm';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async register(input: { email: string; name: string; password: string }) {
    const user = this.users.create({
      email: input.email.trim().toLowerCase(),
      name: input.name.trim(),
      passwordHash: await this.passwordHasher.hash(input.password),
    });
    try {
      await this.users.save(user);
    } catch (error) {
      if (this.isUniqueViolation(error)) throw new ConflictException('Email already registered');
      throw error;
    }
    return { user: this.publicUser(user), ...(await this.tokens.issue(String(user.id), { method: 'password' })) };
  }

  async signIn(email: string, password: string) {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
    const valid = await this.passwordHasher.verify(password, user?.passwordHash);
    if (!valid || !user) throw new UnauthorizedException('Invalid email or password');
    if (this.passwordHasher.needsRehash(user.passwordHash)) {
      user.passwordHash = await this.passwordHasher.hash(password);
      await this.users.save(user);
    }
    return { user: this.publicUser(user), ...(await this.tokens.issue(String(user.id), { method: 'password' })) };
  }

  private publicUser(user: User) {
    const { id, email, name, school, major, createdAt } = user;
    return { id, email, name, school, major, createdAt };
  }

  private isUniqueViolation(error: unknown) {
    return error instanceof QueryFailedError &&
      typeof error.driverError === 'object' &&
      error.driverError !== null &&
      'code' in error.driverError &&
      error.driverError.code === 'SQLITE_CONSTRAINT_UNIQUE';
  }
}
