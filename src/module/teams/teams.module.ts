import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Team } from './team.entity';
import { TeamMember } from './team-member.entity';
import { Project } from './project.entity';
import { Submission } from './submission.entity';
import { TeamsController } from './teams.controller';
import { TeamsService } from './teams.service';

@Module({
  imports: [TypeOrmModule.forFeature([Team, TeamMember, Project, Submission])],
  controllers: [TeamsController],
  providers: [TeamsService],
})
export class TeamsModule {}
