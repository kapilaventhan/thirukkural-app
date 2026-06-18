import React, { useState, useEffect } from "react";
import { Award, Calendar, CheckCircle, Flame, Layers, Star, BarChart2, TrendingUp } from "lucide-react";

interface ProgressStats {
  dailyStreak: number;
  lastReadDate: string | null;
  totalReadCount: number;
  readKuralNumbers: number[];
  unlockedBadges: string[];
}

export default function ProgressAndGamification({
  selectedKuralNum,
  onKuralRead,
  theme = "light",
}: {
  selectedKuralNum?: number | null;
  onKuralRead?: (kuralNum: number) => void;
  theme?: "light" | "dark" | "high-contrast";
}) {
  const [stats, setStats] = useState<ProgressStats>({
    dailyStreak: 0,
    lastReadDate: null,
    totalReadCount: 0,
    readKuralNumbers: [],
    unlockedBadges: [],
  });

  // Load stats on mount
  useEffect(() => {
    const cached = localStorage.getItem("thirukkural_gamification_stats");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        // Ensure defaults
        setStats({
          dailyStreak: parsed.dailyStreak || 0,
          lastReadDate: parsed.lastReadDate || null,
          totalReadCount: parsed.totalReadCount || 0,
          readKuralNumbers: parsed.readKuralNumbers || [],
          unlockedBadges: parsed.unlockedBadges || [],
        });
      } catch (e) {
        console.error("Failed to parse gamification stats:", e);
      }
    } else {
      // Create initial stats
      const initial: ProgressStats = {
        dailyStreak: 1, // initialize with Day 1
        lastReadDate: new Date().toDateString(),
        totalReadCount: 0,
        readKuralNumbers: [],
        unlockedBadges: [],
      };
      localStorage.setItem("thirukkural_gamification_stats", JSON.stringify(initial));
      setStats(initial);
    }
  }, []);

  // Update read status of a Kural
  useEffect(() => {
    if (!selectedKuralNum) return;

    setStats((prev) => {
      if (prev.readKuralNumbers.includes(selectedKuralNum)) return prev;

      const updatedKurals = [...prev.readKuralNumbers, selectedKuralNum];
      const todayStr = new Date().toDateString();
      let updatedStreak = prev.dailyStreak;

      // Handle daily streak logic
      if (!prev.lastReadDate) {
        updatedStreak = 1;
      } else {
        const lastDate = new Date(prev.lastReadDate);
        const today = new Date(todayStr);
        const diffTime = Math.abs(today.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          // Read on consecutive day, increment streak
          updatedStreak += 1;
        } else if (diffDays > 1) {
          // Missed days, reset to 1
          updatedStreak = 1;
        }
      }

      // Check badge milestones
      const unlocked: string[] = [...prev.unlockedBadges];
      
      const badgeRules = [
        { id: "first_step", label: "First Step", desc: "Read your very first Kural", check: () => updatedKurals.length >= 1 },
        { id: "virtue_scholar", label: "Virtue Scholar", desc: "Read 10 Kurals in the Virtue section", check: () => updatedKurals.filter(n => n <= 380).length >= 10 },
        { id: "wealth_wizard", label: "Wealth Wizard", desc: "Read 10 Kurals in the Wealth section", check: () => updatedKurals.filter(n => n > 380 && n <= 1080).length >= 10 },
        { id: "love_patron", label: "Love Patron", desc: "Read 5 Kurals in the Love section", check: () => updatedKurals.filter(n => n > 1080).length >= 5 },
        { id: "consistency_champion", label: "Consistency Star", desc: "Reach a 3-day reading streak", check: () => updatedStreak >= 3 },
        { id: "centurion", label: "Century Reader", desc: "Read 100 Kurals total", check: () => updatedKurals.length >= 100 },
      ];

      badgeRules.forEach((rule) => {
        if (!unlocked.includes(rule.id) && rule.check()) {
          unlocked.push(rule.id);
        }
      });

      const newStats: ProgressStats = {
        dailyStreak: updatedStreak,
        lastReadDate: todayStr,
        totalReadCount: updatedKurals.length,
        readKuralNumbers: updatedKurals,
        unlockedBadges: unlocked,
      };

      localStorage.setItem("thirukkural_gamification_stats", JSON.stringify(newStats));
      if (onKuralRead) {
        onKuralRead(selectedKuralNum);
      }
      return newStats;
    });
  }, [selectedKuralNum]);

  const progressPct = ((stats.totalReadCount / 1330) * 100).toFixed(1);
  const aramRead = stats.readKuralNumbers.filter((n) => n <= 380).length;
  const porulRead = stats.readKuralNumbers.filter((n) => n > 380 && n <= 1080).length;
  const inbamRead = stats.readKuralNumbers.filter((n) => n > 1080).length;

  let containerClass = "bg-white border-stone-200 text-[#2D2A26] shadow-xs";
  let titleClass = "text-stone-800";
  let subtitleClass = "text-stone-500";
  let barBg = "bg-stone-100 border-stone-200";
  let borderClass = "border-stone-100";
  
  if (theme === "dark") {
    containerClass = "bg-slate-900 border-slate-800 text-slate-100 shadow-xl";
    titleClass = "text-white";
    subtitleClass = "text-slate-400";
    barBg = "bg-slate-800 border-slate-700";
    borderClass = "border-slate-800";
  } else if (theme === "high-contrast") {
    containerClass = "bg-black border-yellow-400 text-yellow-300 shadow-none";
    titleClass = "text-yellow-300";
    subtitleClass = "text-yellow-400";
    barBg = "bg-black border-yellow-400";
    borderClass = "border-yellow-405";
  }

  return (
    <div className={`rounded-2xl border p-5 space-y-6 ${containerClass}`}>
      {/* 1. Title */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h3 className={`font-display font-bold text-sm ${titleClass}`}>Your Study Progress & Streaks</h3>
        </div>
      </div>

      {/* 2. Streak Badge */}
      <div className="flex">
        <div 
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${
            theme === "dark" 
              ? "bg-amber-400/10 border border-amber-400/20 text-amber-305" 
              : theme === "high-contrast" 
              ? "bg-black border border-yellow-400 text-yellow-350" 
              : "bg-amber-50 border border-amber-200/50 text-amber-850"
          }`}
          title="Daily reading streak"
        >
          <Flame className="w-4 h-4 text-amber-600 fill-amber-500 animate-bounce" />
          <span>{stats.dailyStreak} Day Streak</span>
        </div>
      </div>

      {/* 3. Overall Progress + 4. Progress Bar + 5. Description */}
      <div className="space-y-3">
        {/* Overall Progress */}
        <div className="flex justify-between items-center text-xs font-bold">
          <span className={theme === "dark" ? "text-slate-300" : theme === "high-contrast" ? "text-yellow-300" : "text-stone-605"}>Overall Path Completion</span>
          <span className={theme === "dark" ? "text-amber-400" : theme === "high-contrast" ? "text-yellow-300" : "text-blue-600 dark:text-blue-400"}>
            {stats.totalReadCount} / 1,330 Kurals ({progressPct}%)
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className={`w-full h-3.5 rounded-full overflow-hidden border ${barBg}`}>
          <div 
            className="bg-gradient-to-r from-blue-600 to-blue-505 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.max(1, parseFloat(progressPct))}%` }}
          />
        </div>

        {/* Description */}
        <p className={`text-[10px] font-semibold leading-relaxed ${subtitleClass}`}>
          To reach enlightenment and sage levels, master all 133 Chapters!
        </p>
      </div>

      {/* 6. Aram Card, Porul Card, Inbam Card (Stacked cards to completely prevent any text overlap or collision) */}
      <div className="space-y-2.5">
        <h4 className={`text-[10px] uppercase font-bold tracking-widest ${subtitleClass}`}>Progress by Class</h4>
        
        <div className="flex flex-col gap-2.5">
          {/* Aram Card */}
          <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
            theme === "dark" 
              ? "bg-emerald-950/20 border border-emerald-900 text-emerald-300" 
              : theme === "high-contrast" 
              ? "bg-black border border-yellow-400 text-yellow-300" 
              : "bg-emerald-50/50 border border-emerald-100 text-emerald-800"
          }`}>
            <div className="flex items-center gap-2">
              <span className="text-sm">⚖️</span>
              <span className="text-xs font-bold font-sans">Aram (Virtue)</span>
            </div>
            <span className="text-xs font-bold font-mono">{aramRead} / 380</span>
          </div>

          {/* Porul Card */}
          <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
            theme === "dark" 
              ? "bg-amber-955/20 border border-amber-900 text-amber-305" 
              : theme === "high-contrast" 
              ? "bg-black border border-yellow-400 text-yellow-300" 
              : "bg-amber-50/50 border border-amber-100/70 text-amber-900"
          }`}>
            <div className="flex items-center gap-2">
              <span className="text-sm">🏺</span>
              <span className="text-xs font-bold font-sans">Porul (Wealth)</span>
            </div>
            <span className="text-xs font-bold font-mono">{porulRead} / 700</span>
          </div>

          {/* Inbam Card */}
          <div className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
            theme === "dark" 
              ? "bg-rose-955/20 border border-rose-900 text-rose-300" 
              : theme === "high-contrast" 
              ? "bg-black border border-yellow-400 text-yellow-300" 
              : "bg-rose-50/50 border border-rose-100 text-rose-800"
          }`}>
            <div className="flex items-center gap-2">
              <span className="text-sm">💖</span>
              <span className="text-xs font-bold font-sans">Inbam (Love)</span>
            </div>
            <span className="text-xs font-bold font-mono">{inbamRead} / 250</span>
          </div>
        </div>
      </div>

      {/* 7. Achievements section */}
      <div className={`space-y-3 pt-3 border-t ${borderClass}`}>
        <h4 className={`text-[10px] uppercase font-bold tracking-widest ${subtitleClass}`}>Unlocked Achievements</h4>
        
        {stats.unlockedBadges.length === 0 ? (
          <div className={`text-center py-4 rounded-xl border border-dashed ${
            theme === "dark" 
              ? "bg-slate-950/40 border-slate-800" 
              : theme === "high-contrast" 
              ? "bg-black border-yellow-400" 
              : "bg-stone-50 border-stone-200"
          }`}>
            <Star className={`w-4 h-4 mx-auto mb-1 animate-pulse ${theme === "dark" ? "text-slate-700" : theme === "high-contrast" ? "text-yellow-400" : "text-stone-300"}`} />
            <p className={`text-[11px] font-medium ${subtitleClass}`}>No badges unlocked yet. Start reading Kurals!</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {stats.unlockedBadges.map((badgeId) => {
              const details: Record<string, { label: string, color: string, icon: string }> = {
                first_step: { label: "First Step", color: "bg-teal-50 border-teal-200 text-teal-800", icon: "🌱" },
                virtue_scholar: { label: "Virtue Scholar", color: "bg-emerald-50 border-emerald-200 text-emerald-800", icon: "⚖️" },
                wealth_wizard: { label: "Wealth Wizard", color: "bg-amber-50 border-amber-200 text-amber-800", icon: "🏺" },
                love_patron: { label: "Love Patron", color: "bg-rose-50 border-rose-200 text-rose-800", icon: "💖" },
                consistency_champion: { label: "Consistency Star", color: "bg-indigo-50 border-indigo-200 text-indigo-800", icon: "⚡" },
                centurion: { label: "Century Sage", color: "bg-purple-50 border-purple-200 text-purple-800", icon: "🏆" },
              };

              const d = details[badgeId] || { label: badgeId, color: "bg-stone-50 border-stone-200 text-stone-700", icon: "🏅" };

              return (
                <div 
                  key={badgeId}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg border shadow-3xs cursor-default ${
                    theme === "high-contrast" 
                      ? "bg-black border-yellow-400 text-yellow-300" 
                      : theme === "dark"
                      ? "bg-slate-800 border-slate-700 text-slate-200"
                      : d.color
                  } animate-fade-in`}
                >
                  <span className="text-sm shrink-0 select-none">{d.icon}</span>
                  <span>{d.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
