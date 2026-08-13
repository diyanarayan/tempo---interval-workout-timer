import React from 'react';
import { AppSettings, ThemeMode, WarningMode, AudioGuidanceMode } from '../types';
import { playBeepSound, speakVoiceCue } from '../utils/audioEngine';
import { Volume2, Moon, Sun, Smartphone, Bell, Sliders, RotateCcw } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../utils/storage';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const updateSetting = <K extends keyof AppSettings>(key: K, val: AppSettings[K]) => {
    const updated = { ...settings, [key]: val };
    onUpdateSettings(updated);
  };

  const handleTestBeep = () => {
    playBeepSound('warning', settings.beepVolume);
    if (settings.audioGuidance === 'voice_beeps') {
      speakVoiceCue('3, 2, 1, Go!', settings.voiceVolume);
    }
  };

  const handleResetDefaults = () => {
    onUpdateSettings(DEFAULT_SETTINGS);
  };

  return (
    <div className="space-y-6 pb-28 max-w-md mx-auto">
      {/* Header */}
      <div className="border-b border-[#E5E5DF] dark:border-[#2D2D2D] pb-3">
        <h1 className="text-2xl font-black text-[#1A1A1A] dark:text-white tracking-tight">
          Settings
        </h1>
        <p className="text-xs text-[#5A5A40] dark:text-[#A0A090] font-medium">
          Timer defaults, audio cues, and display preferences
        </p>
      </div>

      {/* TIMER SETTINGS */}
      <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-5 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
          <Bell className="w-4 h-4" />
          <span>Timer & Countdowns</span>
        </div>

        {/* Pre-workout countdown length */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#1A1A1A] dark:text-white block">
            Pre-Workout Countdown
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {[0, 3, 5, 10].map((dur) => (
              <button
                key={dur}
                onClick={() => updateSetting('countdownDuration', dur)}
                className={`py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                  settings.countdownDuration === dur
                    ? 'bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A]'
                    : 'bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] dark:text-[#A0A090]'
                }`}
              >
                {dur === 0 ? 'Off' : `${dur}s`}
              </button>
            ))}
          </div>
        </div>

        {/* 5-second countdown warning mode */}
        <div className="space-y-1.5 pt-2 border-t border-[#E5E5DF] dark:border-[#2D2D2D]">
          <label className="text-xs font-bold text-[#1A1A1A] dark:text-white block">
            5-Second Interval Warning
          </label>
          <select
            value={settings.fiveSecondWarningMode}
            onChange={(e) => updateSetting('fiveSecondWarningMode', e.target.value as WarningMode)}
            className="w-full bg-[#F5F5F0] dark:bg-[#121212] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-xl px-3 py-2 text-xs font-bold text-[#1A1A1A] dark:text-white focus:outline-none cursor-pointer"
          >
            <option value="beep_all">Beep every second from 5s</option>
            <option value="beep_321">Beep at 3, 2, 1s</option>
            <option value="beep_at_5">Beep only at 5s</option>
            <option value="voice">Voice countdown (5, 4, 3, 2, 1)</option>
            <option value="off">Off (Silent)</option>
          </select>
        </div>

        {/* Audio Guidance Mode */}
        <div className="space-y-1.5 pt-2 border-t border-[#E5E5DF] dark:border-[#2D2D2D]">
          <label className="text-xs font-bold text-[#1A1A1A] dark:text-white block">
            Audio Guidance Mode
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'off', label: 'Off' },
              { id: 'beeps', label: 'Beeps' },
              { id: 'voice_beeps', label: 'Voice + Beeps' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => updateSetting('audioGuidance', m.id as AudioGuidanceMode)}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  settings.audioGuidance === m.id
                    ? 'bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A]'
                    : 'bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] dark:text-[#A0A090]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AUDIO VOLUMES */}
      <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
            <Volume2 className="w-4 h-4" />
            <span>Volume Controls</span>
          </div>

          <button
            onClick={handleTestBeep}
            className="text-[11px] font-bold text-[#1A1A1A] dark:text-white bg-[#E8E8E0] dark:bg-[#2B2B20] px-2.5 py-1 rounded-lg hover:opacity-80 cursor-pointer"
          >
            Test Audio
          </button>
        </div>

        {/* Beep Volume */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold text-[#5A5A40]">
            <span>Beep Sound Volume</span>
            <span className="font-mono">{Math.round(settings.beepVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.beepVolume}
            onChange={(e) => updateSetting('beepVolume', parseFloat(e.target.value))}
            className="w-full accent-[#1A1A1A] dark:accent-white h-1.5 bg-[#E5E5DF] dark:bg-[#2D2D2D] rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Voice Volume */}
        <div className="space-y-1 pt-2 border-t border-[#E5E5DF] dark:border-[#2D2D2D]">
          <div className="flex justify-between text-xs font-bold text-[#5A5A40]">
            <span>Voice Cues Volume</span>
            <span className="font-mono">{Math.round(settings.voiceVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={settings.voiceVolume}
            onChange={(e) => updateSetting('voiceVolume', parseFloat(e.target.value))}
            className="w-full accent-[#1A1A1A] dark:accent-white h-1.5 bg-[#E5E5DF] dark:bg-[#2D2D2D] rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      {/* DISPLAY & SCREEN */}
      <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-5 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A5A40] dark:text-[#C5C5B0]">
          <Smartphone className="w-4 h-4" />
          <span>Display & Theme</span>
        </div>

        {/* Keep Screen Awake */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#1A1A1A] dark:text-white block">
              Keep Screen Awake
            </span>
            <span className="text-[11px] text-[#5A5A40] dark:text-[#A0A090] font-medium block">
              Prevents phone screen from locking during workout
            </span>
          </div>

          <button
            onClick={() => updateSetting('keepScreenAwake', !settings.keepScreenAwake)}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
              settings.keepScreenAwake ? 'bg-[#1A1A1A] dark:bg-white' : 'bg-[#E5E5DF] dark:bg-[#2D2D2D]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white dark:bg-[#121212] absolute top-0.5 transition-transform ${
                settings.keepScreenAwake ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {/* Theme Mode Selection */}
        <div className="space-y-1.5 pt-3 border-t border-[#E5E5DF] dark:border-[#2D2D2D]">
          <label className="text-xs font-bold text-[#1A1A1A] dark:text-white block">
            Visual Theme
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'warm_light', label: 'Warm Light' },
              { id: 'sand', label: 'Sand Earth' },
              { id: 'dark', label: 'Dark Mode' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => updateSetting('themeMode', t.id as ThemeMode)}
                className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  settings.themeMode === t.id
                    ? 'bg-[#1A1A1A] text-white dark:bg-white dark:text-[#1A1A1A]'
                    : 'bg-[#E8E8E0] dark:bg-[#2B2B20] text-[#5A5A40] dark:text-[#A0A090]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RESET TO DEFAULTS */}
      <div className="pt-2">
        <button
          onClick={handleResetDefaults}
          className="w-full bg-white dark:bg-[#1E1E1E] text-[#5A5A40] dark:text-[#A0A090] border border-[#E5E5DF] dark:border-[#2D2D2D] py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#E8E8E0] transition-colors cursor-pointer shadow-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Settings to Defaults</span>
        </button>
      </div>
    </div>
  );
};
