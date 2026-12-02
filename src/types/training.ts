export type ExerciseTemplate = {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight: number;
  notes?: string;
};

export type RoutineDay = {
  id: string;
  name: string;
  exercises: ExerciseTemplate[];
};

export type Routine = {
  id: string;
  name: string;
  days: RoutineDay[];
  createdAt: number;
};

// Se usarán en la Parte 2 (sesiones de entrenamiento)
export type WorkoutSet = {
  reps: number;
  weight: number;
  done: boolean;
};

export type WorkoutExercise = {
  id: string;
  name: string;
  notes?: string;
  sets: WorkoutSet[];
};

export type Workout = {
  id: string;
  date: string; // YYYY-MM-DD
  routineId: string;
  routineName: string;
  dayName: string;
  exercises: WorkoutExercise[];
  startedAt: number;
  finished: boolean;
  finishedAt?: number;
};