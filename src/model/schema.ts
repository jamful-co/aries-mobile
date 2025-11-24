import { DatabaseTableName } from '@constants/index';
import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const DB_SCHEMA_VERSION = 6;

export default appSchema({
  version: DB_SCHEMA_VERSION,
  tables: [
    tableSchema({
      name: DatabaseTableName.WORKOUTS,
      columns: [
        { name: 'status', type: 'string' },
        { name: 'type', type: 'string' },
        { name: 'goal', type: 'string', isOptional: true },
        { name: 'weight', type: 'number' },
        { name: 'start_date', type: 'string' },
        { name: 'end_date', type: 'string' },
        { name: 'elapsed_time', type: 'number' },
        { name: 'distance', type: 'number' },
        { name: 'step_count', type: 'number' },
        { name: 'calorie', type: 'number' },
        { name: 'mets', type: 'number' },
        { name: 'current_speed', type: 'number' },
        { name: 'max_speed', type: 'number' },
        { name: 'current_pace', type: 'number' },
        { name: 'max_pace', type: 'number' },
        { name: 'current_cadence', type: 'number' },
        { name: 'max_cadence', type: 'number' },
        { name: 'current_elevation', type: 'number' },
        { name: 'elevation_gain', type: 'number' },
        { name: 'elevation_loss', type: 'number' },
        { name: 'max_elevation', type: 'number' },
        { name: 'min_elevation', type: 'number' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
        { name: 'course_id', type: 'number', isOptional: true },
        { name: 'voice_guide_enabled', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: DatabaseTableName.LOCATIONS,
      columns: [
        { name: 'alt', type: 'number' },
        { name: 'alt_acc', type: 'number' },
        { name: 'lat', type: 'number' },
        { name: 'lng', type: 'number' },
        { name: 'acc', type: 'number' },
        { name: 'heading', type: 'number' },
        { name: 'speed', type: 'number' },
        { name: 'timestamp', type: 'number' },
        { name: 'workout_id', type: 'string', isIndexed: true },
      ],
    }),
    tableSchema({
      name: DatabaseTableName.PACES,
      columns: [
        { name: 'start_date', type: 'string' },
        { name: 'end_date', type: 'string' },
        { name: 'distance', type: 'number' },
        { name: 'elevation_gain', type: 'number' },
        { name: 'elevation_loss', type: 'number' },
        { name: 'workout_id', type: 'string', isIndexed: true },
      ],
    }),
    tableSchema({
      name: DatabaseTableName.STEP_COUNTS,
      columns: [
        { name: 'start_date', type: 'number' },
        { name: 'end_date', type: 'number' },
        { name: 'number_of_steps', type: 'number' },
        { name: 'workout_id', type: 'string', isIndexed: true },
      ],
    }),
  ],
});
