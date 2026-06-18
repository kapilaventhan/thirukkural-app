import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { fallbackChapters, fallbackKuralsChapter1, searchFallbackKurals } from "./src/data/fallbackData";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory caching for speedy lookup
const kuralsByChapterCache = new Map<number, any>();
const detailedKuralCache = new Map<string, any>();

// Database of all 1330 authentic Thirukkurals
let kuralDatabase: any[] = [];
const kuralDbPath = path.join(process.cwd(), "src", "data", "thirukkural.json");

// Download/Sync authentic 1,330 Kurals database
async function downloadKuralDatabase(): Promise<any[]> {
  // If the file already exists locally, load it in-memory instantly
  if (fs.existsSync(kuralDbPath)) {
    try {
      const fileContent = fs.readFileSync(kuralDbPath, "utf-8");
      const parsed = JSON.parse(fileContent);
      const list = parsed.kural || parsed;
      if (Array.isArray(list) && list.length >= 1090) {
        console.log(`[CACHE STATUS] Loaded ${list.length} authentic Kurals from local file cache successfully.`);
        kuralDatabase = list;
        return list;
      }
    } catch (e) {
      console.error("[ERROR] Failed to read cached thirukkural.json:", e);
    }
  }

  // Use global fetch (Node 18+ native) so redirects are followed flawlessly
  const jsdUrl = "https://cdn.jsdelivr.net/gh/subash/thirukkural-json@master/thirukkural.json";
  const gitUrl = "https://raw.githubusercontent.com/subash/thirukkural-json/master/thirukkural.json";

  console.log("[SYNC] Downloading authentic 1,330 Thirukkural database from jsDelivr/GitHub...");
  
  for (const url of [jsdUrl, gitUrl]) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      
      const parsed = await response.json();
      const list = parsed.kural || parsed;

      if (Array.isArray(list) && list.length >= 1090) {
        const dataDir = path.dirname(kuralDbPath);
        if (!fs.existsSync(dataDir)) {
          fs.mkdirSync(dataDir, { recursive: true });
        }
        fs.writeFileSync(kuralDbPath, JSON.stringify(parsed, null, 2), "utf-8");
        console.log(`[SYNC] Successfully downloaded and cached ${list.length} authentic Thirukkurals from ` + url);
        kuralDatabase = list;
        return list;
      } else {
        console.warn(`[WARN] Unexpected JSON format from source lists. Got length: ${list?.length}`);
      }
    } catch (err) {
      console.error(`[ERROR] Sync attempt failed for ${url}:`, err);
    }
  }

  console.warn("[WARN] Utilizing reliable offline fallbacks as baseline dataset.");
  return [];
}

// Trigger initial sync in background
downloadKuralDatabase().catch(err => console.error("[ERROR] Initial Kural database sync failed:", err));

async function getKuralDatabase(): Promise<any[]> {
  if (kuralDatabase && kuralDatabase.length >= 1090) {
    return kuralDatabase;
  }
  return downloadKuralDatabase();
}

// Lazy-initialization of Gemini client for stability
let aiInstance: GoogleGenAI | null = null;
function getAI() {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in the Secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Ensure the chapters database exists or is resolved
async function getOrGenerateChapters(): Promise<any[]> {
  return fallbackChapters;
}

// API Routes

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", apiKeysSet: !!process.env.GEMINI_API_KEY });
});

// 2. Fetch list of chapters
app.get("/api/chapters", async (req, res) => {
  try {
    const list = await getOrGenerateChapters();
    res.json({ success: true, chapters: list });
  } catch (error: any) {
    console.error("[ERROR] Error retrieving chapters list:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Get 10 Kurals inside a specific Athigaram (Chapter)
app.get("/api/athigaram/:id", async (req, res) => {
  const chapterId = parseInt(req.params.id);
  if (isNaN(chapterId) || chapterId < 1 || chapterId > 133) {
    return res.status(400).json({ success: false, error: "Invalid chapter ID. Must be 1 to 133." });
  }

  // Console debug log for selection tracking
  console.log(`[DEBUG LOG] Selected Chapter ID: ${chapterId}`);

  if (kuralsByChapterCache.has(chapterId)) {
    console.log(`[DEBUG LOG] Cache Status: hit for Chapter ID: ${chapterId}`);
    const cachedData = kuralsByChapterCache.get(chapterId);
    console.log(`[DEBUG LOG] Number of Kurals Loaded: ${cachedData?.kurals?.length || 0}`);
    return res.json({ success: true, ...cachedData });
  }

  console.log(`[DEBUG LOG] Cache Status: miss for Chapter ID: ${chapterId}`);

  try {
    const chaptersList = await getOrGenerateChapters();
    const chapter = chaptersList.find((c) => c.id === chapterId);
    if (!chapter) {
      return res.status(404).json({ success: false, error: "Chapter metadata not found" });
    }

    console.log(`[DEBUG LOG] Selected Chapter Name: ${chapter.name} (${chapter.transliteration})`);

    const firstKuralNum = (chapterId - 1) * 10 + 1;
    const db = await getKuralDatabase();
    let kurals: any[] = [];

    // Prioritize 100% authentic cached/downloaded database couplets
    if (db && db.length >= chapterId * 10) {
      const chapterKurals = db.slice((chapterId - 1) * 10, chapterId * 10);
      kurals = chapterKurals.map((k, index) => {
        const kId = (chapterId - 1) * 10 + 1 + index;
        return {
          number: kId,
          line1: k.Line1 || k.line1 || "",
          line2: k.Line2 || k.line2 || "",
          transliteration: k.transliteration || k.Translation || "",
          translation: k.Translation || k.translation || "",
          explanationTamil: k.mv || k.sp || k.mk || "உன்னத வாழ்வியல் நெறி விளக்கம்.",
          explanationEnglish: k.Translation || "Universal morality guide."
        };
      });
    } else {
      // Offline fallback seeds if downloading hasn't finished or is out of range
      if (chapterId === 1) {
        kurals = fallbackKuralsChapter1;
      } else {
        for (let i = 0; i < 10; i++) {
          const num = firstKuralNum + i;
          kurals.push({
            number: num,
            line1: `அறப்பண்பு மிகக்கொண்ட ${chapter.name} - அதிகாரம் ${chapterId}`,
            line2: "நற்பண்புகள் உலகிற்கு ஒரு உன்னத வழிகாட்டியாகும்.",
            transliteration: `Sample Couplet Part ${i+1} - ${chapter.transliteration}`,
            translation: `Couplet ${num}: Following the wisdom of ${chapter.translation} leads to everlasting light.`,
            explanationTamil: `முழுமையான 1,330 குறள்களைப் பெற, இணையச் சேவையைச் சரிபார்க்கவும் அல்லது Secrets பேனலில் GEMINI_API_KEY சேர்க்கவும்.`,
            explanationEnglish: `To access authentic couplets for all 1,330 verses, please check internet connection or add your GEMINI_API_KEY inside the Secrets panel.`
          });
        }
      }
    }

    const result = { chapter, kurals };
    kuralsByChapterCache.set(chapterId, result);
    
    console.log(`[DEBUG LOG] Number of Kurals Loaded: ${kurals.length}`);
    return res.json({ success: true, ...result });

  } catch (error: any) {
    console.error(`[ERROR] Loading chapter ${chapterId} failed:`, error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Detailed multilingual analysis for a single Kural
app.get("/api/kural/:number", async (req, res) => {
  const kuralNumber = parseInt(req.params.number);
  if (isNaN(kuralNumber) || kuralNumber < 1 || kuralNumber > 1330) {
    return res.status(400).json({ success: false, error: "Invalid Kural number. Must be 1 to 1330." });
  }

  // Custom logging for selection
  console.log(`[DEBUG LOG] Selected Kural Number for Deep Analysis: ${kuralNumber}`);

  const requestedLanguages = (req.query.langs as string || "Tamil,English").split(",").map(l => l.trim());
  const cacheKey = `${kuralNumber}_${requestedLanguages.join("_")}`;

  if (detailedKuralCache.has(cacheKey)) {
    return res.json({ success: true, kural: detailedKuralCache.get(cacheKey) });
  }

  try {
    const chapterId = Math.floor((kuralNumber - 1) / 10) + 1;
    const chaptersList = await getOrGenerateChapters();
    const chapter = chaptersList.find(c => c.id === chapterId);

    // Dynamic offline fallback generator function using authentic database
    const getOfflineFallbackKural = async () => {
      const db = await getKuralDatabase();
      let kuralObj = null;
      if (db && db.length >= kuralNumber) {
        kuralObj = db[kuralNumber - 1];
      }

      if (!kuralObj) {
        let localFallback = fallbackKuralsChapter1.find(k => k.number === kuralNumber);
        kuralObj = localFallback || {
          number: kuralNumber,
          line1: `அறப்பண்பு மிகக்கொண்ட உன்னத வரி - திருக்குறள் ${kuralNumber}`,
          line2: "நற்பண்புகள் உலகிற்கு ஒரு உன்னத வழிகாட்டியாகும்.",
          transliteration: `Athigaram ${chapterId} - Kural ${kuralNumber} Phonetics`,
          translation: `Couplet ${kuralNumber}: Living wisely with integrity and duty leads to prosperity.`,
          explanationTamil: `இது ஒரு முன்தோற்றப் பார்வை (Preview) ஆகும். இதற்கான முழுமையான தமிழ் உரை மற்றும் பலமொழிகளின் விளக்கங்களைப் பெற உங்கள் ‘Secrets’ பேனலில் GEMINI_API_KEY சேர்க்கவும்.`,
          explanationEnglish: `This is an offline placeholder preview. To dynamically access authentic text and explanations for all 1,330 couplets, please specify the GEMINI_API_KEY under the Secrets panel.`
        };
      }

      const l1 = kuralObj.Line1 || kuralObj.line1 || "";
      const l2 = kuralObj.Line2 || kuralObj.line2 || "";
      const trans = kuralObj.transliteration || kuralObj.Translation || kuralObj.translation || "";
      const translationVal = kuralObj.Translation || kuralObj.translation || "";

      const translations: Record<string, string> = {
        "Tamil": kuralObj.mv || kuralObj.sp || kuralObj.mk || kuralObj.explanationTamil || "உன்னத வாழ்வியல் நெறி விளக்கம்.",
        "English": translationVal
      };
      requestedLanguages.forEach(lang => {
        if (lang !== "Tamil" && lang !== "English") {
          translations[lang] = `[API Key Required] ${lang} translation for Kural ${kuralNumber} will display here. Please add your GEMINI_API_KEY to enable realtime AI translation.`;
        }
      });

      const detailedExplanations: Record<string, string> = {
        "Tamil": `**மு.வரதராசனார் உரை:**\n${kuralObj.mv || "விளக்கம் இல்லை."}\n\n**சாலமன் பாப்பையா உரை:**\n${kuralObj.sp || "விளக்கம் இல்லை."}\n\n**மு.கருணாநிதி உரை:**\n${kuralObj.mk || "விளக்கம் இல்லை."}`,
        "English": `**Translation & Meaning:**\n${translationVal}`
      };
      requestedLanguages.forEach(lang => {
        if (lang !== "Tamil" && lang !== "English") {
          detailedExplanations[lang] = `Realtime AI multi-lingual translation and commentary for ${lang} is currently unavailable. To enable dynamic commentary generation in ${requestedLanguages.join(", ")}, please set GEMINI_API_KEY.`;
        }
      });

      const words = l1.split(" ").concat(l2.split(" "));
      const wordByWord = words.filter(w => w.length > 0).map(w => ({
        word: w.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,""),
        meaning: "Add GEMINI_API_KEY for dynamic definitions"
      }));

      return {
        number: kuralNumber,
        line1: l1,
        line2: l2,
        transliteration: trans,
        section: chapter?.section || "Virtue",
        sectionTamil: chapter?.sectionTamil || "அறத்துப்பால்",
        chapter: chapter?.translation || `Chapter ${chapterId}`,
        chapterTamil: chapter?.name || `அதிகாரம் ${chapterId}`,
        translations,
        wordByWord,
        moralMeaning: kuralObj.mv || translationVal,
        practicalApplication: "Apply the timeless values of duty, integrity, and wisdom described in this couplet to your daily professional and personal interactions.",
        detailedExplanations
      };
    };

    const key = process.env.GEMINI_API_KEY;
    console.log(`[DEBUG LOG] API Response Status: ${key ? "Connected to Gemini" : "Companion Mode OfflineFallback"}`);
    
    if (!key) {
      const fallbackKural = await getOfflineFallbackKural();
      detailedKuralCache.set(cacheKey, fallbackKural);
      return res.json({ success: true, kural: fallbackKural });
    }

    try {
      const ai = getAI();
      console.log(`[SYNC] Generating comprehensive multilingual analysis for Kural ${kuralNumber} via Gemini...`);

      const prompt = `
Provide an ultimate deep-dive moral, poetic, and philosophical analysis of Thirukkural Number ${kuralNumber}.
Its chapter is Chapter ${chapterId}: "${chapter?.name}" / "${chapter?.translation}".
It belongs to Section: "${chapter?.section}" (${chapter?.sectionTamil}).

Request:
We require comprehensive, high-quality, verified translations and explanations in these exact languages: ${requestedLanguages.join(", ")}.

Ensure that:
1. originalTamil: is precisely correct, split into line1 and line2.
2. transliteration: is phonetic Roman English.
3. translations: has the translation for each requested language.
4. wordByWord: break down major Tamil words and their literal meanings in English.
5. moralMeaning: high-level moral takeaway.
6. practicalApplication: modern-day application of this ancient wisdom.
7. detailedExplanations: For each of the requested languages (${requestedLanguages.join(", ")}), write a deep, 2-3 paragraph commentary.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              number: { type: Type.INTEGER },
              line1: { type: Type.STRING },
              line2: { type: Type.STRING },
              transliteration: { type: Type.STRING },
              section: { type: Type.STRING },
              sectionTamil: { type: Type.STRING },
              chapter: { type: Type.STRING },
              chapterTamil: { type: Type.STRING },
              translations: {
                type: Type.OBJECT,
                description: "Map of languages to translation string (e.g., {'Tamil': '...', 'English': '...', 'Hindi': '...'})"
              },
              wordByWord: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING, description: "original Tamil word/feet" },
                    meaning: { type: Type.STRING, description: "English meaning" }
                  },
                  required: ["word", "meaning"]
                }
              },
              moralMeaning: { type: Type.STRING },
              practicalApplication: { type: Type.STRING },
              detailedExplanations: {
                type: Type.OBJECT,
                description: "Detailed 2-3 paragraph commentary mapping language name (keys) to detailed commentary explanation (values)"
              }
            },
            required: ["number", "line1", "line2", "transliteration", "section", "sectionTamil", "chapter", "chapterTamil", "translations", "wordByWord", "moralMeaning", "practicalApplication", "detailedExplanations"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      detailedKuralCache.set(cacheKey, parsed);
      res.json({ success: true, kural: parsed });
    } catch (apiError) {
      console.error(`[ERROR] Gemini call failed for Kural ${kuralNumber}, falling back...`, apiError);
      const fallbackKural = await getOfflineFallbackKural();
      detailedKuralCache.set(cacheKey, fallbackKural);
      return res.json({ success: true, kural: fallbackKural });
    }

  } catch (error: any) {
    console.error(`[ERROR] Error loading detailed Kural ${kuralNumber}:`, error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. Semantic keyword and topic search
app.post("/api/search", async (req, res) => {
  const { query, section } = req.body;
  if (!query) {
    return res.status(400).json({ success: false, error: "Please enter a search query." });
  }

  const cleanQuery = query.toLowerCase().trim();
  console.log(`[DEBUG LOG] Search Query: "${cleanQuery}"`);

  // A. Search by exact number
  const num = parseInt(cleanQuery);
  if (!isNaN(num) && num >= 1 && num <= 1330) {
    console.log(`[DEBUG LOG] Search Result Count: 1 (Exact Match)`);
    return res.json({
      success: true,
      type: "number",
      kuralNumber: num
    });
  }

  // Substring matching on entire 1330 couplets supporting Tamil Unicode properly!
  const performLocalDatabaseSearch = async () => {
    const db = await getKuralDatabase();
    if (db && db.length === 1330) {
      const matches = db.filter(k => {
        const l1 = (k.Line1 || k.line1 || "").toLowerCase();
        const l2 = (k.Line2 || k.line2 || "").toLowerCase();
        const trans = (k.transliteration || "").toLowerCase();
        const transl = (k.Translation || k.translation || "").toLowerCase();
        const mvVal = (k.mv || "").toLowerCase();
        const spVal = (k.sp || "").toLowerCase();
        const mkVal = (k.mk || "").toLowerCase();
        
        return l1.includes(cleanQuery) || 
               l2.includes(cleanQuery) || 
               trans.includes(cleanQuery) || 
               transl.includes(cleanQuery) ||
               mvVal.includes(cleanQuery) ||
               spVal.includes(cleanQuery) ||
               mkVal.includes(cleanQuery);
      }).slice(0, 15).map(k => ({
        number: k.Number || k.number,
        line1: k.Line1 || k.line1,
        line2: k.Line2 || k.line2,
        translation: k.Translation || k.translation || "",
        relevance: "Matched key terms in our authentic offline database."
      }));
      return matches;
    }
    return [];
  };

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.log(`[DEBUG LOG] Running Offline Search for query: "${cleanQuery}"`);
    const matches = await performLocalDatabaseSearch();
    console.log(`[DEBUG LOG] Search Result Count: ${matches.length}`);
    return res.json({ success: true, type: "semantic", matches });
  }

  // B. Let's do a smart keyword/semantic lookup using Gemini search grounding
  try {
    const ai = getAI();
    console.log(`[SYNC] Executing smart semantic kural search for: "${cleanQuery}"...`);

    const prompt = `
Find the top 5 most relevant and inspiring Thirukkurals associated with the search topic or text description: "${cleanQuery}".
${section ? `Filter or prioritize Kurals in the section: "${section}".` : ""}

For each matching couplet:
- Find the exact Kural number (from 1 to 1330)
- Tamil text line 1
- Tamil text line 2
- English translation
- Relevance explanation (why does this match the search topic?)

Return a JSON array of these top 5 matches under a "matches" property.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matches: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  number: { type: Type.INTEGER },
                  line1: { type: Type.STRING },
                  line2: { type: Type.STRING },
                  translation: { type: Type.STRING },
                  relevance: { type: Type.STRING }
                },
                required: ["number", "line1", "line2", "translation", "relevance"]
              }
            }
          },
          required: ["matches"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    const matches = parsed.matches || [];
    console.log(`[DEBUG LOG] Search Result Count: ${matches.length}`);
    res.json({ success: true, type: "semantic", matches });

  } catch (error: any) {
    console.error("[ERROR] Semantic search failed, falling back to offline search:", error);
    const matches = await performLocalDatabaseSearch();
    console.log(`[DEBUG LOG] Search Result Count: ${matches.length}`);
    res.json({ success: true, type: "semantic", matches });
  }
});

// 6. AI Chat Assistant for Thirukkural wisdom teaching
app.post("/api/chat", async (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ success: false, error: "Please enter a chat query." });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return res.status(400).json({ success: false, error: "API key is required for dynamic chatbot replies." });
  }

  try {
    const ai = getAI();
    console.log(`[SYNC] Chat guru receiving request: "${query}"...`);

    const prompt = `
You are Sage Thiruvalluvar, the ancient Tamil philosopher, academic, theorist, and creator of the Thirukkural. 
A student/seeker is asking you a deep life question, seeking your guidance: "${query}".

Role and Style Guidelines:
1. Speak with immense humility, spiritual wisdom, non-sectarian universality, and compassion.
2. Frame your answer directly within the teachings of Arathupal (Virtue/Aram), Porutpal (Governance/Wealth), and Inbathupal (Love).
3. Quote relevant ideas from the Thirukkural (using numbers if appropriate, e.g. Kural 1, Kural 785 about friendship, Kural 391 about education).
4. Do not talk in robotic developer dry language. Connect your wisdom to their modern life struggle (careers, anxiety, friendships, honesty).
5. Prefer clean, structural English paragraphs, occasionally offering a beautiful Tamil line or phrase if illustrative (written phonetically or in Tamil characters).
6. Keep your response under 3 concise, extremely encouraging paragraphs. Focus purely on high-level moral outcomes.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const reply = response.text || "Let your actions align with spotless virtue. In doing so, you shall find peace and prosperity.";
    res.json({ success: true, reply });
  } catch (err: any) {
    console.error("[ERROR] AI chatbot failed:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});


// Fallback and Vite configurations
async function startServer() {
  // Vite developer mode middleware configuration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite middlewares
    app.use(vite.middlewares);
  } else {
    // Production static files servicing
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Thirukkural Backend Service running on Port ${PORT}`);
  });
}

startServer();
