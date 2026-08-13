import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  X,
  Volume2,
  VolumeX,
  Music,
  Maximize2
} from 'lucide-react';
import { AppSettings, IntervalItem, WorkoutConfig } from '../types';
import { playBeepSound, speakVoiceCue, lofiMusicEngine } from '../utils/audioEngine';
import { requestScreenWakeLock, releaseScreenWakeLock } from '../utils/wakeLock';
import { formatMinutesSeconds } from '../utils/storage';
import { CompactMusicPlayer } from './CompactMusicPlayer';

interface ActiveWorkoutScreenProps {
  workout: WorkoutConfig;
  settings: AppSettings;
  onCompleteWorkout: (completedRounds: number, completedIntervals: number) => void;
  onExitWorkout: () => void;
}

export const ActiveWorkoutScreen: React.FC<ActiveWorkoutScreenProps> = ({
  workout,
  settings,
  onCompleteWorkout,
  onExitWorkout,
}) => {
  // Build flattened interval sequence from workout config
  const intervalSequence: IntervalItem[] = useMemo(() => {
    const list: IntervalItem[] = [];
    const totalRounds = workout.rounds;
    const totalExercises = workout.exercises.length;
    let sequenceIndex = 1;

    // Total work intervals = totalRounds * totalExercises
    const totalWorkIntervals = totalRounds * totalExercises;
    // Total intervals including rest periods = work + rest (between work intervals)
    const totalIntervalsCount = totalWorkIntervals + Math.max(0, totalWorkIntervals - 1);

    for (let r = 1; r <= totalRounds; r++) {
      for (let e = 0; e < totalExercises; e++) {
        const currentExerciseName = workout.exercises[e].name;
        
        // Find next exercise name
        let nextExName = '';
        if (e < totalExercises - 1) {
          nextExName = workout.exercises[e + 1].name;
        } else if (r < totalRounds) {
          nextExName = workout.exercises[0].name;
        }

        // Add WORK interval
        list.push({
          type: 'work',
          roundNumber: r,
          exerciseIndex: e + 1,
          exerciseName: currentExerciseName,
          duration: workout.workDuration,
          intervalIndex: sequenceIndex++,
          totalIntervals: totalIntervalsCount,
          nextExerciseName: workout.restDuration > 0 ? nextExName : (e < totalExercises - 1 ? workout.exercises[e + 1].name : (r < totalRounds ? workout.exercises[0].name : 'Finish')),
        });

        // Add REST interval (except after the absolute last exercise of the last round!)
        const isAbsoluteLast = r === totalRounds && e === totalExercises - 1;
        if (workout.restDuration > 0 && !isAbsoluteLast) {
          list.push({
            type: 'rest',
            roundNumber: r,
            exerciseIndex: e + 1,
            exerciseName: 'Rest Period',
            duration: workout.restDuration,
            intervalIndex: sequenceIndex++,
            totalIntervals: totalIntervalsCount,
            nextExerciseName: nextExName,
          });
        }
      }
    }
    return list;
  }, [workout]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(intervalSequence[0]?.duration || 60);
  const [isPaused, setIsPaused] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Timer Ref variables for timestamp-based accuracy
  const lastTickTimeRef = useRef<number>(performance.now());
  const accumulatedMsRef = useRef<number>(0);
  const requestFrameRef = useRef<number | null>(null);
  const lastBeepSecRef = useRef<number | null>(null);

  const currentInterval = intervalSequence[currentIndex] || intervalSequence[0];
  const isWork = currentInterval.type === 'work';

  // Request Wake Lock when timer starts
  useEffect(() => {
    if (settings.keepScreenAwake) {
      requestScreenWakeLock();
    }
    return () => {
      releaseScreenWakeLock();
    };
  }, [settings.keepScreenAwake]);

  // Handle Voice Announcement on interval start
  useEffect(() => {
    lastBeepSecRef.current = null;
    if (settings.audioGuidance === 'voice_beeps' && !isPaused) {
      if (isWork) {
        speakVoiceCue(currentInterval.exerciseName, settings.voiceVolume);
      } else {
        speakVoiceCue(`Rest. Next: ${currentInterval.nextExerciseName || ''}`, settings.voiceVolume);
      }
    } else if (settings.audioGuidance !== 'off' && !isPaused) {
      playBeepSound(isWork ? 'work_start' : 'rest_chime', settings.beepVolume);
    }
  }, [currentIndex]);

  // Accurate Timestamp Timer Loop using requestAnimationFrame
  useEffect(() => {
    if (isPaused) return;

    lastTickTimeRef.current = performance.now();

    const tick = (now: number) => {
      const deltaMs = now - lastTickTimeRef.current;
      lastTickTimeRef.current = now;
      accumulatedMsRef.current += deltaMs;

      if (accumulatedMsRef.current >= 1000) {
        const secondsToDeduct = Math.floor(accumulatedMsRef.current / 1000);
        accumulatedMsRef.current %= 1000;

        setSecondsLeft((prevSec) => {
          const newSec = Math.max(0, prevSec - secondsToDeduct);

          // Audio Warning Cues at 5, 4, 3, 2, 1
          if (newSec <= 5 && newSec > 0 && lastBeepSecRef.current !== newSec) {
            lastBeepSecRef.current = newSec;

            if (settings.fiveSecondWarningMode !== 'off' && settings.audioGuidance !== 'off') {
              if (settings.fiveSecondWarningMode === 'beep_all') {
                playBeepSound('warning', settings.beepVolume);
              } else if (settings.fiveSecondWarningMode === 'beep_321' && newSec <= 3) {
                playBeepSound('warning', settings.beepVolume);
              } else if (settings.fiveSecondWarningMode === 'beep_at_5' && newSec === 5) {
                playBeepSound('warning', settings.beepVolume);
              } else if (settings.fiveSecondWarningMode === 'voice') {
                speakVoiceCue(newSec.toString(), settings.voiceVolume);
              }
            }

            // Voice "Get Ready" prompt at 3 seconds in REST phase
            if (newSec === 3 && !isWork && currentInterval.nextExerciseName && settings.audioGuidance === 'voice_beeps') {
              speakVoiceCue(`Get ready: ${currentInterval.nextExerciseName}`, settings.voiceVolume);
            }
          }

          // Transition to next interval
          if (newSec === 0) {
            handleIntervalComplete();
            return 0;
          }

          return newSec;
        });
      }

      if (!isPaused) {
        requestFrameRef.current = requestAnimationFrame(tick);
      }
    };

    requestFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (requestFrameRef.current !== null) {
        cancelAnimationFrame(requestFrameRef.current);
      }
    };
  }, [currentIndex, isPaused, settings]);

  const handleIntervalComplete = () => {
    if (currentIndex < intervalSequence.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setSecondsLeft(intervalSequence[nextIdx].duration);
      accumulatedMsRef.current = 0;
    } else {
      // WORKOUT COMPLETION!
      if (settings.audioGuidance !== 'off') {
        playBeepSound('complete', settings.beepVolume);
      }
      if (settings.audioGuidance === 'voice_beeps') {
        speakVoiceCue('Workout complete! Great job!', settings.voiceVolume);
      }
      onCompleteWorkout(workout.rounds, intervalSequence.length);
    }
  };

  const handlePreviousInterval = () => {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);
      setSecondsLeft(intervalSequence[prevIdx].duration);
      accumulatedMsRef.current = 0;
    } else {
      setSecondsLeft(currentInterval.duration);
      accumulatedMsRef.current = 0;
    }
  };

  const handleNextInterval = () => {
    if (currentIndex < intervalSequence.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setSecondsLeft(intervalSequence[nextIdx].duration);
      accumulatedMsRef.current = 0;
    } else {
      onCompleteWorkout(workout.rounds, intervalSequence.length);
    }
  };

  const togglePause = () => {
    setIsPaused((prev) => !prev);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSecondsLeft(intervalSequence[0].duration);
    accumulatedMsRef.current = 0;
    setIsPaused(false);
  };

  // Progress Calculations
  const intervalProgressPct = Math.min(
    100,
    Math.max(0, ((currentInterval.duration - secondsLeft) / currentInterval.duration) * 100)
  );

  const overallProgressPct = Math.round(((currentIndex + 1) / intervalSequence.length) * 100);

  // Calculate remaining seconds in entire workout
  const remainingTotalSeconds = useMemo(() => {
    let secs = secondsLeft;
    for (let i = currentIndex + 1; i < intervalSequence.length; i++) {
      secs += intervalSequence[i].duration;
    }
    return secs;
  }, [currentIndex, secondsLeft, intervalSequence]);

  return (
    <div className="fixed inset-0 z-50 bg-[#F5F5F0] dark:bg-[#121212] flex flex-col justify-between p-4 sm:p-6 text-[#1A1A1A] dark:text-white select-none overflow-y-auto transition-colors">
      {/* Top Header Bar */}
      <div className="max-w-2xl mx-auto w-full space-y-3 pt-2">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] rounded-xl flex items-center justify-center font-bold text-xs">
              T
            </div>
            <span className="text-base font-extrabold tracking-tight font-sans">
              {workout.name}
            </span>
          </div>

          {/* Remaining Time Badge */}
          <div className="flex items-center bg-white dark:bg-[#1E1E1E] px-4 py-1.5 rounded-full border border-[#E5E5DF] dark:border-[#2D2D2D] shadow-xs gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5A5A40] dark:text-[#C5C5B0]">
              {isWork ? 'Work' : 'Rest'}
            </span>
            <div className="w-[1px] h-3 bg-[#E5E5DF] dark:bg-[#2D2D2D]"></div>
            <span className="text-xs font-black font-mono text-[#1A1A1A] dark:text-white">
              {formatMinutesSeconds(remainingTotalSeconds)} REMAINING
            </span>
          </div>

          <button
            onClick={() => setIsPaused(true)}
            className="p-2 rounded-full border border-[#E5E5DF] dark:border-[#2D2D2D] bg-white dark:bg-[#1E1E1E] text-[#1A1A1A] dark:text-white hover:bg-[#E8E8E0] transition-colors"
            title="Pause Workout"
          >
            <Pause className="w-4 h-4 fill-current" />
          </button>
        </div>

        {/* Top Stats Cards Row */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="bg-white dark:bg-[#1E1E1E] p-3 rounded-2xl border border-[#E5E5DF] dark:border-[#2D2D2D] shadow-xs text-center">
            <div className="text-xl sm:text-2xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {currentInterval.roundNumber} / {workout.rounds}
            </div>
            <div className="text-[10px] text-[#5A5A40] dark:text-[#A0A090] uppercase tracking-wider font-bold mt-0.5">
              Round
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] p-3 rounded-2xl border border-[#E5E5DF] dark:border-[#2D2D2D] shadow-xs text-center">
            <div className="text-xl sm:text-2xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {formatMinutesSeconds(workout.workDuration)}
            </div>
            <div className="text-[10px] text-[#5A5A40] dark:text-[#A0A090] uppercase tracking-wider font-bold mt-0.5">
              Work
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] p-3 rounded-2xl border border-[#E5E5DF] dark:border-[#2D2D2D] shadow-xs text-center">
            <div className="text-xl sm:text-2xl font-black font-mono text-[#1A1A1A] dark:text-white">
              {formatMinutesSeconds(workout.restDuration)}
            </div>
            <div className="text-[10px] text-[#5A5A40] dark:text-[#A0A090] uppercase tracking-wider font-bold mt-0.5">
              Rest
            </div>
          </div>
        </div>
      </div>

      {/* Main Center Display Area */}
      <div className="my-auto py-4 space-y-4 max-w-xl mx-auto w-full text-center">
        {/* Phase Pill Tag */}
        <div>
          <span className="inline-block px-5 py-1.5 bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] dark:text-[#D0D0B8] text-[12px] font-bold uppercase tracking-[0.2em] rounded-full">
            {isWork ? 'Work Phase' : 'Rest Phase'}
          </span>
        </div>

        {/* Exercise Heading */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter uppercase text-[#1A1A1A] dark:text-white">
          {isWork ? currentInterval.exerciseName : 'REST & RECOVER'}
        </h1>

        {/* GIANT DISTANCE-READABLE TIMER DISPLAY */}
        <div className="text-7xl sm:text-9xl md:text-[13rem] leading-none font-bold tabular-nums text-[#1A1A1A] dark:text-white tracking-tighter font-sans">
          {formatMinutesSeconds(secondsLeft)}
        </div>

        {/* Control Buttons Bar */}
        <div className="flex items-center justify-center gap-6 sm:gap-8 pt-4">
          <button
            onClick={handlePreviousInterval}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#1A1A1A] dark:border-white text-[#1A1A1A] dark:text-white flex items-center justify-center hover:bg-[#1A1A1A] hover:text-white dark:hover:bg-white dark:hover:text-[#1A1A1A] transition-colors cursor-pointer shadow-xs"
            title="Previous interval"
          >
            <SkipBack className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
          </button>

          <button
            onClick={togglePause}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
            title={isPaused ? 'Resume' : 'Pause'}
          >
            {isPaused ? (
              <Play className="w-8 h-8 sm:w-9 sm:h-9 fill-current ml-1" />
            ) : (
              <Pause className="w-8 h-8 sm:w-9 sm:h-9 fill-current" />
            )}
          </button>

          <button
            onClick={handleNextInterval}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#1A1A1A] dark:border-white text-[#1A1A1A] dark:text-white flex items-center justify-center hover:bg-[#1A1A1A] hover:text-white dark:hover:bg-white dark:hover:text-[#1A1A1A] transition-colors cursor-pointer shadow-xs"
            title="Skip interval"
          >
            <SkipForward className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
          </button>
        </div>
      </div>

      {/* Up Next & Controls Footer Section */}
      <div className="max-w-md mx-auto w-full space-y-3 pt-2">
        {/* Next Up Card */}
        {currentInterval.nextExerciseName && (
          <div className="text-left bg-white dark:bg-[#1E1E1E] p-3.5 rounded-2xl border border-dashed border-[#5A5A40] shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center font-bold text-sm bg-[#F5F5F0] dark:bg-[#2A2A20] text-[#5A5A40] rounded-xl font-mono">
              NXT
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-[#5A5A40] dark:text-[#A0A090] font-bold uppercase tracking-wider">
                Up Next
              </span>
              <span className="text-sm font-bold text-[#1A1A1A] dark:text-white uppercase">
                {currentInterval.nextExerciseName}
              </span>
            </div>
          </div>
        )}

        <CompactMusicPlayer volume={settings.musicVolume} isCompactView={true} />

        {/* Linear Overall Progress Bar */}
        <div className="pt-2">
          <div className="flex justify-between text-[11px] font-bold text-[#5A5A40] dark:text-[#A0A090] mb-1 font-mono">
            <span>WORKOUT PROGRESS</span>
            <span>{overallProgressPct}% COMPLETE</span>
          </div>
          <div className="w-full bg-[#E5E5DF] dark:bg-[#2D2D2D] h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#5A5A40] h-full transition-all duration-300"
              style={{ width: `${overallProgressPct}%` }}
            />
          </div>
        </div>

        {/* End Session Button */}
        <div className="pt-1 pb-2">
          <button
            onClick={() => setIsPaused(true)}
            className="w-full py-3 px-4 border-2 border-[#1A1A1A] dark:border-white text-[#1A1A1A] dark:text-white rounded-2xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#1A1A1A] hover:text-white dark:hover:bg-white dark:hover:text-[#1A1A1A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            End Session
          </button>
        </div>
      </div>

      {/* PAUSED OVERLAY MODAL */}
      {isPaused && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/75 backdrop-blur-md flex items-center justify-center p-6 animate-fadeIn">
          <div className="bg-[#F5F5F0] dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-3xl p-6 w-full max-w-xs space-y-5 text-center shadow-2xl">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
                WORKOUT PAUSED
              </span>
              <h3 className="text-xl font-black text-[#1A1A1A] dark:text-white mt-1">
                Take a breath.
              </h3>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={togglePause}
                className="w-full bg-[#1A1A1A] hover:bg-black dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#1A1A1A] py-3.5 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md hover:scale-[1.02] transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>RESUME</span>
              </button>

              <button
                onClick={handleRestart}
                className="w-full bg-white dark:bg-[#2A2A20] text-[#1A1A1A] dark:text-white border border-[#E5E5DF] dark:border-[#2D2D2D] py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-[#E8E8E0] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>RESTART WORKOUT</span>
              </button>

              <button
                onClick={onExitWorkout}
                className="w-full bg-transparent text-[#5A5A40] dark:text-[#A0A090] py-2.5 px-4 rounded-2xl font-bold text-xs hover:bg-[#E8E8E0] transition-colors cursor-pointer"
              >
                END WORKOUT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
