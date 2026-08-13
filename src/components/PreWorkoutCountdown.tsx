import React, { useEffect, useState, useRef } from 'react';
import { playBeepSound, speakVoiceCue } from '../utils/audioEngine';
import { AppSettings } from '../types';

interface PreWorkoutCountdownProps {
  countdownSeconds: number;
  workoutName: string;
  firstExerciseName: string;
  settings: AppSettings;
  onComplete: () => void;
  onCancel: () => void;
}

export const PreWorkoutCountdown: React.FC<PreWorkoutCountdownProps> = ({
  countdownSeconds,
  workoutName,
  firstExerciseName,
  settings,
  onComplete,
  onCancel,
}) => {
  const [count, setCount] = useState(countdownSeconds);
  const [isGo, setIsGo] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    // Speak initial voice cue if enabled
    if (settings.audioGuidance === 'voice_beeps') {
      speakVoiceCue(`Get ready for ${firstExerciseName}`, settings.voiceVolume);
    }
  }, []);

  useEffect(() => {
    if (count > 0) {
      if (settings.audioGuidance !== 'off') {
        playBeepSound('countdown', settings.beepVolume);
      }

      timerRef.current = window.setTimeout(() => {
        setCount((prev) => prev - 1);
      }, 1000);
    } else if (count === 0 && !isGo) {
      setIsGo(true);
      if (settings.audioGuidance !== 'off') {
        playBeepSound('go', settings.beepVolume);
      }
      if (settings.audioGuidance === 'voice_beeps') {
        speakVoiceCue('Go!', settings.voiceVolume);
      }

      timerRef.current = window.setTimeout(() => {
        onComplete();
      }, 600);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [count, isGo]);

  return (
    <div className="fixed inset-0 z-50 bg-[#F5F5F0] dark:bg-[#121212] flex flex-col items-center justify-between p-6 text-center select-none animate-fadeIn">
      {/* Top Header */}
      <div className="pt-8 space-y-1">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0] font-mono">
          PREPARING WORKOUT
        </span>
        <h2 className="text-xl font-black text-[#1A1A1A] dark:text-white">
          {workoutName}
        </h2>
      </div>

      {/* Main Countdown Centerpiece */}
      <div className="space-y-4">
        <span className="block text-xs font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#A0A090]">
          {isGo ? 'WORKOUT STARTED' : 'GET READY'}
        </span>

        <div className="relative flex items-center justify-center">
          {/* Animated Countdown Circle */}
          <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-[#E5E5DF] dark:border-[#2D2D2D] flex items-center justify-center shadow-sm bg-white dark:bg-[#1E1E1E]">
            <span
              key={count}
              className={`font-mono font-black text-7xl sm:text-8xl tracking-tight text-[#1A1A1A] dark:text-white animate-scaleUp`}
            >
              {isGo ? 'GO!' : count}
            </span>
          </div>
        </div>

        <div className="pt-2">
          <span className="text-xs uppercase font-bold text-[#5A5A40] block tracking-wider">
            FIRST EXERCISE
          </span>
          <span className="text-xl font-black text-[#1A1A1A] dark:text-white">
            {firstExerciseName}
          </span>
        </div>
      </div>

      {/* Bottom Cancel */}
      <div className="pb-8 w-full max-w-xs">
        <button
          onClick={onCancel}
          className="w-full py-3 rounded-2xl bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] text-[#5A5A40] dark:text-[#A0A090] font-bold text-xs hover:bg-[#E8E8E0] transition-colors cursor-pointer shadow-xs"
        >
          CANCEL
        </button>
      </div>
    </div>
  );
};
