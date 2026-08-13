import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Music, Info } from 'lucide-react';
import { lofiMusicEngine } from '../utils/audioEngine';

interface CompactMusicPlayerProps {
  volume: number;
  onVolumeChange?: (vol: number) => void;
  isCompactView?: boolean;
}

export const CompactMusicPlayer: React.FC<CompactMusicPlayerProps> = ({
  volume,
  onVolumeChange,
  isCompactView = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(lofiMusicEngine.getIsPlaying());
  const [localVolume, setLocalVolume] = useState(volume);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    lofiMusicEngine.setVolume(localVolume);
  }, [localVolume]);

  const togglePlay = () => {
    const newState = lofiMusicEngine.toggle();
    setIsPlaying(newState);
  };

  const handleVolumeSlide = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setLocalVolume(val);
    if (onVolumeChange) onVolumeChange(val);
  };

  if (isCompactView) {
    return (
      <div className="flex items-center gap-2 bg-white dark:bg-[#1E1E1E] px-3 py-1.5 rounded-full border border-[#E5E5DF] dark:border-[#2D2D2D] shadow-xs text-xs">
        <button
          onClick={togglePlay}
          className="flex items-center gap-1.5 font-bold text-[#1A1A1A] dark:text-white hover:opacity-80 transition-opacity cursor-pointer"
          title={isPlaying ? 'Pause background beats' : 'Play background beats'}
        >
          <Music className="w-3.5 h-3.5 text-[#5A5A40]" />
          <span>{isPlaying ? 'Lo-Fi Beats' : 'Play Music'}</span>
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 ml-1 fill-current" />
          ) : (
            <Play className="w-3.5 h-3.5 ml-1 fill-current" />
          )}
        </button>

        {isPlaying && (
          <div className="flex items-center gap-1.5 ml-1 pl-2 border-l border-[#E5E5DF] dark:border-[#2D2D2D]">
            <Volume2 className="w-3 h-3 text-[#5A5A40]" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={localVolume}
              onChange={handleVolumeSlide}
              className="w-14 accent-[#1A1A1A] dark:accent-white h-1 bg-[#E5E5DF] rounded-lg appearance-none cursor-pointer"
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#1E1E1E] border border-[#E5E5DF] dark:border-[#2D2D2D] rounded-2xl p-4 transition-all shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E8E8E0] dark:bg-[#2B2B20] flex items-center justify-center text-[#5A5A40]">
            <Music className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#1A1A1A] dark:text-white">
              Workout Beats
            </h4>
            <p className="text-xs text-[#5A5A40] dark:text-[#A0A090] font-medium">
              {isPlaying ? 'Playing • Built-in Lo-Fi Flow' : 'Background music engine'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="p-2 rounded-full text-[#5A5A40] hover:bg-[#E8E8E0] transition-colors cursor-pointer"
            title="External Music Info"
          >
            <Info className="w-4 h-4" />
          </button>
          <button
            onClick={togglePlay}
            className="w-10 h-10 rounded-full bg-[#1A1A1A] dark:bg-white text-white dark:text-[#1A1A1A] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xs cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </button>
        </div>
      </div>

      {showInfo && (
        <div className="mt-3 pt-3 border-t border-[#E5E5DF] dark:border-[#2D2D2D] text-xs text-[#5A5A40] dark:text-[#A0A090] leading-relaxed font-medium">
          💡 <strong>Tip:</strong> You can also play Spotify, Apple Music, or YouTube in the background. TEMPO's timer beeps and voice prompts will play clearly over your external music!
        </div>
      )}

      {isPlaying && (
        <div className="mt-3 flex items-center gap-2 pt-2 border-t border-[#E5E5DF] dark:border-[#2D2D2D]">
          {localVolume === 0 ? <VolumeX className="w-4 h-4 text-[#5A5A40]" /> : <Volume2 className="w-4 h-4 text-[#5A5A40]" />}
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={localVolume}
            onChange={handleVolumeSlide}
            className="w-full accent-[#1A1A1A] dark:accent-white h-1.5 bg-[#E5E5DF] dark:bg-[#2D2D2D] rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs font-mono font-bold text-[#5A5A40] min-w-[32px] text-right">
            {Math.round(localVolume * 100)}%
          </span>
        </div>
      )}
    </div>
  );
};
