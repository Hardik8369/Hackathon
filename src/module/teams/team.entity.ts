import { CreateDateColumn, Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('teams')
export class Team {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 80 })
  name: string;

  @Column({ unique: true, length: 12 })
  inviteCode: string;

  @Column()
  leaderId: number;

  @CreateDateColumn()
  createdAt: Date;
}
