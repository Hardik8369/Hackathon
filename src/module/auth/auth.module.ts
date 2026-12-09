import { Injectable, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationRegistry, PasswordHasher, TokenService, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from '../users/user.entity';
import { UsersModule } from '../users/users.module';
import { UsersService } from '../users/users.service';

@Injectable()
class UserJwtProvider extends JwtBearerProvider<User> {
  constructor(private readonly users: UsersService, registry: AuthenticationRegistry) {
    super();
    registry.registerProvider(this);
  }

  validate(claims: JwtClaims) {
    return claims.sub ? this.users.findById(claims.sub) : null;
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([User]), UsersModule],
  controllers: [AuthController],
  providers: [AuthService, PasswordHasher, UserJwtProvider],
})
export class AuthModule {}
