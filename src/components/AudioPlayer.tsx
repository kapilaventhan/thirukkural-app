import React, { useState, useEffect } from "react";
import { Play, Pause, Square, Volume2, HelpCircle } from "lucide-react";

interface AudioPlayerProps {
  line1: string;
  line2: string;
  translation: string;
  number: number;
  theme?: "light" | "dark" | "high-contrast";
}

export default function AudioPlayer({ line1, line2, translation, number, theme = "light" }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [language, setLanguage] = useState<"ta" | "en">("ta");
  const [speed, setSpeed] = useState<number>(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSupported, setIsSupported] = useState(true);

  // Load and verify speech synthesis voices
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      setIsSupported(false);
      return;
    }

    const loadVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      setVoices(allVoices);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = () => {
    if (!isSupported) return;

    window.speechSynthesis.cancel(); // cancel any active narration first

    const textToSpeak = language === "ta" 
      ? `திருக்குறள் எண், ${number}. ${line1}. ${line2}` 
      : `Thirukkural couplet number ${number}. ${line1}. ${line2}. Translation: ${translation}`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = speed;

    // Try to find matching voice locale
    if (language === "ta") {
      utterance.lang = "ta-IN";
      const tamilVoice = voices.find(v => v.lang.startsWith("ta"));
      if (tamilVoice) {
        utterance.voice = tamilVoice;
      }
    } else {
      utterance.lang = "en-US";
      const englishVoice = voices.find(v => v.lang.startsWith("en"));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
    }

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.error("Speech Synthesis Error:", e);
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePauseToggle = () => {
    if (!isSupported || !isPlaying) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  let containerClass = "bg-white border select-none border-stone-200 text-[#2D2A26] shadow-xs";
  let titleClass = "text-[#2D2A26]";
  let subtitleClass = "text-stone-500";
  let playBtnClass = "bg-[#8B0000] hover:bg-[#720000] text-stone-100";
  let pButtonClass = "bg-amber-100 border border-amber-200 text-amber-800 hover:bg-amber-250";
  let stopBtnClass = "bg-stone-100 border border-stone-300 text-stone-700 hover:bg-stone-200";
  let controlBgClass = "border border-stone-200 bg-stone-50";
  let selectClass = "border-stone-200 bg-stone-50 text-stone-700";

  if (theme === "dark") {
    containerClass = "bg-slate-900 border border-slate-800 text-slate-100 shadow-xl";
    titleClass = "text-white";
    subtitleClass = "text-slate-400";
    pButtonClass = "bg-amber-400/10 border border-amber-400/20 text-amber-305 hover:bg-amber-400/20";
    stopBtnClass = "bg-slate-805 border border-slate-705 text-slate-205 hover:bg-slate-750";
    controlBgClass = "border border-slate-800 bg-slate-950";
    selectClass = "border-slate-800 bg-slate-950 text-slate-200";
  } else if (theme === "high-contrast") {
    containerClass = "bg-black border border-yellow-400 text-yellow-300 shadow-none";
    titleClass = "text-yellow-305";
    subtitleClass = "text-yellow-405";
    playBtnClass = "bg-black border border-yellow-400 text-yellow-300 hover:bg-yellow-400 hover:text-black";
    pButtonClass = "bg-black border-2 border-yellow-400 text-yellow-300";
    stopBtnClass = "bg-black border-2 border-yellow-400 text-yellow-300";
    controlBgClass = "border-2 border-yellow-400 bg-black";
    selectClass = "border-2 border-yellow-400 bg-black text-yellow-300";
  }

  if (!isSupported) {
    return (
      <div className={`rounded-xl p-3 border text-center text-xs font-medium ${
        theme === "dark" 
          ? "bg-slate-950 border-slate-800 text-slate-400" 
          : theme === "high-contrast" 
          ? "bg-black border-yellow-400 text-yellow-300" 
          : "bg-stone-50 border-stone-205 text-stone-500"
      }`}>
        Text-to-Speech (TTS) is not supported by your current browser.
      </div>
    );
  }

  return (
    <div className={`rounded-xl p-4 space-y-3 ${containerClass}`}>
      {/* Control row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-[#8B0000] dark:text-amber-400" />
          <h4 className={`text-xs font-bold font-display ${titleClass}`}>Listen Voice Recital (Audio Assist)</h4>
        </div>
        
        {/* Toggle Target Accent */}
        <div className={`flex rounded-lg p-0.5 max-w-[140px] shrink-0 ${controlBgClass}`}>
          <button
            onClick={() => { setLanguage("ta"); handleStop(); }}
            className={`text-[10px] font-bold px-2 py-1 rounded transition-colors cursor-pointer ${
              language === "ta" 
                ? (theme === "high-contrast" ? "bg-yellow-400 text-black font-extrabold" : "bg-[#8B0000] text-white shadow-2xs")
                : (theme === "high-contrast" ? "text-yellow-305 hover:bg-yellow-400/20" : "text-stone-500 hover:bg-stone-200 dark:hover:bg-slate-800")
            }`}
          >
            Tamil Voice
          </button>
          <button
            onClick={() => { setLanguage("en"); handleStop(); }}
            className={`text-[10px] font-bold px-2 py-1 rounded transition-colors cursor-pointer ${
              language === "en" 
                ? (theme === "high-contrast" ? "bg-yellow-400 text-black font-extrabold" : "bg-[#8B0000] text-white shadow-2xs")
                : (theme === "high-contrast" ? "text-yellow-305 hover:bg-yellow-400/20" : "text-stone-500 hover:bg-stone-200 dark:hover:bg-slate-800")
            }`}
          >
            English Voice
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {/* Playback Controls */}
        <div className="flex items-center gap-1.5">
          {!isPlaying ? (
            <button
              onClick={handleSpeak}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-colors ${playBtnClass}`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Listen Recital</span>
            </button>
          ) : (
            <>
              <button
                onClick={handlePauseToggle}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${pButtonClass}`}
                title={isPaused ? "Resume Recital" : "Pause Recital"}
              >
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>{isPaused ? "Resume" : "Pause"}</span>
              </button>
              <button
                onClick={handleStop}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${stopBtnClass}`}
                title="Stop Recital"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            </>
          )}
        </div>

        {/* Speed Adjustment Widget */}
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold ${subtitleClass}`}>Speed (Rate):</span>
          <select
            value={speed}
            onChange={(e) => {
              setSpeed(parseFloat(e.target.value));
              if (isPlaying && !isPaused) {
                // Restart with new rate instantly
                setTimeout(() => handleSpeak(), 150);
              }
            }}
            className={`border text-xs px-2 py-1 rounded-lg font-bold focus:ring-[#8B0000]/15 focus:outline-none ${selectClass}`}
          >
            <option value="0.75" className="bg-white dark:bg-slate-900">0.75x Slow</option>
            <option value="1.0" className="bg-white dark:bg-slate-900">1.0x Normal</option>
            <option value="1.25" className="bg-white dark:bg-slate-900">1.25x Fast</option>
            <option value="1.5" className="bg-white dark:bg-slate-900">1.5x Rapid</option>
          </select>
        </div>
      </div>
    </div>
  );
}
