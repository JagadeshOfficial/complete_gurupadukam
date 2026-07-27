import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Music, ChevronUp, ChevronDown } from 'lucide-react';

interface Track {
  name: string;
  url: string;
  duration: string;
}

const DEVOTIONAL_TRACKS: Track[] = [
  {
    name: "Divine Vedic Flute (Meditation)",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    name: "Sacred Om Chant & Rudram",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "7:05"
  },
  {
    name: "Sri Ganesha Pancharatnam Stotram",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44"
  }
];

export const DevotionalPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Visualizer bar heights animation helper
  const [visualizerHeights, setVisualizerHeights] = useState<number[]>([10, 10, 10, 10, 10]);

  useEffect(() => {
    // Create audio instance
    audioRef.current = new Audio(DEVOTIONAL_TRACKS[currentTrackIndex].url);
    audioRef.current.volume = volume;
    audioRef.current.loop = true;

    // Cleanup on unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Track change listener
  useEffect(() => {
    if (audioRef.current) {
      const wasPlaying = isPlaying;
      audioRef.current.pause();
      audioRef.current.src = DEVOTIONAL_TRACKS[currentTrackIndex].url;
      audioRef.current.load();
      if (wasPlaying) {
        audioRef.current.play().catch(e => console.log("Audio play error:", e));
      }
    }
  }, [currentTrackIndex]);

  // Volume change listener
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Visualizer height animation loop
  useEffect(() => {
    let animationId: number;
    if (isPlaying) {
      const updateVisualizer = () => {
        setVisualizerHeights(
          Array.from({ length: 8 }, () => Math.floor(Math.random() * 24) + 4)
        );
        animationId = requestAnimationFrame(updateVisualizer);
      };
      updateVisualizer();
    } else {
      setVisualizerHeights([4, 4, 4, 4, 4, 4, 4, 4]);
    }
    return () => cancelAnimationFrame(animationId);
  }, [isPlaying]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => {
          console.error("Playback failed:", err);
          // Fallback toggle for browsers blocking autoplay
          setIsPlaying(true);
        });
    }
  };

  const handleTrackChange = (index: number) => {
    setCurrentTrackIndex(index);
  };

  return (
    <div className="fixed bottom-6 left-6 z-[1000] font-sans">
      {!isExpanded ? (
        /* Collapsed Om/Ganesha Rotating Button */
        <button
          onClick={() => setIsExpanded(true)}
          className="relative group flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-maroon to-[#4a0817] border border-gold shadow-[0_10px_25px_rgba(92,10,32,0.5)] cursor-pointer transition-all hover:scale-105 active:scale-95"
          title="Play Sacred Chants & Devotional Audio"
        >
          <div className={`absolute -inset-1 rounded-full bg-gold/25 blur animate-pulse ${isPlaying ? 'opacity-100' : 'opacity-0'}`}></div>
          <span className={`text-gold font-bold text-lg transition-transform ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '10s' }}>
            🕉️
          </span>
          
          {/* Mini pulse bars */}
          {isPlaying && (
            <div className="absolute bottom-2 flex gap-0.5 justify-center">
              {visualizerHeights.slice(0, 3).map((h, i) => (
                <div key={i} className="w-[2px] bg-gold rounded-full transition-all duration-75" style={{ height: `${h / 2}px` }}></div>
              ))}
            </div>
          )}
        </button>
      ) : (
        /* Expanded Glassmorphic Player Card */
        <div className="w-72 bg-[#1A0308]/90 backdrop-blur-xl border border-gold/40 rounded-3xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.8)] text-gold-pale animate-slide-up relative overflow-hidden">
          {/* Top golden decorative line */}
          <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent"></div>
          
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-gold" />
              <span className="text-[10px] font-cinzel tracking-widest font-black uppercase text-gold">Sacred Player</span>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-gold-pale/50 hover:text-gold transition-colors p-1"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="mb-4">
            <div className="text-xs font-bold text-gold font-serif truncate">
              {DEVOTIONAL_TRACKS[currentTrackIndex].name}
            </div>
            <div className="text-[9px] text-gold-pale/55 font-garamond italic mt-0.5">
              Traditional Sanskrit Stotrams & Instrumental Flute
            </div>
          </div>

          {/* Controls Panel */}
          <div className="flex items-center justify-between gap-4 mb-4">
            <button
              onClick={togglePlay}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-gold text-maroon hover:bg-gold-pale transition-colors shadow-md active:scale-95 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </button>

            {/* Visualizer Visual */}
            <div className="flex items-end gap-[3px] h-6 flex-grow justify-center px-2">
              {visualizerHeights.map((h, i) => (
                <div
                  key={i}
                  className="w-[3px] bg-gold rounded-full transition-all duration-75"
                  style={{ height: `${h}px` }}
                ></div>
              ))}
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="text-gold-pale hover:text-gold transition-colors"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  setIsMuted(false);
                }}
                className="w-16 accent-gold h-1 rounded-lg cursor-pointer bg-gold-pale/25 border-none"
              />
            </div>
          </div>

          {/* Playlist Selection */}
          <div className="space-y-1.5 border-t border-gold/10 pt-3">
            <span className="text-[8px] font-cinzel tracking-wider text-gold/60 uppercase block text-left">Select Chant:</span>
            {DEVOTIONAL_TRACKS.map((t, idx) => (
              <button
                key={idx}
                onClick={() => handleTrackChange(idx)}
                className={`w-full flex items-center justify-between text-left px-3 py-1.5 rounded-xl transition-all text-[10px] border cursor-pointer ${
                  currentTrackIndex === idx
                    ? 'bg-gold/10 border-gold/30 text-gold font-bold'
                    : 'bg-transparent border-transparent text-gold-pale/75 hover:bg-white/5 hover:text-gold-pale'
                }`}
              >
                <span className="truncate pr-2">{idx + 1}. {t.name}</span>
                <span className="text-[8px] opacity-60 font-mono shrink-0">{t.duration}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
