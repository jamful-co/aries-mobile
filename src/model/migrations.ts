import { DatabaseTableName } from '@constants/index';
import { addColumns, schemaMigrations } from '@nozbe/watermelondb/Schema/migrations';
import { DB_SCHEMA_VERSION } from 'src/model/schema';

export default schemaMigrations({
  migrations: [
    {
      toVersion: DB_SCHEMA_VERSION,
      steps: [
        addColumns({
          table: DatabaseTableName.WORKOUTS,
          columns: [{ name: 'course_id', type: 'number', isOptional: true }],
        }),
      ],
    },
    {
      toVersion: 2,
      steps: [
        addColumns({
          table: DatabaseTableName.WORKOUTS,
          columns: [
            { name: 'created_at', type: 'number' },
            { name: 'updated_at', type: 'number' },
          ],
        }),
      ],
    },
  ],
});
