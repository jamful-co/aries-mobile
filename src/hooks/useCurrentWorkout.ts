import { DatabaseTableName } from '@constants/index';
import { Q } from '@nozbe/watermelondb';
import { useDatabase } from '@nozbe/watermelondb/react';
import StorageService, { StorageKey } from '@services/StorageService';
import { useEffect, useState } from 'react';
import type { Subscription } from 'rxjs';
import type WorkoutModel from 'src/model/Workout';

const useCurrentWorkout = () => {
  const database = useDatabase();
  const [workoutId, setWorkoutId] = useState(() => {
    return StorageService.getValue<{ id: string }>(StorageKey.Workout)?.id;
  });
  const [workout, setWorkout] = useState<WorkoutModel | undefined>();

  useEffect(() => {
    const listener = StorageService.getInstance().addOnValueChangedListener((key: string) => {
      if (key !== StorageKey.Workout) {
        return;
      }

      setWorkoutId(StorageService.getValue<{ id: string }>(key)?.id);
    });

    return () => listener.remove();
  }, []);

  useEffect(() => {
    let subscription: Subscription | undefined;

    try {
      if (!workoutId) {
        throw new Error('No workout id');
      }

      subscription = database
        .get<WorkoutModel>(DatabaseTableName.WORKOUTS)
        .query(Q.where('id', workoutId), Q.take(1))
        .observe()
        .subscribe(workouts => {
          setWorkout(workouts[0]);
        });

      return () => subscription?.unsubscribe();
    } catch {
      setWorkout(undefined);
    }
  }, [database, workoutId]);

  return workout;
};

export default useCurrentWorkout;
