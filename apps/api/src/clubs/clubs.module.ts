import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database.module.js';
import { ClubsRepository } from './clubs.repository.js';

@Module({ imports: [DatabaseModule], providers: [ClubsRepository] })
export class ClubsModule {}
