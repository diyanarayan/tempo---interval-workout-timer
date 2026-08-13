import React, { useState } from 'react';
import { Play, Edit3, Copy, Trash2, Plus, Search, Dumbbell, Clock } from 'lucide-react';
import { WorkoutConfig } from '../types';
import { calculateTotalWorkoutSeconds, formatShortDuration } from '../utils/storage';

interface WorkoutsListScreenProps {
  workouts: WorkoutConfig[];
  onStartWorkout: (workout: WorkoutConfig) => void;
  onEditWorkout: (workout: WorkoutConfig) => void;
  onDuplicateWorkout: (workout: WorkoutConfig) => void;
  onDeleteWorkout: (id: string) => void;
  onCreateNew: () => void;
}

export const WorkoutsListScreen: React.FC<WorkoutsListScreenProps> = ({
  workouts,
  onStartWorkout,
  onEditWorkout,
  onDuplicateWorkout,
  onDeleteWorkout,
  onCreateNew,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = workouts.filter((w) =>
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-5 pb-24 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E5E5DF] dark:border-[#2D2D2D] pb-3">
        <div>
          <h1 className="text-2xl font-black text-[#1A1A1A] dark:text-white tracking-tight">
            Saved Workouts
          </h1>
          <p className="text-xs text-[#5A5A40] dark:text-[#A0A090] font-medium">
            {workouts.length} total routine{workouts.length !== 1 ? 's' : ''}
          </p>
        </div>

        <button
          onClick={onCreateNew}
          className="bg-[#1A1A1A] hover:bg-black dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#1A1A1A] px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>NEW</span>
        </button>
      </div>

      {/* Search Input */}
      {workouts.length > 0 && (
        <div className="relative">
          <Search className="w-4 h-4 text-[#5A5A40] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved workouts..."
            className="w-full bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl pl-10 pr-4 py-2.5 text-xs font-bold text-[#1A1A1A] dark:text-white focus:outline-none focus:border-[#5A5A40] shadow-xs"
          />
        </div>
      )}

      {/* Workout Cards List */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1E1E] border border-dashed border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] flex items-center justify-center mx-auto">
            <Dumbbell className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1A1A1A] dark:text-white">
              {searchQuery ? 'No matching workouts found' : 'No saved workouts yet'}
            </h3>
            <p className="text-xs text-[#5A5A40] dark:text-[#A0A090] font-medium mt-1">
              Create a custom routine with your favorite exercise sequences.
            </p>
          </div>
          <button
            onClick={onCreateNew}
            className="bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Create Workout
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((w) => {
            const totalSecs = calculateTotalWorkoutSeconds(
              w.workDuration,
              w.restDuration,
              w.rounds,
              w.exercises.length
            );

            return (
              <div
                key={w.id}
                className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-4 shadow-xs hover:border-[#5A5A40] transition-all space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-black text-base text-[#1A1A1A] dark:text-white">
                      {w.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-xs text-[#5A5A40] dark:text-[#A0A090] font-mono">
                      <span>{formatShortDuration(w.workDuration)} work</span>
                      <span>•</span>
                      <span>{formatShortDuration(w.restDuration)} rest</span>
                      <span>•</span>
                      <span>{w.rounds} rounds</span>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold text-[#5A5A40] dark:text-[#C5C5B0] bg-[#E8E8E0] dark:bg-[#2B2B20] px-2.5 py-1 rounded-full">
                    ~{Math.round(totalSecs / 60)} min
                  </span>
                </div>

                {/* Exercises Preview Tags */}
                <div className="flex flex-wrap gap-1">
                  {w.exercises.map((ex, idx) => (
                    <span
                      key={ex.id || idx}
                      className="bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#1A1A1A] dark:text-white text-[11px] font-bold px-2 py-0.5 rounded-md"
                    >
                      {idx + 1}. {ex.name}
                    </span>
                  ))}
                </div>

                {/* Card Actions Bar */}
                <div className="flex items-center justify-between pt-2 border-t border-[#E5E5DF] dark:border-[#2D2D2D]">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditWorkout(w)}
                      className="p-2 rounded-xl text-[#5A5A40] hover:bg-[#E8E8E0] transition-colors cursor-pointer"
                      title="Edit Workout"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDuplicateWorkout(w)}
                      className="p-2 rounded-xl text-[#5A5A40] hover:bg-[#E8E8E0] transition-colors cursor-pointer"
                      title="Duplicate Workout"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteWorkout(w.id)}
                      className="p-2 rounded-xl text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete Workout"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => onStartWorkout(w)}
                    className="bg-[#1A1A1A] hover:bg-black dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#1A1A1A] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>START</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
