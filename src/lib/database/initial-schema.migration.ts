import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1770000000000 implements MigrationInterface {
  name = 'InitialSchema1770000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE "users" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "email" varchar(320) NOT NULL,
      "name" varchar(100) NOT NULL,
      "school" varchar(100),
      "major" varchar(100),
      "passwordHash" varchar NOT NULL,
      "createdAt" datetime NOT NULL DEFAULT (datetime('now')),
      CONSTRAINT "UQ_users_email" UNIQUE ("email")
    )`);
    await queryRunner.query(`CREATE TABLE "teams" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "name" varchar(80) NOT NULL,
      "inviteCode" varchar(12) NOT NULL,
      "leaderId" integer NOT NULL,
      "createdAt" datetime NOT NULL DEFAULT (datetime('now')),
      CONSTRAINT "UQ_teams_inviteCode" UNIQUE ("inviteCode"),
      CONSTRAINT "FK_teams_leader" FOREIGN KEY ("leaderId") REFERENCES "users" ("id") ON DELETE RESTRICT
    )`);
    await queryRunner.query(`CREATE TABLE "team_members" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "teamId" integer NOT NULL,
      "userId" integer NOT NULL,
      "joinedAt" datetime NOT NULL DEFAULT (datetime('now')),
      CONSTRAINT "UQ_team_members_user" UNIQUE ("userId"),
      CONSTRAINT "FK_team_members_team" FOREIGN KEY ("teamId") REFERENCES "teams" ("id") ON DELETE CASCADE,
      CONSTRAINT "FK_team_members_user" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE
    )`);
    await queryRunner.query('CREATE INDEX "IDX_team_members_team" ON "team_members" ("teamId")');
    await queryRunner.query(`CREATE TABLE "projects" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "teamId" integer NOT NULL,
      "name" varchar(120) NOT NULL,
      "description" text NOT NULL,
      "repositoryUrl" varchar(500),
      "demoUrl" varchar(500),
      "technologies" text,
      "createdAt" datetime NOT NULL DEFAULT (datetime('now')),
      "updatedAt" datetime NOT NULL DEFAULT (datetime('now')),
      CONSTRAINT "UQ_projects_team" UNIQUE ("teamId"),
      CONSTRAINT "FK_projects_team" FOREIGN KEY ("teamId") REFERENCES "teams" ("id") ON DELETE CASCADE
    )`);
    await queryRunner.query(`CREATE TABLE "submissions" (
      "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
      "teamId" integer NOT NULL,
      "title" varchar(120) NOT NULL,
      "summary" text NOT NULL,
      "repositoryUrl" varchar(500),
      "demoUrl" varchar(500),
      "submittedAt" datetime NOT NULL DEFAULT (datetime('now')),
      CONSTRAINT "UQ_submissions_team" UNIQUE ("teamId"),
      CONSTRAINT "FK_submissions_team" FOREIGN KEY ("teamId") REFERENCES "teams" ("id") ON DELETE CASCADE
    )`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "submissions"');
    await queryRunner.query('DROP TABLE "projects"');
    await queryRunner.query('DROP INDEX "IDX_team_members_team"');
    await queryRunner.query('DROP TABLE "team_members"');
    await queryRunner.query('DROP TABLE "teams"');
    await queryRunner.query('DROP TABLE "users"');
  }
}
