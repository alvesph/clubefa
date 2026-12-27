import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database.module.js';
import { IdentityRepository } from './identity.repository.js';

@Module({ imports: [DatabaseModule], providers: [IdentityRepository], exports: [IdentityRepository] })
export class IdentityModule {}
