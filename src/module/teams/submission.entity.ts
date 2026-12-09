import { CreateDateColumn, Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('submissions')
export class Submission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  teamId: number;

  @Column({ length: 120 })
  title: string;

  @Column({ type: 'text' })
  summary: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  repositoryUrl: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  demoUrl: string | null;

  @CreateDateColumn()
  submittedAt: Date;
}
