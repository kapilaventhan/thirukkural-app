import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Sparkles,
  Globe,
  Award,
  Heart,
  BookOpen,
  ChevronRight,
  Languages,
  BookMarked,
  X,
  FileText,
  Check,
  Loader2,
  Calendar,
  Layers,
  ArrowRight,
  Sun,
  Moon,
  Contrast,
  Sliders,
  Type as FontIcon,
  Mic,
  MicOff,
  Sparkle,
  Copy,
  Printer,
  History,
  RotateCcw,
  CheckCircle,
  Volume2,
  MessageCircle,
  HelpCircle
} from "lucide-react";
import { Chapter, Kural, DetailedKural } from "./types";
import ProgressAndGamification from "./components/ProgressAndGamification";
import AudioPlayer from "./components/AudioPlayer";
import AiChatAssistant from "./components/AiChatAssistant";
import KuralImageExporter from "./components/KuralImageExporter";
import KuralNotes from "./components/KuralNotes";

const AVAILABLE_LANGUAGES = [
  { code: "Tamil", name: "தமிழ் (Tamil)", flag: "🇮🇳" },
  { code: "English", name: "English", flag: "🇺🇸" },
  { code: "Hindi", name: "हिन्दी (Hindi)", flag: "🇮🇳" },
  { code: "Sanskrit", name: "संस्कृतम् (Sanskrit)", flag: "🇮🇳" },
  { code: "French", name: "Français (French)", flag: "🇫🇷" },
  { code: "Spanish", name: "Español (Spanish)", flag: "🇪🇸" },
  { code: "German", name: "Deutsch (German)", flag: "🇩🇪" }
];

export default function App() {
  // Global & Theme States
  const [theme, setTheme] = useState<"light" | "dark" | "high-contrast">("light");
  const [fontSize, setFontSize] = useState<"sm" | "normal" | "lg" | "xl">("normal");
  const [fontFamily, setFontFamily] = useState<"sans" | "serif">("sans");
  const [readingColumn, setReadingColumn] = useState<"bilingual" | "tamil" | "english">("bilingual");

  // Sidebar chapter indices
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chaptersLoading, setChaptersLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<"All" | "Virtue" | "Wealth" | "Love">("All");
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [apiKeysSet, setApiKeysSet] = useState<boolean>(true);

  // Active loaded chapter
  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);
  const [chapterData, setChapterData] = useState<{ chapter: Chapter; kurals: Kural[] } | null>(null);
  const [chapterLoading, setChapterLoading] = useState(false);

  // Search variables
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<{
    type: "number" | "semantic";
    kuralNumber?: number;
    matches?: { number: number; line1: string; line2: string; translation: string; relevance: string }[];
  } | null>(null);

  // Search History & Voice
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Favorites & Bookmarks
  const [favorites, setFavorites] = useState<number[]>([]);
  const [favoriteKuralsData, setFavoriteKuralsData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"browse" | "bookmarks" | "assistant">("browse");

  // Detailed modal deep-dive variables
  const [selectedKuralNum, setSelectedKuralNum] = useState<number | null>(null);
  const [detailedKural, setDetailedKural] = useState<DetailedKural | null>(null);
  const [detailedKuralLoading, setDetailedKuralLoading] = useState(false);
  const [selectedLangs, setSelectedLangs] = useState<string[]>(["Tamil", "English", "Hindi"]);

  // Calculate static "Daily Kural" based on current date
  const [dailyKural, setDailyKural] = useState<{ number: number; line1: string; line2: string; translation: string } | null>(null);

  // Load baseline configs
  useEffect(() => {
    // 1. Initial theme load
    const cachedTheme = localStorage.getItem("kural_theme") as any;
    if (cachedTheme) {
      setTheme(cachedTheme);
    }

    // 2. Initial speech recognition setup
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "ta-IN"; // Default to Tamil dictation

      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        if (transcript) {
          setSearchQuery(transcript);
        }
      };
      recognitionRef.current = rec;
    }

    // 3. Load search history
    const cachedHistory = localStorage.getItem("kural_search_history");
    if (cachedHistory) {
      try {
        setSearchHistory(JSON.parse(cachedHistory));
      } catch (e) {}
    }

    // 4. Load favorites
    const cachedFavs = localStorage.getItem("kural_favorites");
    if (cachedFavs) {
      try {
        setFavorites(JSON.parse(cachedFavs));
      } catch (e) {}
    }

    // 5. Build/Fetch Daily Kural
    async function loadDailyKural() {
      try {
        const daySeed = new Date().getDate() + new Date().getMonth() * 31;
        const index = 1 + (daySeed * 7) % 1330;
        const res = await fetch(`/api/kural/${index}`);
        const data = await res.json();
        if (data.success && data.kural) {
          setDailyKural({
            number: index,
            line1: data.kural.line1,
            line2: data.kural.line2,
            translation: data.kural.translations["English"] || data.kural.transliteration
          });
        }
      } catch (e) {
        // static fallback daily kural if offline
        setDailyKural({
          number: 1,
          line1: "அகர முதல எழுத்தெல்லாம் ஆதி",
          line2: "பகவன் முதற்றே உலகு.",
          translation: "A, as its first of letters, every speech maintains; The Primal Deity is first through all the world's domains."
        });
      }
    }
    loadDailyKural();
  }, []);

  // Sync favorites in-memory values with server-data for print
  useEffect(() => {
    if (activeTab !== "bookmarks") return;

    async function loadFavoritesDetails() {
      const loaded: any[] = [];
      for (const num of favorites) {
        try {
          const res = await fetch(`/api/kural/${num}`);
          const data = await res.json();
          if (data.success && data.kural) {
            loaded.push(data.kural);
          }
        } catch (e) {}
      }
      setFavoriteKuralsData(loaded);
    }

    if (favorites.length > 0) {
      loadFavoritesDetails();
    } else {
      setFavoriteKuralsData([]);
    }
  }, [favorites, activeTab]);

  // Read backend variables
  useEffect(() => {
    async function checkApiKeys() {
      try {
        const res = await fetch("/api/health");
        const data = await res.json();
        if (data && typeof data.apiKeysSet === "boolean") {
          setApiKeysSet(data.apiKeysSet);
        }
      } catch (err) {
        console.error("Health check failed:", err);
      }
    }
    async function loadChapters() {
      try {
        setChaptersLoading(true);
        const res = await fetch("/api/chapters");
        const data = await res.json();
        if (data.success && data.chapters) {
          setChapters(data.chapters);
        }
      } catch (err) {
        console.error("Failed to load chapters:", err);
      } finally {
        setChaptersLoading(false);
      }
    }
    checkApiKeys();
    loadChapters();
  }, []);

  // Fetch Kurals when selected chapter changes
  useEffect(() => {
    if (!selectedChapterId) return;
    
    async function loadChapterKurals() {
      try {
        setChapterLoading(true);
        const res = await fetch(`/api/athigaram/${selectedChapterId}`);
        const data = await res.json();
        if (data.success) {
          setChapterData({ chapter: data.chapter, kurals: data.kurals });
          setSearchResults(null);
        }
      } catch (err) {
        console.error("Failed to load chapter kurals:", err);
      } finally {
        setChapterLoading(false);
      }
    }
    
    loadChapterKurals();
  }, [selectedChapterId]);

  // Fetch Kural Deep Dive when number or active languages change
  useEffect(() => {
    if (!selectedKuralNum) return;

    async function loadKuralDetails() {
      try {
        setDetailedKuralLoading(true);
        const langQuery = selectedLangs.join(",");
        const res = await fetch(`/api/kural/${selectedKuralNum}?langs=${langQuery}`);
        const data = await res.json();
        if (data.success) {
          setDetailedKural(data.kural);
        }
      } catch (err) {
        console.error("Failed to load detailed kural:", err);
      } finally {
        setDetailedKuralLoading(false);
      }
    }

    loadKuralDetails();
  }, [selectedKuralNum, selectedLangs]);

  // Execute Search Box
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const queryStr = searchQuery.trim();
    if (!queryStr) return;

    // Trigger history log
    const updatedHistory = [queryStr, ...searchHistory.filter((h) => h !== queryStr)].slice(0, 8);
    setSearchHistory(updatedHistory);
    localStorage.setItem("kural_search_history", JSON.stringify(updatedHistory));

    try {
      setSearchLoading(true);
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryStr }),
      });
      const data = await res.json();
      if (data.success) {
        setSearchResults(data);
        if (data.type === "number" && data.kuralNumber) {
          setSelectedKuralNum(data.kuralNumber);
        }
      }
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectHistory = (historyItem: string) => {
    setSearchQuery(historyItem);
    setTimeout(() => {
      const searchButton = document.getElementById("search-button-id");
      searchButton?.click();
    }, 100);
  };

  const handleClearHistory = () => {
    setSearchHistory([]);
    localStorage.setItem("kural_search_history", JSON.stringify([]));
  };

  const toggleFavorite = (kId: number) => {
    let updated: number[];
    if (favorites.includes(kId)) {
      updated = favorites.filter((id) => id !== kId);
    } else {
      updated = [...favorites, kId];
    }
    setFavorites(updated);
    localStorage.setItem("kural_favorites", JSON.stringify(updated));
  };

  const handleVoiceSearch = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please use Chrome/Edge.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const loadRandomKural = () => {
    const randomNum = Math.floor(Math.random() * 1330) + 1;
    setSelectedKuralNum(randomNum);
  };

  const changeTheme = (newTheme: "light" | "dark" | "high-contrast") => {
    setTheme(newTheme);
    localStorage.setItem("kural_theme", newTheme);
  };

  const handlePrintFavorites = () => {
    window.print();
  };

  // Filter Chapters
  const filteredChapters = chapters.filter((c) => {
    const matchesSection =
      activeSection === "All" || c.section === activeSection;
    const cleanSearch = sidebarSearch.toLowerCase().trim();
    const matchesSearch =
      c.id.toString() === cleanSearch ||
      c.name.toLowerCase().includes(cleanSearch) ||
      c.transliteration.toLowerCase().includes(cleanSearch) ||
      c.translation.toLowerCase().includes(cleanSearch);
    return matchesSection && matchesSearch;
  });

  const toggleLanguageOption = (langCode: string) => {
    if (selectedLangs.includes(langCode)) {
      if (selectedLangs.length > 1) {
        setSelectedLangs(selectedLangs.filter((l) => l !== langCode));
      }
    } else {
      setSelectedLangs([...selectedLangs, langCode]);
    }
  };

  const goNextChapter = () => {
    if (selectedChapterId < 133) setSelectedChapterId((prev) => prev + 1);
  };
  const goPrevChapter = () => {
    if (selectedChapterId > 1) setSelectedChapterId((prev) => prev - 1);
  };

  // Map font scaling classes for Kural Text (24px - 30px is recommended)
  const kuralMultiplierClass = 
    fontSize === "sm" ? "text-xl md:text-2xl font-bold" : 
    fontSize === "normal" ? "text-[24px] md:text-[30px] font-bold" : 
    fontSize === "lg" ? "text-3xl md:text-4xl font-bold" : 
    "text-4xl md:text-5xl font-extrabold";

  // Map font scaling classes for Meaning/Commentary (18px - 20px is recommended)
  const meaningMultiplierClass = 
    fontSize === "sm" ? "text-sm md:text-base font-semibold" : 
    fontSize === "normal" ? "text-[18px] md:text-[20px] font-semibold" : 
    fontSize === "lg" ? "text-xl md:text-2xl font-semibold" : 
    "text-2xl md:text-3xl font-bold";

  const fontStyleClass = fontFamily === "serif" ? "font-serif" : "font-sans";

  // Build responsive container theme styles
  let themeBg = "bg-white text-[#111827] selection:bg-[#2563EB]/10";
  let componentCard = "bg-white border text-[#111827] border-stone-200/80";
  let mainTitle = "text-[#1E3A8A]";
  let subtitle = "text-[#374151]";
  let activeChapterColor = "bg-[#2563EB] text-white border-[#2563EB]";
  let primaryBtn = "bg-[#2563EB] hover:bg-[#1d4ed8] text-white";
  let fontColorKural = "text-[#111827]";
  let fontColorMeaning = "text-[#374151]";
  let headingColorClass = "text-[#1E3A8A]";
  let accentText = "text-[#2563EB]";
  let accentBg = "bg-[#2563EB]/5";
  let accentBorder = "border-[#2563EB]/10";

  if (theme === "dark") {
    themeBg = "bg-[#121212] text-[#F9FAFB] selection:bg-[#3B82F6]/20";
    componentCard = "bg-[#1f1f1f] border border-stone-800 text-[#F9FAFB] shadow-xl";
    mainTitle = "text-[#60A5FA]";
    subtitle = "text-[#D1D5DB]";
    activeChapterColor = "bg-[#3B82F6] text-white border-slate-650";
    primaryBtn = "bg-[#3B82F6] hover:bg-[#2563EB] text-white";
    fontColorKural = "text-[#F9FAFB]";
    fontColorMeaning = "text-[#D1D5DB]";
    headingColorClass = "text-[#60A5FA]";
    accentText = "text-[#3B82F6]";
    accentBg = "bg-[#3B82F6]/10";
    accentBorder = "border-[#3B82F6]/20";
  } else if (theme === "high-contrast") {
    themeBg = "bg-black text-yellow-300 selection:bg-yellow-400/40";
    componentCard = "bg-black border border-yellow-400 text-yellow-300 shadow-none";
    mainTitle = "text-yellow-300";
    subtitle = "text-yellow-400";
    activeChapterColor = "bg-yellow-300 text-black border-yellow-300";
    primaryBtn = "bg-yellow-300 hover:bg-yellow-400 text-black font-extrabold";
    fontColorKural = "text-yellow-300";
    fontColorMeaning = "text-yellow-400";
    headingColorClass = "text-yellow-300";
    accentText = "text-yellow-300";
    accentBg = "bg-yellow-400/20";
    accentBorder = "border-yellow-400/40";
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${themeBg}`}>
      
      {/* Top Navbar Header */}
      <header id="header-brand-id" className={`border-b sticky top-0 z-45 px-4 py-3 shadow-xs ${
        theme === "dark" 
          ? "bg-slate-900/90 border-slate-800" 
          : theme === "high-contrast" 
          ? "bg-black border-yellow-400" 
          : "bg-white border-stone-200"
      } backdrop-blur-md`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Brand logo container */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#2563EB] dark:bg-[#3B82F6] border-2 border-stone-200 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm shrink-0 select-none">
              திரு
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-display font-bold tracking-tight">Thirukkural Sage Suite</h1>
                <span className={`${accentBg} ${accentText} text-[9px] font-bold px-2 py-0.5 rounded-full border ${accentBorder}`}>
                  Dual-Genuity v2.1
                </span>
              </div>
              <p className="text-[10px] text-stone-400 font-medium">அறத்துப்பால், பொருட்பால், இன்பத்துப்பால் — Classical Value Platform</p>
            </div>
          </div>

          {/* Quick preference toolbar */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            
            {/* Tab Swappers */}
            <div className="flex bg-stone-100 dark:bg-slate-800 p-0.5 rounded-lg border border-stone-200 dark:border-slate-700 font-bold text-[11px]">
              <button
                onClick={() => setActiveTab("browse")}
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                  activeTab === "browse" 
                    ? `${primaryBtn} shadow-2xs` 
                    : "text-stone-605 dark:text-stone-300 hover:text-stone-900"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Browse Library</span>
              </button>
              <button
                onClick={() => setActiveTab("bookmarks")}
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                  activeTab === "bookmarks" 
                    ? `${primaryBtn} shadow-2xs` 
                    : "text-stone-605 dark:text-stone-300 hover:text-stone-900"
                }`}
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span>Saved ({favorites.length})</span>
              </button>
              <button
                onClick={() => setActiveTab("assistant")}
                className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1 cursor-pointer ${
                  activeTab === "assistant" 
                    ? `${primaryBtn} shadow-2xs` 
                    : "text-stone-605 dark:text-stone-300 hover:text-stone-900"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>AI Chat Guru</span>
              </button>
            </div>

            {/* Print button if on bookmarks tab */}
            {activeTab === "bookmarks" && favorites.length > 0 && (
              <button
                onClick={handlePrintFavorites}
                className="bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-700 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer shadow-3xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Bookmarks (PDF)</span>
              </button>
            )}

            {/* Realtime theme switcher */}
            <div className="flex border border-stone-200 dark:border-slate-700 rounded-lg p-0.5 bg-stone-50 dark:bg-slate-900 shrink-0">
              <button
                onClick={() => changeTheme("light")}
                className={`p-1 rounded-sm transition-colors cursor-pointer ${
                  theme === "light" ? "bg-[#2563EB] text-white" : "text-stone-500 animate-pulse-subtle"
                }`}
                title="Light Day Mode"
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => changeTheme("dark")}
                className={`p-1 rounded-sm transition-colors cursor-pointer ${
                  theme === "dark" ? "bg-[#3B82F6] text-white" : "text-stone-500"
                }`}
                title="Twilight Dark Mode"
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => changeTheme("high-contrast")}
                className={`p-1 rounded-sm transition-colors cursor-pointer ${
                  theme === "high-contrast" ? "bg-yellow-300 text-black font-bold" : "text-stone-500"
                }`}
                title="Visually Impaired High Contrast"
              >
                <Contrast className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Structural Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row relative">
        
        {/* SIDEBAR CHAPTERS SELECTOR (Browsing mode only) */}
        {activeTab === "browse" && (
          <aside id="sidebar-chapters-id" className={`w-full lg:w-80 lg:border-r overflow-y-auto lg:max-h-[calc(100vh-62px)] flex flex-col shrink-0 ${
            theme === "dark" 
              ? "border-slate-800 bg-slate-900/40" 
              : theme === "high-contrast" 
              ? "border-yellow-400 bg-black" 
              : "border-stone-200 bg-stone-50/50"
          }`}>
            
            {/* Subdivision Filters and Search Chapter bar */}
            <div className="p-3 border-b border-stone-200/60 dark:border-slate-800 space-y-3">
              <div>
                <span className={`text-[10px] uppercase font-extrabold tracking-widest ${accentText}`}>Chapters Classification</span>
                <div className="grid grid-cols-4 gap-1 mt-1.5">
                  {(["All", "Virtue", "Wealth", "Love"] as const).map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setActiveSection(sec)}
                      className={`text-[10px] font-bold py-1.5 px-0.5 rounded-md transition-all cursor-pointer text-center border ${
                        activeSection === sec
                          ? `${primaryBtn} shadow-sm font-extrabold`
                          : "bg-transparent text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 border-stone-200 dark:border-slate-700"
                      }`}
                    >
                      {sec === "All" ? "All" : sec === "Virtue" ? "Aram" : sec === "Wealth" ? "Porul" : "Inbam"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sidebar Search chapter box */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-stone-400" />
                <input
                  type="text"
                  value={sidebarSearch}
                  onChange={(e) => setSidebarSearch(e.target.value)}
                  placeholder="Filter chapters by index or name..."
                  className={`w-full pl-8.5 pr-8 py-1.5 rounded-lg text-xs font-medium focus:ring-1 focus:ring-blue-500/15 focus:outline-none focus:bg-white dark:focus:bg-slate-950 text-stone-700 dark:text-slate-200 placeholder:text-stone-400 border border-stone-200 dark:border-slate-700`}
                />
                {sidebarSearch && (
                  <button
                    onClick={() => setSidebarSearch("")}
                    className="absolute right-2.5 top-2.5 text-stone-400 hover:text-stone-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Rendered Chapters map */}
            <div className="p-2.5 space-y-1">
              {chaptersLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-stone-400">
                  <Loader2 className="w-5 h-5 animate-spin mb-2 text-stone-500" />
                  <p className="text-[11px] font-medium">Accessing Chapters Scribe...</p>
                </div>
              ) : filteredChapters.length === 0 ? (
                <div className="text-center py-10 text-xs text-stone-400 font-medium">
                  No matching chapters (Athigaram) found in this category.
                </div>
              ) : (
                filteredChapters.map((c) => {
                  const isActive = selectedChapterId === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedChapterId(c.id)}
                      className={`w-full text-left p-2 rounded-lg transition-all flex items-start gap-2 border cursor-pointer hover:border-blue-500/40 ${
                        isActive
                           ? activeChapterColor
                           : "bg-transparent border-transparent"
                      }`}
                    >
                      <span className={`font-mono text-[10px] font-black w-6 h-6 flex items-center justify-center rounded shrink-0 select-none ${
                        isActive ? `${primaryBtn}` : "bg-stone-200/60 dark:bg-slate-800 text-stone-600 dark:text-stone-400"
                      }`}>
                        {String(c.id).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs truncate tracking-tight">{c.transliteration}</span>
                          <span className={`text-[8px] font-bold px-1 rounded-sm border ${
                            c.section === "Virtue"
                              ? "bg-slate-105 text-stone-700 border-stone-200"
                              : c.section === "Wealth"
                              ? "bg-amber-50 text-amber-900 border-amber-200/50"
                              : "bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/20"
                          }`}>
                            {c.section === "Virtue" ? "Aram" : c.section === "Wealth" ? "Porul" : "Inbam"}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] mt-0.5 truncate text-stone-400 dark:text-stone-500">
                          <span>{c.name}</span>
                          <span className="italic block max-w-[100px] truncate">{c.translation}</span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Progress Gamifier integration */}
            <div className="p-3 mt-8 border-t border-stone-200/60 dark:border-slate-800">
              <ProgressAndGamification selectedKuralNum={selectedKuralNum} theme={theme} />
            </div>

          </aside>
        )}

        {/* COMPREHENSIVE VIEWPORT CONTAINER */}
        <main className={`flex-1 p-4 lg:p-6 flex flex-col gap-6 overflow-y-auto lg:max-h-[calc(100vh-62px)] select-text`}>
          
          {/* Active Tab: browse */}
          {activeTab === "browse" && (
            <div className="space-y-6">
              
              {/* Daily Kural Inspiration card banner */}
               {dailyKural && (
                <div className={`p-4 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden bg-gradient-to-r ${
                  theme === "dark" 
                    ? "from-[#1f1f1f] to-[#121212] border-stone-800 text-[#F9FAFB]" 
                    : theme === "high-contrast" 
                    ? "from-black to-black border-yellow-400 text-yellow-300" 
                    : "from-[#2563EB]/5 via-white to-white border-stone-200"
                } shadow-sm`}>
                  
                  <div className="absolute left-0 top-0 w-1.5 h-full bg-[#2563EB] dark:bg-[#3B82F6]" />
                  
                  <div className="space-y-2 flex-1 md:pr-4">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500 fill-amber-300 animate-pulse" />
                      <span className={`text-[10px] font-extrabold uppercase tracking-widest ${accentText}`}>DAILY INSPIRATION KURAL - NO. {dailyKural.number}</span>
                    </div>
                    <div className="font-serif">
                      <p className="text-xl font-bold tracking-wide italic leading-relaxed text-[#111827] dark:text-[#F9FAFB]">"{dailyKural.line1}"</p>
                      <p className="text-xl font-bold tracking-wide italic leading-relaxed pl-6 mt-0.5 text-[#111827] dark:text-[#F9FAFB]">"{dailyKural.line2}"</p>
                    </div>
                    <p className="text-sm text-[#374151] dark:text-[#D1D5DB] leading-relaxed italic mt-1 font-medium">"{dailyKural.translation}"</p>
                  </div>
 
                  <div className="flex gap-2 self-start md:self-center shrink-0">
                    <button
                      onClick={() => setSelectedKuralNum(dailyKural.number)}
                      className={`${primaryBtn} px-3.5 py-2 rounded-xl font-bold text-xs cursor-pointer shadow-3xs flex items-center gap-1 transition-colors`}
                    >
                      <span>Study Today's Kural</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={loadRandomKural}
                      className="bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-100 text-[#374151] px-3 py-2 rounded-xl font-bold text-xs cursor-pointer shadow-3xs border border-stone-200 dark:border-slate-700"
                    >
                      🎲 Surprise Kural
                    </button>
                  </div>
                </div>
              )}
 
              {/* UNIFIED CORE SEARCH SECTIONS */}
              <section className={`${componentCard} rounded-2xl p-4 md:p-5 relative overflow-hidden`} id="search-card-container">
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2">
                    <Sliders className={`w-4.5 h-4.5 ${accentText}`} />
                    <h2 className={`text-sm font-display font-bold ${accentText}`}>Dynamic Substring Search & Grounding</h2>
                  </div>
                  
                  {/* Speech Dictation active badge */}
                  {isListening && (
                    <span className="bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full animate-pulse flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white block shrink-0" />
                      <span>Listening Voice...</span>
                    </span>
                  )}
                </div>
 
                <form onSubmit={handleSearch} className="flex gap-2 relative">
                  <div className="relative flex-1">
                    <Search className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-stone-400" />
                    <input
                      type="text"
                      id="search-input-id"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Type a verse, Kural number (1 to 1330), or concept (friendship, truth, ஒழுக்கம்)..."
                      className="w-full pl-10 pr-10 py-3.5 bg-stone-50 dark:bg-slate-950 border border-stone-200 dark:border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/15 rounded-xl font-medium text-sm focus:outline-none focus:bg-white text-stone-700 dark:text-slate-100"
                    />
                    
                    {/* Voice mic dictation trigger */}
                    <button
                      type="button"
                      onClick={handleVoiceSearch}
                      className={`absolute right-3 top-3.5 p-1 rounded-md transition-colors cursor-pointer ${
                        isListening ? "text-red-500 bg-red-500/10" : "text-stone-400 hover:text-blue-600 dark:hover:text-blue-400"
                      }`}
                      title="Voice speech search (Tamil/English)"
                    >
                      {isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
                    </button>
                  </div>

                  <button
                    type="submit"
                    id="search-button-id"
                    disabled={searchLoading}
                    className={`${primaryBtn} px-5 py-3.5 rounded-xl font-bold text-sm transition-all flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer shadow-sm font-display`}
                  >
                    {searchLoading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <span>Search</span>}
                  </button>
                </form>

                {/* Search History Row */}
                {searchHistory.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mt-3.5 text-[11px] font-medium text-stone-400">
                    <div className="flex items-center gap-1 shrink-0 text-stone-500">
                      <History className="w-3.5 h-3.5" />
                      <span>Recent Searches:</span>
                    </div>
                    {searchHistory.map((item, i) => (
                      <button
                        key={i}
                        onClick={() => handleSelectHistory(item)}
                        className="bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-stone-300 hover:text-stone-900 px-2.5 py-1 rounded-md border border-stone-200 dark:border-slate-700 cursor-pointer text-[10px]"
                      >
                        {item}
                      </button>
                    ))}
                    <button
                      onClick={handleClearHistory}
                      className={`${accentText} hover:underline cursor-pointer text-[10px] font-bold italic`}
                    >
                      Clear History
                    </button>
                  </div>
                )}
                
                {/* Search Hot Category tagging suggestions */}
                <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] text-stone-400">
                  <span className="font-bold text-stone-500 dark:text-stone-400">Popular labels:</span>
                  {["Friendship", "Virtue of Truth", "Diligence", "அன்பு", "கல்வி"].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSearchQuery(tag);
                        setTimeout(() => document.getElementById("search-button-id")?.click(), 100);
                      }}
                      className="bg-stone-50 hover:bg-stone-100 border border-stone-200/50 dark:bg-slate-900 dark:border-slate-800 dark:hover:bg-slate-800 text-stone-500 dark:text-stone-400 px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </section>

              {/* DYNAMIC COMPILER: SEARCH RESULTS PANEL OR ACTIVE CHAPTER LIST */}
              <AnimatePresence mode="wait">
                {searchResults ? (
                  
                  /* SEARCH RESULTS SHEET CONTAINER */
                  <motion.section
                    key="search-cards"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className={`${componentCard} rounded-2xl p-5 md:p-6 space-y-4`}
                  >
                    <div className="flex items-center justify-between border-b border-stone-100 dark:border-slate-800 pb-3">
                      <div>
                        <h3 className="text-sm font-display font-bold">
                          Search Results for "{searchQuery}"
                        </h3>
                        <p className="text-[10px] text-stone-400 mt-0.5">
                          Fuzzy match algorithm loaded. Displays index numbers, verse text, and English translations.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setSearchResults(null);
                          setSearchQuery("");
                        }}
                        className="bg-stone-100 dark:bg-slate-800 text-stone-500 p-1.5 rounded-lg hover:text-stone-800 cursor-pointer transition-colors border border-stone-200 dark:border-slate-700"
                        title="Close results"
                      >
                        <X className="w-4.5 h-4.5" />
                      </button>
                    </div>

                    {/* Matched couplets iteration */}
                    {searchResults.matches && (
                      <div className="space-y-3.5">
                        {searchResults.matches.length === 0 ? (
                          
                          /* EMPTY results display */
                          <div className="text-center py-10 space-y-2.5">
                            <span className="text-4xl block select-none">🔍</span>
                            <h4 className="font-display font-medium text-sm text-stone-800 dark:text-stone-200">No Results Found</h4>
                            <p className="text-xs text-stone-400 max-w-sm mx-auto leading-relaxed">
                              We couldn't locate any Thirukkurals matching that exact query. Please try searching for a different keyword, Kural number, or Tamil phrase.
                            </p>
                            <button
                              onClick={() => {
                                setSearchResults(null);
                                setSearchQuery("");
                              }}
                              className={`${primaryBtn} hover:bg-opacity-90 text-stone-100 font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors shadow-3xs inline-flex items-center gap-1`}
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Clear Search Query</span>
                            </button>
                          </div>
                        ) : (
                          searchResults.matches.map((match) => (
                            <div
                              key={match.number}
                              className={`transition-all hover:scale-[1.005] flex flex-col md:flex-row md:items-center justify-between gap-5 group ${componentCard}`}
                            >
                              <div className="space-y-3.5 flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[10px] font-black bg-stone-900 dark:bg-slate-800 border border-stone-700 dark:border-slate-800 text-white px-2.5 py-1 rounded shadow-sm select-none">
                                    Kural {match.number}
                                  </span>
                                  <span className={`text-[9px] font-bold uppercase tracking-widest ${accentText}`}>
                                    CHAPTER {Math.floor((match.number - 1) / 10) + 1}
                                  </span>
                                </div>
                                <div className={`font-serif ${kuralMultiplierClass} leading-relaxed ${fontColorKural} font-display`}>
                                  <p className="font-bold">{match.line1}</p>
                                  <p className="pl-12 md:pl-20 mt-1">{match.line2}</p>
                                </div>
                                <p className={`italic ${meaningMultiplierClass} ${fontColorMeaning} leading-relaxed border-l-2 border-stone-200 dark:border-stone-700 pl-4 mt-2`}>
                                  "{match.translation}"
                                </p>
                                <p className={`text-xs ${accentText} ${accentBg} p-3 rounded-lg border ${accentBorder} mt-2 leading-relaxed font-semibold`}>
                                  <strong>Morals:</strong> {match.relevance}
                                </p>
                              </div>

                              <div className="flex gap-2 self-start md:self-center shrink-0">
                                <button
                                  onClick={() => setSelectedKuralNum(match.number)}
                                  className={`${primaryBtn} font-bold text-[11px] py-2 px-4 rounded-lg shrink-0 transition-colors cursor-pointer flex items-center gap-1.5`}
                                >
                                  <span>Deep Analysis</span>
                                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                                <button
                                  onClick={() => toggleFavorite(match.number)}
                                  className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                                    favorites.includes(match.number)
                                      ? "bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950 dark:border-rose-900 dark:text-rose-400"
                                      : "bg-white border-stone-200 text-stone-400 dark:bg-slate-900 dark:border-slate-800"
                                  }`}
                                  title="Add/Remove favorite"
                                >
                                  <Heart className={`w-4 h-4 ${favorites.includes(match.number) ? "fill-current text-rose-500" : ""}`} />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </motion.section>
                  
                ) : (
                  
                  /* CORE BROWSER VIEW FOR DECLARED SECTIONS */
                  <motion.section
                    key="active-chapter"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="space-y-5"
                  >
                    
                    {/* Active Chapter Header details */}
                    {chapterData && (
                      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-stone-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
                        
                        <div className="absolute left-0 top-0 w-2 h-full bg-[#2563EB] dark:bg-[#3B82F6]" />
                        
                        <div className="pl-3 space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 font-mono text-[9px] font-black bg-stone-100 dark:bg-slate-800 text-stone-605 dark:text-stone-300 rounded border border-stone-200 dark:border-slate-700 select-none">
                              Athigaram {chapterData.chapter.id} / 133
                            </span>
                            <span className={`px-2.5 py-0.5 text-[9px] font-extrabold ${accentBg} ${accentText} rounded border ${accentBorder} uppercase tracking-widest`}>
                              {chapterData.chapter.section} ( {chapterData.chapter.sectionTamil} )
                            </span>
                          </div>
                          
                          <h2 className="text-xl font-display font-bold tracking-tight">
                            {chapterData.chapter.transliteration} <span className="text-stone-400 dark:text-stone-500 font-normal">({chapterData.chapter.name})</span>
                          </h2>
                          
                          <p className="text-xs text-stone-600 dark:text-stone-300 font-medium italic">
                            "{chapterData.chapter.translation}"
                          </p>

                          <div className="text-[10px] text-stone-400 mt-2 flex items-center gap-2">
                            <span className="font-bold">Subdivision (Iyal):</span>
                            <span className="text-stone-650 dark:text-stone-300 font-extrabold">{chapterData.chapter.iyalEnglish} ({chapterData.chapter.iyal})</span>
                          </div>
                        </div>

                        {/* Slide/Browse pagination controls */}
                        <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                          <button
                            onClick={goPrevChapter}
                            disabled={selectedChapterId <= 1}
                            className="bg-stone-50 hover:bg-stone-150 text-stone-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 border border-stone-200 dark:border-slate-700 p-2 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            title="Previous Athigaram"
                          >
                            <ChevronRight className="w-5 h-5 rotate-180" />
                          </button>
                          <span className="font-mono text-xs font-black bg-stone-50 dark:bg-slate-950 px-3 py-2 rounded-xl border border-stone-200 dark:border-slate-800 text-stone-750 dark:text-amber-400 select-none">
                            {String(selectedChapterId).padStart(2, "0")} / 133
                          </span>
                          <button
                            onClick={goNextChapter}
                            disabled={selectedChapterId >= 133}
                            className="bg-stone-50 hover:bg-stone-150 text-stone-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 border border-stone-200 dark:border-slate-700 p-2 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            title="Next Athigaram"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </div>

                      </div>
                    )}

                    {/* Chapter reading options widget block */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-stone-100/50 dark:bg-slate-900 p-3 rounded-xl border border-stone-200 dark:border-slate-800 text-xs text-stone-500">
                      
                      {/* Column selectors */}
                      <div className="flex items-center gap-2">
                        <span className="font-bold">View Mode:</span>
                        <div className="flex bg-white dark:bg-slate-800 p-0.5 rounded-lg border border-stone-200 dark:border-slate-700 font-bold text-[10px]">
                          <button
                            onClick={() => setReadingColumn("bilingual")}
                            className={`px-2 py-1 rounded transition-colors ${
                              readingColumn === "bilingual" ? `${primaryBtn}` : "text-stone-500 dark:text-stone-300"
                            }`}
                          >
                            Bilingual Col
                          </button>
                          <button
                            onClick={() => setReadingColumn("tamil")}
                            className={`px-2 py-1 rounded transition-colors ${
                              readingColumn === "tamil" ? `${primaryBtn}` : "text-stone-500 dark:text-stone-300"
                            }`}
                          >
                            Tamil Only
                          </button>
                          <button
                            onClick={() => setReadingColumn("english")}
                            className={`px-2 py-1 rounded transition-colors ${
                              readingColumn === "english" ? `${primaryBtn}` : "text-stone-500 dark:text-stone-300"
                            }`}
                          >
                            English Only
                          </button>
                        </div>
                      </div>

                      {/* Font controls and scaling */}
                      <div className="flex items-center gap-4.5">
                        
                        {/* Size adjust */}
                        <div className="flex items-center gap-1.5">
                          <FontIcon className="w-3.5 h-3.5" />
                          <span className="font-bold">Size:</span>
                          <select
                            value={fontSize}
                            onChange={(e) => setFontSize(e.target.value as any)}
                            className="bg-white dark:bg-slate-805 border border-stone-200 dark:border-slate-700 rounded px-1.5 py-0.5 font-bold text-[11px] focus:outline-none"
                          >
                            <option value="sm">Small</option>
                            <option value="normal">Normal</option>
                            <option value="lg">Large</option>
                            <option value="xl">X-Large</option>
                          </select>
                        </div>

                        {/* Font toggle */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setFontFamily(fontFamily === "sans" ? "serif" : "sans")}
                            className="text-[10px] font-bold bg-white dark:bg-slate-800 px-2 py-1 border border-stone-200 dark:border-slate-700 rounded-lg hover:bg-stone-50 text-stone-700 dark:text-stone-200 cursor-pointer"
                          >
                            Style: {fontFamily === "sans" ? "Modern" : "Classical Scholastic"}
                          </button>
                        </div>

                      </div>

                    </div>

                    {/* Verses Map Rendering based on View rules */}
                    <div className="space-y-4">
                      {chapterLoading ? (
                        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-stone-200 dark:border-slate-800 p-24 text-center">
                          <Loader2 className={`w-8 h-8 animate-spin ${accentText} mx-auto mb-3`} />
                          <h3 className="font-bold text-stone-800 dark:text-slate-200 text-lg">Fetching Couplets from database...</h3>
                          <p className="text-xs text-stone-400 mt-1">Acquiring accurate matching Tamil layout metrics...</p>
                        </div>
                      ) : chapterData?.kurals ? (
                        chapterData.kurals.map((kural, idx) => (
                          <motion.div
                            key={kural.number}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            className={`${componentCard} rounded-xl p-5 shadow-3xs flex flex-col md:flex-row items-stretch justify-between gap-4 group`}
                          >
                            <div className="space-y-3.5 flex-1 min-w-0">
                              
                              {/* Verse numbering line */}
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] font-black bg-stone-900 border border-stone-700 dark:border-stone-800 text-white px-2 py-0.5 rounded shadow-2xs select-none">
                                  Kural {kural.number}
                                </span>
                                <span className="text-[9px] text-stone-400 font-bold bg-stone-50 dark:bg-slate-950 px-2 py-0.5 rounded border border-stone-200/40 dark:border-slate-800">
                                  Verse {idx + 1} of 10
                                </span>
                              </div>

                              {/* Traditional couplet blocks */}
                              <div className={`space-y-1.5 ${fontStyleClass}`}>
                                {(readingColumn === "bilingual" || readingColumn === "tamil") && (
                                  <div className={`tracking-wide leading-relaxed ${fontColorKural} ${kuralMultiplierClass}`}>
                                    <p className="font-bold">{kural.line1}</p>
                                    <p className="pl-12 md:pl-20 mt-1">{kural.line2}</p>
                                  </div>
                                )}

                                {(readingColumn === "bilingual" || readingColumn === "english") && (
                                  <div className="border-l-2 border-stone-200 dark:border-slate-700 pl-4 space-y-1.5 mt-2">
                                    <p className="text-[11px] font-mono italic text-stone-500 dark:text-slate-400 leading-relaxed select-all">
                                      {kural.transliteration}
                                    </p>
                                    <p className={`font-serif ${meaningMultiplierClass} ${fontColorMeaning} select-text leading-relaxed font-bold`}>
                                      "{kural.translation}"
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* Commentary details columns */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                {(readingColumn === "bilingual" || readingColumn === "tamil") && (
                                  <div className="bg-stone-50/50 dark:bg-slate-950/30 p-2.5 rounded-lg border border-stone-200/45 dark:border-slate-800">
                                    <p className="text-[9px] font-bold uppercase text-stone-400 dark:text-stone-500 mb-0.5">மு.வரதராசன் உரை (Tamil Meaning)</p>
                                    <p className={`leading-relaxed font-semibold ${meaningMultiplierClass} ${fontColorMeaning}`}>{kural.explanationTamil}</p>
                                  </div>
                                )}
                                {(readingColumn === "bilingual" || readingColumn === "english") && (
                                  <div className="bg-stone-50/50 dark:bg-slate-950/30 p-2.5 rounded-lg border border-stone-200/45 dark:border-slate-800">
                                    <p className="text-[9px] font-bold uppercase text-stone-400 dark:text-stone-500 mb-0.5">Sage Concept Commentary (English)</p>
                                    <p className={`leading-relaxed font-semibold ${meaningMultiplierClass} ${fontColorMeaning}`}>{kural.explanationEnglish}</p>
                                  </div>
                                )}
                              </div>

                            </div>

                            {/* Column action selectors bookmarks and deep dive */}
                            <div className="flex flex-row md:flex-col justify-end md:justify-center items-center gap-2 shrink-0 border-t md:border-t-0 md:border-l border-stone-100 dark:border-slate-800 pt-3 md:pt-0 md:pl-3.5">
                              
                              <button
                                onClick={() => setSelectedKuralNum(kural.number)}
                                className="flex-1 md:flex-none bg-stone-50 hover:bg-stone-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-800 dark:text-stone-100 font-bold text-[11px] py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-stone-200 dark:border-stone-700 shrink-0"
                              >
                                <Languages className={`w-3.5 h-3.5 ${accentText}`} />
                                <span>Deep Analysis</span>
                              </button>

                              <button
                                onClick={() => toggleFavorite(kural.number)}
                                className={`p-2 rounded-lg border cursor-pointer transition-colors shrink-0 ${
                                  favorites.includes(kural.number)
                                    ? "bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950 dark:border-rose-900 dark:text-rose-400"
                                    : "bg-white border-stone-200 text-stone-400 dark:bg-slate-900 dark:border-slate-800"
                                }`}
                                title={favorites.includes(kural.number) ? "Bookmark saved" : "Save Bookmark"}
                              >
                                <Heart className={`w-4 h-4 ${favorites.includes(kural.number) ? "fill-rose-500 text-rose-500" : ""}`} />
                              </button>

                            </div>

                          </motion.div>
                        ))
                      ) : null}
                    </div>

                  </motion.section>
                )}
              </AnimatePresence>

            </div>
          )}

          {/* Active Tab: bookmarks */}
          {activeTab === "bookmarks" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-xl font-display font-bold">Your Bookmarked Favorites</h2>
                  <p className="text-xs text-stone-500 dark:text-slate-400 mt-1">Print-ready, offline cached collection of high-significance Thirukkurals.</p>
                </div>
                <div className="text-xs font-bold text-stone-600 dark:text-slate-300">
                  <span>Total Saved: {favorites.length} couplets</span>
                </div>
              </div>

              {favorites.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6">
                  <span className="text-5xl block select-none mb-3">🔖</span>
                  <h3 className="font-display font-bold text-[15px]">No Bookmarks Saved</h3>
                  <p className="text-xs text-stone-400 max-w-sm mx-auto leading-relaxed mt-1">
                    Keep track of couplets that deeply resonate with you. Click the heart icon on any Kural card to build your personalized study deck instantly here.
                  </p>
                  <button
                    onClick={() => setActiveTab("browse")}
                    className={`${primaryBtn} px-4 py-2 mt-4 text-xs font-bold rounded-lg cursor-pointer transition-colors shadow-2xs`}
                  >
                    Browse Chapters Catalog
                  </button>
                </div>
              ) : (
                <div className="space-y-4 printable-section">
                  {favoriteKuralsData.map((k, idx) => (
                    <div
                      key={k.number}
                      className={`transition-all hover:scale-[1.005]/95 p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 ${componentCard}`}
                    >
                      <div className="space-y-3.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[9px] font-black bg-stone-900 border border-stone-700 dark:border-stone-800 text-white px-2 py-0.5 rounded shadow-2xs">
                            Kural {k.number}
                          </span>
                          <span className={`text-[9.5px] ${accentText} font-extrabold uppercase`}>
                            {k.section || "Virtue"}
                          </span>
                        </div>
                        <div className={`font-serif ${kuralMultiplierClass} leading-relaxed font-display ${fontColorKural}`}>
                          <p className="font-bold">{k.line1}</p>
                          <p className="pl-12 md:pl-20 mt-1">{k.line2}</p>
                        </div>
                        <p className={`italic ${meaningMultiplierClass} ${fontColorMeaning} leading-relaxed`}>"{k.translation || k.transliteration}"</p>
                      </div>

                      <div className="flex gap-2 shrink-0 self-start md:self-center">
                        <button
                          onClick={() => setSelectedKuralNum(k.number)}
                          className="bg-stone-50 hover:bg-stone-100 dark:bg-slate-800 text-stone-750 dark:text-slate-100 font-bold text-xs py-2 px-3 border border-stone-200 dark:border-slate-700 rounded-lg cursor-pointer"
                        >
                          Deep Study
                        </button>
                        <button
                          onClick={() => toggleFavorite(k.number)}
                          className="p-2 border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 rounded-lg cursor-pointer"
                          title="Remove bookmark"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Active Tab: assistant */}
          {activeTab === "assistant" && (
            <div className="space-y-5">
              <div className="border-b border-stone-200 dark:border-slate-800 pb-3">
                <h2 className="text-xl font-display font-bold">Thirukkural Conversation Chamber</h2>
                <p className="text-xs text-stone-500 dark:text-slate-400 mt-1">Converse with our generative AI Guru model. Query moral parables, semantic examples, and practical life values.</p>
              </div>

              {/* Chat embed */}
              <AiChatAssistant apiKeysSet={apiKeysSet} theme={theme} />
            </div>
          )}

        </main>
      </div>

      {/* DETAILED INTERACTIVE MULTILINGUAL ANALYZER DRAWER/MODAL (GEMINI BACKED) */}
      <AnimatePresence>
        {selectedKuralNum && (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex justify-end">
            
            {/* Background zoom out click */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedKuralNum(null);
                setDetailedKural(null);
              }}
              className="absolute inset-0 cursor-zoom-out"
            />

            {/* Sidebar drawer content */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className={`w-full max-w-2xl h-full shadow-2xl relative flex flex-col z-50 border-l border-stone-200 dark:border-slate-800 ${
                theme === "dark" 
                  ? "bg-slate-950 text-slate-100" 
                  : theme === "high-contrast" 
                  ? "bg-black text-yellow-300 border-yellow-300" 
                  : "bg-[#FAF9F6] text-[#2D2A26]"
              }`}
            >
              
              {/* Drawer Top Header toolbar */}
              <div className={`p-4 border-b flex items-center justify-between shrink-0 ${
                theme === "dark" 
                  ? "bg-slate-900 border-slate-800" 
                  : theme === "high-contrast" 
                  ? "bg-black border-yellow-400" 
                  : "bg-white border-stone-200"
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-[#8B0000] text-stone-100 rounded-lg flex items-center justify-center select-none font-bold text-sm">
                    திரு
                  </div>
                  <div>
                    <h3 className="text-xs font-display font-bold uppercase tracking-widest text-[#8B0000] dark:text-amber-400">Classical Workspace Deep-Dive</h3>
                    <p className="text-[10px] text-stone-400 font-semibold mt-0.5">Multilingual Translation, Audio Assister, Study Scribe & SVG Postcards</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedKuralNum(null);
                    setDetailedKural(null);
                  }}
                  className="bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 text-stone-500 p-1.5 rounded-lg transition-colors cursor-pointer border border-stone-200 dark:border-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable container viewport space */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
                
                {/* Languages selectors widget inside Drawer */}
                <div className={`${componentCard} rounded-xl p-4 space-y-2`}>
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-[#8B0000] dark:text-amber-400" />
                    <span className="text-xs font-extrabold text-stone-800 dark:text-stone-200">Realtime Translation Languages (Gemini Multiverse)</span>
                  </div>
                  <p className="text-[10px] text-stone-400">Choose custom output target. Advanced commentary resolves instantly.</p>
                  
                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    {AVAILABLE_LANGUAGES.map((lang) => {
                      const isSelected = selectedLangs.includes(lang.code);
                      return (
                        <button
                          key={lang.code}
                          onClick={() => toggleLanguageOption(lang.code)}
                          className={`flex items-center gap-1.5 text-xs font-bold py-1 px-2 rounded-lg border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#8B0000] text-white border-[#8B0000] shadow-3xs"
                              : "bg-stone-50 dark:bg-slate-900 hover:bg-stone-100 dark:hover:bg-slate-800 border-stone-200/60 dark:border-slate-700 text-stone-600 dark:text-stone-400"
                          }`}
                        >
                          <span className="text-sm select-none">{lang.flag}</span>
                          <span>{lang.name}</span>
                          {isSelected && <Check className="w-3 h-3 ml-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {detailedKuralLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-[#8B0000] mb-4" />
                    <h4 className="font-bold text-stone-880">Interpreting Poetic Stanzas...</h4>
                    <p className="text-xs text-stone-400 mt-1 max-w-xs font-medium">
                      Gemini is compiling Sanskrit, French, Spanish vocabulary synonyms and contextual practical applications...
                    </p>
                  </div>
                ) : detailedKural ? (
                  <div className="space-y-6 animate-fade-in" id="printable-kural-detail">
                    
                    {/* Big Couplet display card */}
                    <div className={`${componentCard} rounded-2xl p-5 space-y-3.5 relative overflow-hidden`}>
                      <div className="flex items-center justify-between text-[10px] font-bold text-stone-400 uppercase tracking-widest border-b border-stone-100 dark:border-slate-800 pb-2">
                        <span className="bg-[#8B0000] text-white px-2 py-0.5 rounded-md font-mono select-none">
                          Couplet {detailedKural.number} / 1,330
                        </span>
                        <span>{detailedKural.section} / {detailedKural.chapter}</span>
                      </div>

                      <div className="space-y-2 border-b border-dashed border-stone-200 dark:border-slate-800 pb-4">
                        <p className="text-xl font-bold tracking-wide text-center leading-relaxed font-sans">{detailedKural.line1}</p>
                        <p className="text-xl font-bold tracking-wide text-center leading-relaxed font-sans pl-12">{detailedKural.line2}</p>
                      </div>

                      <p className="text-xs text-center text-stone-400 dark:text-stone-500 font-mono italic">{detailedKural.transliteration}</p>
                    </div>

                    {/* Speech recitation audio generator integration */}
                    <AudioPlayer 
                      line1={detailedKural.line1} 
                      line2={detailedKural.line2} 
                      translation={detailedKural.translations["English"] || detailedKural.transliteration} 
                      number={detailedKural.number} 
                      theme={theme}
                    />

                    {/* Word-by-word break down dictionary gloss */}
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B0000] dark:text-amber-400 flex items-center gap-1.5">
                        <FileText className="w-4 h-4" />
                        <span>Word Vocabulary Break-down</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {detailedKural.wordByWord.map((wbw, i) => (
                          <div key={i} className={`${componentCard} rounded-xl p-2.5 flex items-center gap-2 text-xs`}>
                             <span className="font-bold text-[#8B0000] dark:text-amber-400 font-sans shrink-0">{wbw.word}</span>
                             <span className="text-stone-500 dark:text-slate-500 font-bold select-none">→</span>
                             <span className="text-stone-700 dark:text-stone-300 font-semibold">{wbw.meaning}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Study Notes custom reflection scribe */}
                    <KuralNotes number={detailedKural.number} theme={theme} />

                    {/* Postcard Graphic sharer exporter embed */}
                    <KuralImageExporter 
                      number={detailedKural.number} 
                      line1={detailedKural.line1} 
                      line2={detailedKural.line2} 
                      translation={detailedKural.translations["English"] || detailedKural.transliteration} 
                      chapter={detailedKural.chapter} 
                      theme={theme}
                    />

                    {/* Central philosophical takeaway banner */}
                    <div className={`p-4 rounded-xl border space-y-1.5 ${
                      theme === "dark" 
                        ? "bg-amber-400/5 border-amber-400/10 text-amber-200" 
                        : "bg-amber-50/50 border-amber-200 text-amber-955"
                    }`}>
                      <h4 className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                        <Award className="w-4 h-4 text-amber-600" />
                        <span>Timeless Ethical Teaching</span>
                      </h4>
                      <p className="text-xs leading-relaxed font-serif font-semibold">{detailedKural.moralMeaning}</p>
                    </div>

                    {/* Practical modern-day Application */}
                    <div className="bg-stone-100/50 dark:bg-slate-900 border border-stone-200/60 dark:border-slate-800 p-4 rounded-xl space-y-1.5">
                      <h5 className="text-[10px] font-bold uppercase tracking-widest text-stone-500 dark:text-stone-400">Modern Professional Application</h5>
                      <p className="text-xs text-stone-705 dark:text-slate-300 leading-relaxed font-semibold">{detailedKural.practicalApplication}</p>
                    </div>

                    {/* Multilingual explanatory columns */}
                    <div className="space-y-3.5">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-stone-500 dark:text-stone-400">Interpretation commentaries</h4>
                      
                      <div className="space-y-4">
                        {Object.entries(detailedKural.detailedExplanations).map(([lang, comp]) => (
                          <div key={lang} className={`${componentCard} rounded-xl p-4.5 space-y-3 relative overflow-hidden`}>
                            <span className="absolute top-4 right-4 bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-stone-300 font-bold text-[8px] px-2 py-0.5 rounded border border-stone-200 dark:border-slate-700 uppercase">
                              {lang}
                            </span>
                            <h5 className="font-extrabold text-xs text-stone-900 dark:text-stone-100 pr-24 border-b border-stone-100 dark:border-slate-800 pb-1.5 matches-title">
                              Exegesis Commentary
                            </h5>
                            
                            {detailedKural.translations[lang] && (
                              <div className="bg-stone-50 dark:bg-slate-950 p-2.5 rounded-lg text-xs italic text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-slate-800 font-serif">
                                <strong>Translation:</strong> "{detailedKural.translations[lang]}"
                              </div>
                            )}

                            <p className="text-xs leading-relaxed text-stone-700 dark:text-slate-300 font-medium whitespace-pre-wrap">
                              {comp}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="text-center text-stone-400 py-10 font-medium">
                    Analysis could not be successfully loaded. Check internet or credentials.
                  </div>
                )}
              </div>

              {/* Bottom footer bar drawer */}
              <div className={`p-4 border-t text-center shrink-0 text-[10px] text-stone-400 font-medium ${
                theme === "dark" ? "bg-slate-900 border-slate-800" : "bg-white border-stone-200"
              }`}>
                Sage Thiruvalluvar Deep-Dives • Powered by real-time Gemini LLM translation
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Visually Stunning Bottom Footer */}
      <footer className={`p-5 text-center text-xs border-t transition-colors duration-200 ${
        theme === "dark" 
          ? "bg-slate-900 border-slate-800" 
          : theme === "high-contrast" 
          ? "bg-black border-yellow-400" 
          : "bg-white border-stone-200"
      }`}>
        <p className="mb-1 text-stone-550 dark:text-slate-400 font-medium">
          Thirukkural Explorer Suite — Preserving and translating ancient Tamil non-sectarian values.
        </p>
        <p className="font-mono text-[10px] text-stone-400">
          First Published c. 1st Century BCE / 5th Century CE | Gemini 3.5 AI Core Activated
        </p>
      </footer>

    </div>
  );
}
