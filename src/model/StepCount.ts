import { DatabaseTableName } from '@constants/index';
import type { Relation } from '@nozbe/watermelondb';
import { Model } from '@nozbe/watermelondb';
import { field, relation } from '@nozbe/watermelondb/decorators';
import type { Associations } from '@nozbe/watermelondb/Model';
import type WorkoutModel from 'src/model/Workout';

export default class StepCountModel extends Model {
  static table = DatabaseTableName.STEP_COUNTS;
  static associations: Associations = {
    [DatabaseTableName.WORKOUTS]: { type: 'belongs_to', key: 'workout_id' },
  };

  @field('start_date') startDate!: number;

  @field('end_date') endDate!: number;

  @field('number_of_steps') numberOfSteps!: number;

  @relation(DatabaseTableName.WORKOUTS, 'workout_id') workout!: Relation<WorkoutModel>;
}
