import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { AppController } from './app.controller';
import { DatabaseModule } from './lib/database/database.module';
import { AuthModule } from './module/auth/auth.module';
import { TeamsModule } from './module/teams/teams.module';
import { UsersModule } from './module/users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthenticationModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: {
          key:
            config.get<string>('JWT_SECRET') ??
            (config.get<string>('NODE_ENV') === 'production'
              ? ''
              : 'local-development-secret-change-before-deploy-32bytes'),
          ttl: '15m',
        },
        refreshToken: false,
      }),
    }),
    UsersModule,
    AuthModule,
    TeamsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
