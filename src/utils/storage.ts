import { AppSettings, WorkoutConfig, WorkoutStats } from '../types';

const STORAGE_WORKOUTS_KEY = 'tempo_saved_workouts_v1';
const STORAGE_RECENT_KEY = 'tempo_recent_workouts_v1';
const STORAGE_SETTINGS_KEY = 'tempo_app_settings_v1';
const STORAGE_STATS_KEY = 'tempo_workout_stats_v1';

export const DEFAULT_PRESET_WORKOUTS: WorkoutConfig[] = [
  {
    id: 'preset_full_body',
    name: 'Full Body',
    workDuration: 60,
    restDuration: 30,
    rounds: 3,
    exercises: [
      { id: 'ex_1', name: 'Squats' },
      { id: 'ex_2', name: 'Push Ups' },
      { id: 'ex_3', name: 'Lunges' },
      { id: 'ex_4', name: 'Plank' },
      { id: 'ex_5', name: 'Mountain Climbers' },
    ],
    createdAt: Date.now() - 10000,
  },
  {
    id: 'preset_quick_core',
    name: 'Quick Core',
    workDuration: 45,
    restDuration: 15,
    rounds: 4,
    exercises: [
      { id: 'ex_c1', name: 'Plank' },
      { id: 'ex_c2', name: 'Bicycle Crunches' },
      { id: 'ex_c3', name: 'Leg Raises' },
      { id: 'ex_c4', name: 'Mountain Climbers' },
      { id: 'ex_c5', name: 'Russian Twists' },
    ],
    createdAt: Date.now() - 9000,
  },
  {
    id: 'preset_tabata',
    name: 'Tabata Burn',
    workDuration: 20,
    restDuration: 10,
    rounds: 8,
    exercises: [
      { id: 'ex_t1', name: 'Burpees' },
      { id: 'ex_t2', name: 'Jumping Jacks' },
      { id: 'ex_t3', name: 'High Knees' },
      { id: 'ex_t4', name: 'Squat Jumps' },
    ],
    createdAt: Date.now() - 8000,
  },
  {
    id: 'preset_hiit_20',
    name: 'HIIT Circuit',
    workDuration: 45,
    restDuration: 15,
    rounds: 5,
    exercises: [
      { id: 'ex_h1', name: 'Jump Squats' },
      { id: 'ex_h2', name: 'Push Ups' },
      { id: 'ex_h3', name: 'High Knees' },
      { id: 'ex_h4', name: 'Plank Shoulder Taps' },
    ],
    createdAt: Date.now() - 7000,
  },
  {
    id: 'preset_morning_reset',
    name: 'Morning Reset',
    workDuration: 30,
    restDuration: 15,
    rounds: 3,
    exercises: [
      { id: 'ex_m1', name: 'Jumping Jacks' },
      { id: 'ex_m2', name: 'Glute Bridges' },
      { id: 'ex_m3', name: 'Plank' },
      { id: 'ex_m4', name: 'Downward Dog Hold' },
    ],
    createdAt: Date.now() - 6000,
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  countdownDuration: 3, // 3 seconds GET READY
  fiveSecondWarningMode: 'beep_all',
  audioGuidance: 'voice_beeps',
  beepVolume: 0.8,
  voiceVolume: 0.9,
  musicVolume: 0.5,
  selectedMusicTrack: 'lofi_flow',
  keepScreenAwake: true,
  themeMode: 'warm_light',
  defaultWorkDuration: 60,
  defaultRestDuration: 30,
  defaultRounds: 5,
};

// --- Workouts Storage ---
export const getSavedWorkouts = (): WorkoutConfig[] => {
  try {
    const raw = localStorage.getItem(STORAGE_WORKOUTS_KEY);
    if (!raw) {
      saveWorkouts(DEFAULT_PRESET_WORKOUTS);
      return DEFAULT_PRESET_WORKOUTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRESET_WORKOUTS;
  } catch {
    return DEFAULT_PRESET_WORKOUTS;
  }
};

export const saveWorkouts = (workouts: WorkoutConfig[]) => {
  try {
    localStorage.setItem(STORAGE_WORKOUTS_KEY, JSON.stringify(workouts));
  } catch (e) {
    console.warn('Failed to save workouts to localStorage:', e);
  }
};

export const saveOrUpdateWorkout = (workout: WorkoutConfig): WorkoutConfig[] => {
  const current = getSavedWorkouts();
  const existingIndex = current.findIndex(w => w.id === workout.id);
  let updated: WorkoutConfig[];
  if (existingIndex >= 0) {
    updated = [...current];
    updated[existingIndex] = { ...workout, lastUsedAt: Date.now() };
  } else {
    updated = [{ ...workout, createdAt: Date.now(), lastUsedAt: Date.now() }, ...current];
  }
  saveWorkouts(updated);
  recordRecentWorkout(workout);
  return updated;
};

export const deleteWorkout = (id: string): WorkoutConfig[] => {
  const current = getSavedWorkouts();
  const filtered = current.filter(w => w.id !== id);
  saveWorkouts(filtered);
  return filtered;
};

// --- Recent Workouts ---
export const getRecentWorkouts = (): WorkoutConfig[] => {
  try {
    const raw = localStorage.getItem(STORAGE_RECENT_KEY);
    if (!raw) return getSavedWorkouts().slice(0, 3);
    return JSON.parse(raw);
  } catch {
    return getSavedWorkouts().slice(0, 3);
  }
};

export const recordRecentWorkout = (workout: WorkoutConfig) => {
  try {
    const current = getRecentWorkouts();
    const filtered = current.filter(w => w.id !== workout.id);
    const updated = [{ ...workout, lastUsedAt: Date.now() }, ...filtered].slice(0, 5);
    localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to record recent workout:', e);
  }
};

// --- Settings Storage ---
export const getAppSettings = (): AppSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveAppSettings = (settings: AppSettings) => {
  try {
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save settings:', e);
  }
};

// --- Stats Storage ---
export const getWorkoutStats = (): WorkoutStats[] => {
  try {
    const raw = localStorage.getItem(STORAGE_STATS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const recordWorkoutCompletion = (stats: WorkoutStats) => {
  try {
    const current = getWorkoutStats();
    const updated = [stats, ...current].slice(0, 50); // keep last 50
    localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to record stats:', e);
  }
};

// Format time utility helper
export const formatMinutesSeconds = (totalSeconds: number): string => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const formatShortDuration = (seconds: number): string => {
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return remainder > 0 ? `${mins}m ${remainder}s` : `${mins} min`;
  }
  return `${seconds}s`;
};

// Total workout duration calculation
// (Work + Rest) * Exercises * Rounds - Final Rest
export const calculateTotalWorkoutSeconds = (
  workSecs: number,
  restSecs: number,
  rounds: number,
  exerciseCount: number
): number => {
  if (exerciseCount === 0 || rounds === 0) return 0;
  const totalIntervals = rounds * exerciseCount;
  const totalWork = totalIntervals * workSecs;
  // Rest periods occur after every work interval EXCEPT the very last work interval of the last round!
  const totalRest = Math.max(0, totalIntervals - 1) * restSecs;
  return totalWork + totalRest;
};
