import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';
import { User } from '../users/user.entity';
import { TeamsService } from './teams.service';

class CreateTeamDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;
}

class JoinTeamDto {
  @IsString()
  @MinLength(8)
  @MaxLength(20)
  inviteCode: string;
}

class ProjectDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(500)
  repositoryUrl?: string | null;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(500)
  demoUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  technologies?: string | null;
}

class SubmissionDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title: string;

  @IsString()
  @MinLength(20)
  @MaxLength(5000)
  summary: string;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(500)
  repositoryUrl?: string | null;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(500)
  demoUrl?: string | null;
}

@Controller('teams')
export class TeamsController {
  constructor(private readonly teams: TeamsService) {}

  @Post()
  create(@CurrentUser() user: User, @Body() body: CreateTeamDto) {
    return this.teams.create(user.id, body.name);
  }

  @Post('join')
  join(@CurrentUser() user: User, @Body() body: JoinTeamDto) {
    return this.teams.join(user.id, body.inviteCode);
  }

  @Get('mine')
  mine(@CurrentUser() user: User) {
    return this.teams.mine(user.id);
  }

  @Delete('leave')
  leave(@CurrentUser() user: User) {
    return this.teams.leave(user.id);
  }

  @Get(':teamId')
  get(@Param('teamId', ParseIntPipe) teamId: number) {
    return this.teams.get(teamId);
  }

  @Patch(':teamId/project')
  saveProject(@CurrentUser() user: User, @Param('teamId', ParseIntPipe) teamId: number, @Body() body: ProjectDto) {
    return this.teams.saveProject(user.id, teamId, {
      ...body,
      repositoryUrl: body.repositoryUrl ?? null,
      demoUrl: body.demoUrl ?? null,
      technologies: body.technologies ?? null,
    });
  }

  @Post(':teamId/submission')
  submit(@CurrentUser() user: User, @Param('teamId', ParseIntPipe) teamId: number, @Body() body: SubmissionDto) {
    return this.teams.submit(user.id, teamId, {
      ...body,
      repositoryUrl: body.repositoryUrl ?? null,
      demoUrl: body.demoUrl ?? null,
    });
  }
}
