import React from 'react';
import { Play, Plus, Clock, Dumbbell, ChevronRight, Zap, History } from 'lucide-react';
import { WorkoutConfig } from '../types';
import { formatMinutesSeconds, formatShortDuration, calculateTotalWorkoutSeconds } from '../utils/storage';

interface HomeScreenProps {
  onStartWorkout: (workout: WorkoutConfig) => void;
  onCreateCustom: () => void;
  recentWorkouts: WorkoutConfig[];
  allWorkouts: WorkoutConfig[];
  onOpenWorkoutsList: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onStartWorkout,
  onCreateCustom,
  recentWorkouts,
  allWorkouts,
  onOpenWorkoutsList,
}) => {
  // Default Quick Start workout: 1:00 Work, 0:30 Rest, 5 Rounds, 5 exercises
  const defaultQuickStart: WorkoutConfig = {
    id: 'quick_start_default',
    name: 'Quick Interval Workout',
    workDuration: 60,
    restDuration: 30,
    rounds: 5,
    exercises: [
      { id: 'qs_1', name: 'Squats' },
      { id: 'qs_2', name: 'Push Ups' },
      { id: 'qs_3', name: 'Lunges' },
      { id: 'qs_4', name: 'Plank' },
      { id: 'qs_5', name: 'Jumping Jacks' },
    ],
  };

  const quickStartDuration = calculateTotalWorkoutSeconds(
    defaultQuickStart.workDuration,
    defaultQuickStart.restDuration,
    defaultQuickStart.rounds,
    defaultQuickStart.exercises.length
  );

  return (
    <div className="space-y-6 pb-24">
      {/* Hero Greeting */}
      <div className="pt-2 text-center space-y-1">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1A1A1A] dark:text-white">
          Ready when you are.
        </h1>
        <p className="text-sm text-[#5A5A40] dark:text-[#A0A090] font-medium max-w-xs mx-auto">
          Your workout. Your timing. No distraction.
        </p>
      </div>

      {/* Main Action CTAs */}
      <div className="space-y-3 pt-1">
        <button
          onClick={() => onStartWorkout(defaultQuickStart)}
          className="w-full bg-[#1A1A1A] hover:bg-black dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#1A1A1A] py-4 px-6 rounded-2xl font-bold text-base flex items-center justify-center gap-3 shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>START WORKOUT</span>
        </button>

        <button
          onClick={onCreateCustom}
          className="w-full bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-white border border-[#E5E5DF] dark:border-[#2D2D2D] py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#E8E8E0] dark:hover:bg-[#2D2D2D] transition-colors cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>CREATE CUSTOM WORKOUT</span>
        </button>
      </div>

      {/* Quick Start Card */}
      <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-5 shadow-sm relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#E8E8E0] dark:bg-[#2B2B20] rounded-lg text-[#5A5A40]">
              <Zap className="w-4 h-4 fill-current" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
              Quick Start
            </span>
          </div>
          <span className="text-xs font-semibold text-[#5A5A40] dark:text-[#A0A090] bg-[#E8E8E0] dark:bg-[#2B2B20] px-3 py-1 rounded-full font-mono">
            ~{Math.round(quickStartDuration / 60)} min total
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-2 my-1 text-center bg-[#F5F5F0] dark:bg-[#121212] rounded-xl p-3 border border-[#E5E5DF] dark:border-[#2D2D2D]">
          <div>
            <span className="block text-xl font-bold font-mono text-[#1A1A1A] dark:text-white">
              1:00
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A5A40]">Work</span>
          </div>
          <div className="border-x border-[#E5E5DF] dark:border-[#2D2D2D]">
            <span className="block text-xl font-bold font-mono text-[#1A1A1A] dark:text-white">
              0:30
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A5A40]">Rest</span>
          </div>
          <div>
            <span className="block text-xl font-bold font-mono text-[#1A1A1A] dark:text-white">
              5
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A5A40]">Rounds</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="text-xs text-[#5A5A40] dark:text-[#A0A090] font-medium">
            5 exercises • Squats, Push Ups, Lunges...
          </div>
          <button
            onClick={() => onStartWorkout(defaultQuickStart)}
            className="bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 hover:opacity-90 active:scale-95 transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>START</span>
          </button>
        </div>
      </div>

      {/* Recent / Saved Workouts Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#5A5A40]" />
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
              Recent Workouts
            </h2>
          </div>
          {allWorkouts.length > 3 && (
            <button
              onClick={onOpenWorkoutsList}
              className="text-xs font-bold text-[#5A5A40] dark:text-[#C5C5B0] hover:underline flex items-center gap-0.5"
            >
              <span>View all ({allWorkouts.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {recentWorkouts.length === 0 ? (
          <div className="bg-white dark:bg-[#1E1E1E] border border-dashed border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-6 text-center space-y-2">
            <p className="text-sm font-medium text-[#5A5A40] dark:text-[#A0A090]">
              No saved workouts yet.
            </p>
            <button
              onClick={onCreateCustom}
              className="text-xs font-bold text-[#1A1A1A] dark:text-white bg-[#E8E8E0] dark:bg-[#2B2B20] px-3 py-1.5 rounded-lg hover:opacity-80 transition-opacity"
            >
              Create your first workout
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentWorkouts.map((w) => {
              const totalSecs = calculateTotalWorkoutSeconds(
                w.workDuration,
                w.restDuration,
                w.rounds,
                w.exercises.length
              );
              return (
                <div
                  key={w.id}
                  onClick={() => onStartWorkout(w)}
                  className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-4 hover:border-[#5A5A40] dark:hover:border-[#5A5A40] transition-all cursor-pointer group flex items-center justify-between shadow-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-[#1A1A1A] dark:text-white group-hover:text-[#5A5A40] transition-colors">
                        {w.name}
                      </h3>
                      <span className="text-[10px] font-mono font-bold text-[#5A5A40] bg-[#E8E8E0] dark:bg-[#2B2B20] px-2 py-0.5 rounded-md">
                        {formatShortDuration(totalSecs)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#5A5A40] dark:text-[#A0A090] font-mono">
                      <span>{formatShortDuration(w.workDuration)} work</span>
                      <span>•</span>
                      <span>{formatShortDuration(w.restDuration)} rest</span>
                      <span>•</span>
                      <span>{w.exercises.length} ex</span>
                      <span>•</span>
                      <span>{w.rounds} rnds</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartWorkout(w);
                    }}
                    className="w-10 h-10 rounded-full bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A] flex items-center justify-center group-hover:scale-105 transition-all shadow-xs"
                    title="Start Workout"
                  >
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
