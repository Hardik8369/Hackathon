# Hackathon Student API

NestJS API for one hackathon event. It supports student accounts, profiles, teams, project details, and one final submission per team.

## Run locally

1. Use Node.js 24.15 or newer to meet the NestJS 12 toolchain engine requirements.
2. Copy `.env.example` to `.env` and set `JWT_SECRET` to a random secret with at least 32 bytes.
3. Run `npm install` and `npm run start:dev`.

The SQLite database is stored in `data/hackathon.sqlite` by default. Set `DATABASE_PATH` to change the path. The initial schema migration runs at startup. Production uses migrations and does not synchronize the schema automatically.

All API routes are under `/api/v1`. `GET /api/v1/health` is public. Authentication uses a bearer token returned by registration or login; access tokens expire after 15 minutes and clients sign in again to get a new one.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Create student account and return access token |
| POST | `/api/v1/auth/login` | Sign in and return access token |
| GET, PATCH | `/api/v1/users/me` | Read or update student profile |
| POST | `/api/v1/teams` | Create a team and invite code |
| POST | `/api/v1/teams/join` | Join with `{ "inviteCode": "..." }` |
| GET | `/api/v1/teams/mine` | Get the current team |
| GET | `/api/v1/teams/:teamId` | Get team, project, and submission details |
| DELETE | `/api/v1/teams/leave` | Leave current team; leadership transfers to the next member |
| PATCH | `/api/v1/teams/:teamId/project` | Create or update project details (team leader only) |
| POST | `/api/v1/teams/:teamId/submission` | Submit the team's final project (team leader only, one time) |

Students may join one team, with up to six members per team. Submitting locks the project details. The initial version assumes a single event deployment and has no organizer dashboard, judging, email verification, password reset, or refresh tokens.
