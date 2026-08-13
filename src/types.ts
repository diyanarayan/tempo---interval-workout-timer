export interface Exercise {
  id: string;
  name: string;
}

export interface WorkoutConfig {
  id: string;
  name: string;
  workDuration: number; // seconds
  restDuration: number; // seconds
  rounds: number;
  exercises: Exercise[];
  isCustomSequence?: boolean;
  createdAt?: number;
  lastUsedAt?: number;
}

export type WarningMode = 'beep_all' | 'beep_321' | 'beep_at_5' | 'voice' | 'off';
export type AudioGuidanceMode = 'off' | 'beeps' | 'voice_beeps';
export type ThemeMode = 'warm_light' | 'sand' | 'dark';

export interface AppSettings {
  countdownDuration: number; // pre-workout countdown in seconds (e.g. 3, 5, 10, 0)
  fiveSecondWarningMode: WarningMode;
  audioGuidance: AudioGuidanceMode;
  beepVolume: number; // 0 to 1
  voiceVolume: number; // 0 to 1
  musicVolume: number; // 0 to 1
  selectedMusicTrack: string;
  keepScreenAwake: boolean;
  themeMode: ThemeMode;
  defaultWorkDuration: number;
  defaultRestDuration: number;
  defaultRounds: number;
}

export type ActivePhase = 'prep' | 'work' | 'rest' | 'paused' | 'complete';

export interface IntervalItem {
  type: 'work' | 'rest';
  roundNumber: number;
  exerciseIndex: number;
  exerciseName: string;
  duration: number;
  intervalIndex: number; // 1-based index in the sequence
  totalIntervals: number;
  nextExerciseName?: string;
}

export interface WorkoutStats {
  workoutName: string;
  totalDurationSeconds: number;
  completedRounds: number;
  completedIntervals: number;
  completedExercises: number;
  completedAt: number;
}
