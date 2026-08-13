import React from 'react';
import { Award, RotateCcw, Home, CheckCircle2, Flame, Clock, Layers, Dumbbell } from 'lucide-react';
import { WorkoutConfig } from '../types';
import { formatMinutesSeconds } from '../utils/storage';

interface WorkoutCompleteScreenProps {
  workout: WorkoutConfig;
  completedRounds: number;
  completedIntervals: number;
  totalDurationSeconds: number;
  onRepeat: () => void;
  onBackHome: () => void;
}

export const WorkoutCompleteScreen: React.FC<WorkoutCompleteScreenProps> = ({
  workout,
  completedRounds,
  completedIntervals,
  totalDurationSeconds,
  onRepeat,
  onBackHome,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#F5F5F0] dark:bg-[#121212] flex flex-col justify-between p-6 max-w-md mx-auto text-center select-none animate-fadeIn overflow-y-auto">
      {/* Top Banner */}
      <div className="pt-8 space-y-3">
        <div className="w-16 h-16 rounded-full bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] text-[#5A5A40] flex items-center justify-center mx-auto shadow-xs">
          <Award className="w-8 h-8" />
        </div>

        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0] font-mono">
            WORKOUT COMPLETE
          </span>
          <h1 className="text-3xl font-black text-[#1A1A1A] dark:text-white tracking-tight mt-1">
            Nice work.
          </h1>
          <p className="text-xs text-[#5A5A40] dark:text-[#A0A090] mt-1 font-medium">
            You finished {workout.name}
          </p>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="my-auto space-y-3 py-4">
        <div className="grid grid-cols-2 gap-3">
          {/* Total Time */}
          <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-4 text-center shadow-xs">
            <Clock className="w-4 h-4 text-[#5A5A40] mx-auto mb-1" />
            <span className="block text-2xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {formatMinutesSeconds(totalDurationSeconds)}
            </span>
            <span className="text-[11px] font-bold text-[#5A5A40] uppercase tracking-wider">
              Total Time
            </span>
          </div>

          {/* Rounds */}
          <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-4 text-center shadow-xs">
            <Layers className="w-4 h-4 text-[#5A5A40] mx-auto mb-1" />
            <span className="block text-2xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {completedRounds}
            </span>
            <span className="text-[11px] font-bold text-[#5A5A40] uppercase tracking-wider">
              Rounds
            </span>
          </div>

          {/* Total Intervals */}
          <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-4 text-center shadow-xs">
            <Flame className="w-4 h-4 text-[#5A5A40] mx-auto mb-1" />
            <span className="block text-2xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {completedIntervals}
            </span>
            <span className="text-[11px] font-bold text-[#5A5A40] uppercase tracking-wider">
              Intervals
            </span>
          </div>

          {/* Exercises */}
          <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-4 text-center shadow-xs">
            <Dumbbell className="w-4 h-4 text-[#5A5A40] mx-auto mb-1" />
            <span className="block text-2xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {workout.exercises.length}
            </span>
            <span className="text-[11px] font-bold text-[#5A5A40] uppercase tracking-wider">
              Exercises
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pb-8 space-y-2.5">
        <button
          onClick={onBackHome}
          className="w-full bg-[#1A1A1A] hover:bg-black dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#1A1A1A] py-4 px-6 rounded-2xl font-bold text-sm shadow-sm hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
        >
          DONE
        </button>

        <button
          onClick={onRepeat}
          className="w-full bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-white border border-[#E5E5DF] dark:border-[#2D2D2D] py-3.5 px-6 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#E8E8E0] transition-colors cursor-pointer shadow-xs"
        >
          <RotateCcw className="w-4 h-4" />
          <span>REPEAT WORKOUT</span>
        </button>

        <button
          onClick={onBackHome}
          className="w-full text-[#5A5A40] dark:text-[#A0A090] py-2 text-xs font-bold hover:underline cursor-pointer"
        >
          BACK TO HOME
        </button>
      </div>
    </div>
  );
};
