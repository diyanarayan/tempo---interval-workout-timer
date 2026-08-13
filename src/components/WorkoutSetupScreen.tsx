import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Play,
  Save,
  Clock,
  RotateCcw,
  Sparkles,
  Dumbbell,
  Check,
  AlertCircle,
  GripVertical
} from 'lucide-react';
import { Exercise, WorkoutConfig } from '../types';
import { calculateTotalWorkoutSeconds, formatMinutesSeconds, formatShortDuration } from '../utils/storage';

interface WorkoutSetupScreenProps {
  initialConfig?: WorkoutConfig;
  onStartWorkout: (config: WorkoutConfig) => void;
  onSaveWorkout: (config: WorkoutConfig) => void;
  onCancel?: () => void;
}

const PRESET_WORK_DURATIONS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 300];
const PRESET_REST_DURATIONS = [0, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180];
const PRESET_ROUNDS = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20];

const EXERCISE_SUGGESTIONS = [
  'Squats',
  'Push Ups',
  'Lunges',
  'Plank',
  'Mountain Climbers',
  'Burpees',
  'Sit Ups',
  'Jumping Jacks',
  'High Knees',
  'Glute Bridges',
  'Tricep Dips',
  'Wall Sit',
  'Russian Twists',
  'Leg Raises',
];

export const WorkoutSetupScreen: React.FC<WorkoutSetupScreenProps> = ({
  initialConfig,
  onStartWorkout,
  onSaveWorkout,
  onCancel,
}) => {
  const [workoutName, setWorkoutName] = useState(initialConfig?.name || 'My Custom Workout');
  const [workDuration, setWorkDuration] = useState(initialConfig?.workDuration ?? 60);
  const [restDuration, setRestDuration] = useState(initialConfig?.restDuration ?? 30);
  const [rounds, setRounds] = useState(initialConfig?.rounds ?? 5);
  const [exercises, setExercises] = useState<Exercise[]>(
    initialConfig?.exercises?.length
      ? initialConfig.exercises
      : [
          { id: '1', name: 'Squats' },
          { id: '2', name: 'Push Ups' },
          { id: '3', name: 'Lunges' },
          { id: '4', name: 'Plank' },
        ]
  );

  const [newExerciseInput, setNewExerciseInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // Helper to construct current WorkoutConfig
  const buildCurrentConfig = (): WorkoutConfig => ({
    id: initialConfig?.id || `workout_${Date.now()}`,
    name: workoutName.trim() || 'Custom Workout',
    workDuration,
    restDuration,
    rounds,
    exercises,
    createdAt: initialConfig?.createdAt || Date.now(),
  });

  const totalSeconds = calculateTotalWorkoutSeconds(workDuration, restDuration, rounds, exercises.length);

  const handleAddExercise = (nameToAdd?: string) => {
    const finalName = (nameToAdd || newExerciseInput).trim();
    if (!finalName) return;
    const newEx: Exercise = {
      id: `ex_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: finalName,
    };
    setExercises((prev) => [...prev, newEx]);
    if (!nameToAdd) setNewExerciseInput('');
    setErrorMessage(null);
  };

  const handleRemoveExercise = (id: string) => {
    setExercises((prev) => prev.filter((e) => e.id !== id));
  };

  const handleMoveExercise = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === exercises.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...exercises];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setExercises(updated);
  };

  const validateAndStart = () => {
    if (exercises.length === 0) {
      setErrorMessage('Add at least one exercise to start your workout.');
      return;
    }
    if (workDuration <= 0) {
      setErrorMessage('Work time must be greater than 0.');
      return;
    }
    setErrorMessage(null);
    onStartWorkout(buildCurrentConfig());
  };

  const handleSaveClick = () => {
    if (exercises.length === 0) {
      setErrorMessage('Add at least one exercise before saving.');
      return;
    }
    const config = buildCurrentConfig();
    onSaveWorkout(config);
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 2000);
  };

  return (
    <div className="space-y-6 pb-28 max-w-md mx-auto">
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-[#E5E5DF] dark:border-[#2D2D2D] pb-3">
        <div>
          <h1 className="text-2xl font-black text-[#1A1A1A] dark:text-white tracking-tight">
            Workout Setup
          </h1>
          <p className="text-xs text-[#5A5A40] dark:text-[#A0A090] font-medium">
            Customize intervals, rounds, and exercises
          </p>
        </div>
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-xs font-bold text-[#5A5A40] dark:text-[#A0A090] hover:underline cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Workout Name Field */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
          Workout Name
        </label>
        <input
          type="text"
          value={workoutName}
          onChange={(e) => setWorkoutName(e.target.value)}
          placeholder="e.g. Morning Reset, Full Body, HIIT 20"
          className="w-full bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl px-4 py-3 text-sm font-bold text-[#1A1A1A] dark:text-white focus:outline-none focus:border-[#5A5A40] transition-colors shadow-xs"
        />
      </div>

      {/* WORK TIME SECTION */}
      <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
              WORK TIME
            </span>
            <div className="text-3xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {formatMinutesSeconds(workDuration)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setWorkDuration((prev) => Math.max(5, prev - 5))}
              className="w-10 h-10 rounded-xl bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#1A1A1A] dark:text-white font-bold text-lg hover:opacity-80 active:scale-95 transition-all cursor-pointer"
            >
              -
            </button>
            <button
              onClick={() => setWorkDuration((prev) => prev + 5)}
              className="w-10 h-10 rounded-xl bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#1A1A1A] dark:text-white font-bold text-lg hover:opacity-80 active:scale-95 transition-all cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        {/* Quick Chips */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {PRESET_WORK_DURATIONS.map((dur) => (
            <button
              key={dur}
              onClick={() => setWorkDuration(dur)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                workDuration === dur
                  ? 'bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] shadow-xs'
                  : 'bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] dark:text-[#A0A090] hover:bg-[#D8D8CF]'
              }`}
            >
              {formatShortDuration(dur)}
            </button>
          ))}
        </div>
      </div>

      {/* REST TIME SECTION */}
      <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
              REST TIME
            </span>
            <div className="text-3xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {formatMinutesSeconds(restDuration)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setRestDuration((prev) => Math.max(0, prev - 5))}
              className="w-10 h-10 rounded-xl bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#1A1A1A] dark:text-white font-bold text-lg hover:opacity-80 active:scale-95 transition-all cursor-pointer"
            >
              -
            </button>
            <button
              onClick={() => setRestDuration((prev) => prev + 5)}
              className="w-10 h-10 rounded-xl bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#1A1A1A] dark:text-white font-bold text-lg hover:opacity-80 active:scale-95 transition-all cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        {/* Quick Chips */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {PRESET_REST_DURATIONS.map((dur) => (
            <button
              key={dur}
              onClick={() => setRestDuration(dur)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                restDuration === dur
                  ? 'bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] shadow-xs'
                  : 'bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] dark:text-[#A0A090] hover:bg-[#D8D8CF]'
              }`}
            >
              {dur === 0 ? 'No rest' : formatShortDuration(dur)}
            </button>
          ))}
        </div>
      </div>

      {/* ROUNDS SECTION */}
      <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
              ROUNDS
            </span>
            <div className="text-3xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {rounds} <span className="text-xs font-bold text-[#5A5A40]">ROUNDS</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setRounds((prev) => Math.max(1, prev - 1))}
              className="w-10 h-10 rounded-xl bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#1A1A1A] dark:text-white font-bold text-lg hover:opacity-80 active:scale-95 transition-all cursor-pointer"
            >
              -
            </button>
            <button
              onClick={() => setRounds((prev) => prev + 1)}
              className="w-10 h-10 rounded-xl bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#1A1A1A] dark:text-white font-bold text-lg hover:opacity-80 active:scale-95 transition-all cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        {/* Quick Chips */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {PRESET_ROUNDS.map((r) => (
            <button
              key={r}
              onClick={() => setRounds(r)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                rounds === r
                  ? 'bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] shadow-xs'
                  : 'bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] dark:text-[#A0A090] hover:bg-[#D8D8CF]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* EXERCISES SECTION */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
            EXERCISES ({exercises.length})
          </label>
          <span className="text-xs text-[#5A5A40] font-medium">Reorder or add custom</span>
        </div>

        {/* Add Exercise Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newExerciseInput}
            onChange={(e) => setNewExerciseInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddExercise()}
            placeholder="Enter exercise name..."
            className="flex-1 bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl px-4 py-3 text-sm font-bold text-[#1A1A1A] dark:text-white focus:outline-none focus:border-[#5A5A40] shadow-xs"
          />
          <button
            onClick={() => handleAddExercise()}
            className="bg-[#1A1A1A] hover:bg-black dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#1A1A1A] px-4 rounded-2xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>ADD</span>
          </button>
        </div>

        {/* Suggestion Chips */}
        <div className="flex flex-wrap gap-1.5 py-1">
          {EXERCISE_SUGGESTIONS.slice(0, 8).map((sugg) => (
            <button
              key={sugg}
              onClick={() => handleAddExercise(sugg)}
              className="px-2.5 py-1 rounded-full bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] text-[11px] font-bold text-[#5A5A40] hover:border-[#5A5A40] hover:text-[#1A1A1A] transition-colors cursor-pointer"
            >
              + {sugg}
            </button>
          ))}
        </div>

        {/* Exercise Sequence List */}
        {exercises.length === 0 ? (
          <div className="bg-white dark:bg-[#1E1E1E] border border-dashed border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-6 text-center text-xs font-medium text-[#5A5A40]">
            No exercises added yet. Type an exercise name above or tap a suggestion chip.
          </div>
        ) : (
          <div className="space-y-2">
            {exercises.map((ex, idx) => (
              <div
                key={ex.id}
                className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-3 flex items-center justify-between shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] text-xs font-bold font-mono flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-sm text-[#1A1A1A] dark:text-white">
                    {ex.name}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleMoveExercise(idx, 'up')}
                    disabled={idx === 0}
                    className="p-1.5 rounded-lg text-[#5A5A40] hover:bg-[#E8E8E0] disabled:opacity-30 transition-colors cursor-pointer"
                    title="Move up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMoveExercise(idx, 'down')}
                    disabled={idx === exercises.length - 1}
                    className="p-1.5 rounded-lg text-[#5A5A40] hover:bg-[#E8E8E0] disabled:opacity-30 transition-colors cursor-pointer"
                    title="Move down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRemoveExercise(ex.id)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors ml-1 cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Error Message Display */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-2xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* YOUR WORKOUT SUMMARY CARD */}
      <div className="bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] rounded-2xl p-5 space-y-4 shadow-md">
        <div className="flex items-center justify-between border-b border-neutral-700 dark:border-neutral-300 pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5C5B0] dark:text-[#5A5A40]">
              YOUR WORKOUT SUMMARY
            </span>
            <h3 className="text-xl font-black font-mono tracking-tight">
              {formatMinutesSeconds(totalSeconds)} <span className="text-xs font-medium">EST. DURATION</span>
            </h3>
          </div>
          <div className="text-right font-mono text-xs font-bold opacity-90">
            <div>{rounds} ROUNDS</div>
            <div>{exercises.length} EXERCISES</div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-mono font-bold opacity-90">
          <span>{formatShortDuration(workDuration)} WORK</span>
          <span>•</span>
          <span>{formatShortDuration(restDuration)} REST</span>
          <span>•</span>
          <span>{rounds * exercises.length} TOTAL INTERVALS</span>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleSaveClick}
            className="w-full bg-[#2D2D2D] text-white dark:bg-[#E8E8E0] dark:text-[#1A1A1A] py-3.5 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          >
            {saveSuccessMsg ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>SAVED!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>SAVE WORKOUT</span>
              </>
            )}
          </button>

          <button
            onClick={validateAndStart}
            className="w-full bg-white text-[#1A1A1A] dark:bg-[#1A1A1A] dark:text-white py-3.5 px-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-sm"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>START WORKOUT</span>
          </button>
        </div>
      </div>
    </div>
  );
};
