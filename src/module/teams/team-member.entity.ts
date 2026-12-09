import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('team_members')
@Unique(['userId'])
@Index(['teamId'])
export class TeamMember {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  teamId: number;

  @Column()
  userId: number;

  @CreateDateColumn()
  joinedAt: Date;
}
