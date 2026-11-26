import Dexie, { type EntityTable } from 'dexie';
import type { Entry, Favorite, HiddenRecent, Insight, Profile, WeightLog, WorkoutDay } from './types';
import { seedFromProfile, seedWorkouts } from './seed';

export class YomiqDb extends Dexie {
  profile!: EntityTable<Profile, 'id'>;
  entries!: EntityTable<Entry, 'id'>;
  favorites!: EntityTable<Favorite, 'id'>;
  insights!: EntityTable<Insight, 'id'>;
  hiddenRecents!: EntityTable<HiddenRecent, 'key'>;
  weights!: EntityTable<WeightLog, 'date'>;
  workoutDays!: EntityTable<WorkoutDay, 'id'>;

  constructor() {
    super('yomiq');
    this.version(1).stores({
      profile: 'id',
      entries: 'id, date, [date+meal], createdAt',
      favorites: 'id, name, lastUsedAt, usageCount',
    });

    this.version(2)
      .stores({
        entries: 'id, date, [date+meal], createdAt, eatenAt',
        insights: 'id, createdAt',
      })
      .upgrade((tx) =>
        tx
          .table<Entry>('entries')
          .toCollection()
          .modify((entry) => {
            entry.eatenAt ??= entry.createdAt;
          }),
      );

    this.version(3).stores({ hiddenRecents: 'key' });
    this.version(4).stores({ entries: 'id, date, [date+meal], createdAt, eatenAt, [date+eatenAt]' });

    this.version(5)
      .stores({ weights: 'date', workoutDays: 'id, order' })
      .upgrade(async (tx) => {
        await seedWorkouts(tx.table<WorkoutDay>('workoutDays'));
        await seedFromProfile(tx.table<Profile>('profile'), tx.table<WeightLog>('weights'));
      });

    // Upgrades never run on a brand-new database, so a fresh install seeds here.
    this.on('populate', (tx) => seedWorkouts(tx.table<WorkoutDay>('workoutDays')));
  }
}

export const db = new YomiqDb();
