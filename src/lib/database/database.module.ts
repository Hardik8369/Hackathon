import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join, dirname } from 'node:path';
import { mkdirSync } from 'node:fs';
import { User } from '../../module/users/user.entity';
import { Team } from '../../module/teams/team.entity';
import { TeamMember } from '../../module/teams/team-member.entity';
import { Project } from '../../module/teams/project.entity';
import { Submission } from '../../module/teams/submission.entity';
import { InitialSchema1770000000000 } from './initial-schema.migration';

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const database = process.env.DATABASE_PATH
          ? join(process.cwd(), process.env.DATABASE_PATH)
          : join(process.cwd(), 'data', 'hackathon.sqlite');
        mkdirSync(dirname(database), { recursive: true });
        return {
          type: 'better-sqlite3' as const,
          database,
          entities: [User, Team, TeamMember, Project, Submission],
          migrations: [InitialSchema1770000000000],
          migrationsRun: true,
          synchronize: false,
          prepareDatabase: (connection) => connection.pragma('foreign_keys = ON'),
          logging: process.env.NODE_ENV === 'development',
        };
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
