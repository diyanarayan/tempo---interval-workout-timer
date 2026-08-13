import React, { useState, useEffect } from 'react';
import {
  AppSettings,
  WorkoutConfig,
  WorkoutStats
} from './types';
import {
  getSavedWorkouts,
  saveOrUpdateWorkout,
  deleteWorkout,
  getRecentWorkouts,
  recordRecentWorkout,
  getAppSettings,
  saveAppSettings,
  getWorkoutStats,
  recordWorkoutCompletion,
  calculateTotalWorkoutSeconds
} from './utils/storage';

import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { WorkoutSetupScreen } from './components/WorkoutSetupScreen';
import { WorkoutsListScreen } from './components/WorkoutsListScreen';
import { PreWorkoutCountdown } from './components/PreWorkoutCountdown';
import { ActiveWorkoutScreen } from './components/ActiveWorkoutScreen';
import { WorkoutCompleteScreen } from './components/WorkoutCompleteScreen';
import { SettingsScreen } from './components/SettingsScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'workouts' | 'settings'>('home');
  const [activeScreenState, setActiveScreenState] = useState<
    'idle' | 'setup' | 'countdown' | 'workout' | 'complete'
  >('idle');

  const [savedWorkouts, setSavedWorkouts] = useState<WorkoutConfig[]>([]);
  const [recentWorkouts, setRecentWorkouts] = useState<WorkoutConfig[]>([]);
  const [settings, setSettings] = useState<AppSettings>(getAppSettings());
  const [stats, setStats] = useState<WorkoutStats[]>([]);

  // Selected workout for active setup / timer
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutConfig | null>(null);
  const [lastCompletedData, setLastCompletedData] = useState<{
    rounds: number;
    intervals: number;
    totalSecs: number;
  }>({ rounds: 0, intervals: 0, totalSecs: 0 });

  // Initial load from storage
  useEffect(() => {
    const workoutsData = getSavedWorkouts();
    setSavedWorkouts(workoutsData);
    setRecentWorkouts(getRecentWorkouts());
    setAppSettingsState(getAppSettings());
    setStats(getWorkoutStats());
  }, []);

  const setAppSettingsState = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveAppSettings(newSettings);

    // Apply dark class to document HTML root for dark mode styling
    if (newSettings.themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Launch pre-workout countdown or go directly to timer based on settings
  const handleStartWorkout = (workout: WorkoutConfig) => {
    setCurrentWorkout(workout);
    recordRecentWorkout(workout);
    setRecentWorkouts(getRecentWorkouts());

    if (settings.countdownDuration > 0) {
      setActiveScreenState('countdown');
    } else {
      setActiveScreenState('workout');
    }
  };

  const handleOpenSetup = (initialConfig?: WorkoutConfig) => {
    setCurrentWorkout(initialConfig || null);
    setActiveScreenState('setup');
  };

  const handleSaveWorkoutFromSetup = (workout: WorkoutConfig) => {
    const updated = saveOrUpdateWorkout(workout);
    setSavedWorkouts(updated);
    setRecentWorkouts(getRecentWorkouts());
  };

  const handleDeleteWorkout = (id: string) => {
    const updated = deleteWorkout(id);
    setSavedWorkouts(updated);
    setRecentWorkouts(getRecentWorkouts());
  };

  const handleDuplicateWorkout = (workout: WorkoutConfig) => {
    const copy: WorkoutConfig = {
      ...workout,
      id: `workout_${Date.now()}`,
      name: `${workout.name} (Copy)`,
      createdAt: Date.now(),
    };
    handleSaveWorkoutFromSetup(copy);
  };

  const handleWorkoutFinished = (rounds: number, intervals: number) => {
    if (!currentWorkout) return;

    const totalSecs = calculateTotalWorkoutSeconds(
      currentWorkout.workDuration,
      currentWorkout.restDuration,
      currentWorkout.rounds,
      currentWorkout.exercises.length
    );

    const completionRecord: WorkoutStats = {
      workoutName: currentWorkout.name,
      totalDurationSeconds: totalSecs,
      completedRounds: rounds,
      completedIntervals: intervals,
      completedExercises: currentWorkout.exercises.length,
      completedAt: Date.now(),
    };

    recordWorkoutCompletion(completionRecord);
    setStats(getWorkoutStats());

    setLastCompletedData({
      rounds,
      intervals,
      totalSecs,
    });

    setActiveScreenState('complete');
  };

  // Theme container classes - Professional Polish
  let themeBgClass = 'bg-[#F5F5F0] text-[#1A1A1A]';
  if (settings.themeMode === 'dark') {
    themeBgClass = 'bg-[#121212] text-[#F5F5F0] dark';
  } else if (settings.themeMode === 'sand') {
    themeBgClass = 'bg-[#EFEFE8] text-[#1A1A1A]';
  }

  return (
    <div className={`min-h-screen font-sans ${themeBgClass} antialiased transition-colors selection:bg-[#5A5A40] selection:text-white`}>
      {/* PRE-WORKOUT COUNTDOWN OVERLAY */}
      {activeScreenState === 'countdown' && currentWorkout && (
        <PreWorkoutCountdown
          countdownSeconds={settings.countdownDuration}
          workoutName={currentWorkout.name}
          firstExerciseName={currentWorkout.exercises[0]?.name || 'Exercise 1'}
          settings={settings}
          onComplete={() => setActiveScreenState('workout')}
          onCancel={() => setActiveScreenState('idle')}
        />
      )}

      {/* ACTIVE WORKOUT TIMER SCREEN */}
      {activeScreenState === 'workout' && currentWorkout && (
        <ActiveWorkoutScreen
          workout={currentWorkout}
          settings={settings}
          onCompleteWorkout={handleWorkoutFinished}
          onExitWorkout={() => setActiveScreenState('idle')}
        />
      )}

      {/* WORKOUT COMPLETE CELEBRATION SCREEN */}
      {activeScreenState === 'complete' && currentWorkout && (
        <WorkoutCompleteScreen
          workout={currentWorkout}
          completedRounds={lastCompletedData.rounds}
          completedIntervals={lastCompletedData.intervals}
          totalDurationSeconds={lastCompletedData.totalSecs}
          onRepeat={() => handleStartWorkout(currentWorkout)}
          onBackHome={() => setActiveScreenState('idle')}
        />
      )}

      {/* REGULAR APP WORKFLOW & TABS */}
      {activeScreenState !== 'workout' &&
        activeScreenState !== 'countdown' &&
        activeScreenState !== 'complete' && (
          <div className="min-h-screen flex flex-col">
            <Header
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab as 'home' | 'workouts' | 'settings');
                setActiveScreenState('idle');
              }}
              settings={settings}
              completedStatsCount={stats.length}
            />

            <main className="flex-1 max-w-md mx-auto w-full px-4 pt-4">
              {activeScreenState === 'setup' ? (
                <WorkoutSetupScreen
                  initialConfig={currentWorkout || undefined}
                  onStartWorkout={handleStartWorkout}
                  onSaveWorkout={handleSaveWorkoutFromSetup}
                  onCancel={() => setActiveScreenState('idle')}
                />
              ) : activeTab === 'home' ? (
                <HomeScreen
                  onStartWorkout={handleStartWorkout}
                  onCreateCustom={() => handleOpenSetup()}
                  recentWorkouts={recentWorkouts}
                  allWorkouts={savedWorkouts}
                  onOpenWorkoutsList={() => setActiveTab('workouts')}
                />
              ) : activeTab === 'workouts' ? (
                <WorkoutsListScreen
                  workouts={savedWorkouts}
                  onStartWorkout={handleStartWorkout}
                  onEditWorkout={(w) => handleOpenSetup(w)}
                  onDuplicateWorkout={handleDuplicateWorkout}
                  onDeleteWorkout={handleDeleteWorkout}
                  onCreateNew={() => handleOpenSetup()}
                />
              ) : (
                <SettingsScreen
                  settings={settings}
                  onUpdateSettings={setAppSettingsState}
                />
              )}
            </main>

            <BottomNav
              activeTab={activeTab}
              setActiveTab={(tab) => {
                setActiveTab(tab as 'home' | 'workouts' | 'settings');
                setActiveScreenState('idle');
              }}
              onQuickStart={() => handleOpenSetup()}
            />
          </div>
        )}
    </div>
  );
}
