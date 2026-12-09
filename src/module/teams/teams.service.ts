import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'node:crypto';
import { DataSource, Repository } from 'typeorm';
import { Project } from './project.entity';
import { Submission } from './submission.entity';
import { TeamMember } from './team-member.entity';
import { Team } from './team.entity';

const MAX_TEAM_SIZE = 6;

@Injectable()
export class TeamsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Team) private readonly teams: Repository<Team>,
    @InjectRepository(TeamMember) private readonly members: Repository<TeamMember>,
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    @InjectRepository(Submission) private readonly submissions: Repository<Submission>,
  ) {}

  async create(userId: number, name: string) {
    return this.dataSource.transaction(async (manager) => {
      if (await manager.exists(TeamMember, { where: { userId } })) {
        throw new ConflictException('You already belong to a team');
      }
      const team = await manager.save(Team, {
        name: name.trim(),
        inviteCode: randomBytes(9).toString('base64url'),
        leaderId: userId,
      });
      await manager.save(TeamMember, { teamId: team.id, userId });
      return { ...team, members: [{ userId }] };
    });
  }

  async join(userId: number, inviteCode: string) {
    return this.dataSource.transaction(async (manager) => {
      if (await manager.exists(TeamMember, { where: { userId } })) {
        throw new ConflictException('You already belong to a team');
      }
      const team = await manager.findOne(Team, { where: { inviteCode } });
      if (!team) throw new NotFoundException('Invite code is invalid');
      const size = await manager.countBy(TeamMember, { teamId: team.id });
      if (size >= MAX_TEAM_SIZE) throw new ConflictException('This team is full');
      await manager.save(TeamMember, { teamId: team.id, userId });
      return { teamId: team.id, teamName: team.name };
    });
  }

  async mine(userId: number) {
    const membership = await this.members.findOneBy({ userId });
    if (!membership) return null;
    return this.get(membership.teamId);
  }

  async get(teamId: number) {
    const team = await this.teams.findOneBy({ id: teamId });
    if (!team) throw new NotFoundException('Team not found');
    const [members, project, submission] = await Promise.all([
      this.members.find({ where: { teamId }, order: { joinedAt: 'ASC' } }),
      this.projects.findOneBy({ teamId }),
      this.submissions.findOneBy({ teamId }),
    ]);
    const { id, name, leaderId, createdAt } = team;
    return { id, name, leaderId, createdAt, members: members.map(({ userId, joinedAt }) => ({ userId, joinedAt })), project, submission };
  }

  async leave(userId: number) {
    return this.dataSource.transaction(async (manager) => {
      const membership = await manager.findOne(TeamMember, { where: { userId } });
      if (!membership) throw new NotFoundException('You are not on a team');
      const team = await manager.findOneByOrFail(Team, { id: membership.teamId });
      await manager.delete(TeamMember, { id: membership.id });
      const remaining = await manager.find(TeamMember, { where: { teamId: team.id }, order: { joinedAt: 'ASC' } });
      if (remaining.length === 0) {
        await manager.delete(Project, { teamId: team.id });
        await manager.delete(Submission, { teamId: team.id });
        await manager.delete(Team, { id: team.id });
      } else if (team.leaderId === userId) {
        team.leaderId = remaining[0].userId;
        await manager.save(team);
      }
      return { left: true, teamId: team.id };
    });
  }

  async saveProject(userId: number, teamId: number, input: Omit<Project, 'id' | 'teamId' | 'createdAt' | 'updatedAt'>) {
    const team = await this.requireLeader(userId, teamId);
    if (await this.submissions.existsBy({ teamId })) {
      throw new ConflictException('Project details are locked after submission');
    }
    const current = await this.projects.findOneBy({ teamId });
    const project = this.projects.create({ ...current, ...input, teamId: team.id });
    return this.projects.save(project);
  }

  async submit(userId: number, teamId: number, input: Pick<Submission, 'title' | 'summary' | 'repositoryUrl' | 'demoUrl'>) {
    const team = await this.requireLeader(userId, teamId);
    if (await this.submissions.existsBy({ teamId })) {
      throw new ConflictException('This team has already submitted');
    }
    return this.submissions.save(this.submissions.create({ ...input, teamId: team.id }));
  }

  private async requireLeader(userId: number, teamId: number) {
    const team = await this.teams.findOneBy({ id: teamId });
    if (!team) throw new NotFoundException('Team not found');
    if (team.leaderId !== userId) throw new ForbiddenException('Only the team leader can do this');
    return team;
  }
}
