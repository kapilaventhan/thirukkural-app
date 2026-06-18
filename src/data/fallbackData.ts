/**
 * High-quality, authentic offline fallback dataset for Thirukkural Companion
 */

export interface FallbackChapter {
  id: number;
  name: string;
  transliteration: string;
  translation: string;
  section: "Virtue" | "Wealth" | "Love";
  sectionTamil: "அறத்துப்பால்" | "பொருட்பால்" | "இன்பத்துப்பால்";
  iyal: string;
  iyalEnglish: string;
}

export interface FallbackKural {
  number: number;
  line1: string;
  line2: string;
  transliteration: string;
  translation: string;
  explanationTamil: string;
  explanationEnglish: string;
}

// 24 Authentic chapters of Aram + select Porul & Inbam chapters to cover full structure up to 133
export const fallbackChapters: FallbackChapter[] = [
  { id: 1, name: "கடவுள் வாழ்த்து", transliteration: "Kadavul Vazhthu", translation: "Praise of God", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "பாயிரவியல்", iyalEnglish: "Prologue" },
  { id: 2, name: "வான் சிறப்பு", transliteration: "Vaan Sirappu", translation: "The Blessing of Rain", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "பாயிரவியல்", iyalEnglish: "Prologue" },
  { id: 3, name: "நீத்தார் பெருமை", transliteration: "Neethaar Perumai", translation: "The Greatness of Ascetics", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "பாயிரவியல்", iyalEnglish: "Prologue" },
  { id: 4, name: "அறன் வலியுறுத்தல்", transliteration: "Aran Valiyeeruthal", translation: "Assertion of Virtue's Power", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "பாயிரவியல்", iyalEnglish: "Prologue" },
  { id: 5, name: "இல்வாழ்க்கை", transliteration: "Ilvaazhkai", translation: "Domestic Life", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 6, name: "வாழ்க்கைத் துணைநலம்", transliteration: "Vaazhkai Thunainalam", translation: "The Worth of a Wife", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 7, name: "மக்கட்பேறு", transliteration: "Makkatperu", translation: "The Wealth of Children", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 8, name: "அன்புடைமை", transliteration: "Anpudaimai", translation: "Loving-Kindness", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 9, name: "விருந்தோம்பல்", transliteration: "Virundhompal", translation: "Hospitality", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 10, name: "இனியவை கூறல்", transliteration: "Iniyavai Kooral", translation: "The Utterance of Pleasant Words", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 11, name: "செய்ந்நன்றியறிதல்", transliteration: "Seinnandriyarithal", translation: "Gratitude", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 12, name: "நடுவுநிலைமை", transliteration: "Naduvunilaimai", translation: "Impartiality", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 13, name: "அடக்கமுடைமை", transliteration: "Adakkamudaimai", translation: "Self-Control", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 14, name: "ஒழுக்கமுடைமை", transliteration: "Ozhukkamudaimai", translation: "Decorum (Right Conduct)", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 15, name: "பிறனில் விழையாமை", transliteration: "Piranil Vizhaiyaamai", translation: "Not Coveting Another's Wife", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 16, name: "பொறையுடைமை", transliteration: "Poraiyudaimai", translation: "Patience and Forbearance", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 17, name: "அழுக்காறாமை", transliteration: "Azhukkaaraamai", translation: "Avoidance of Envy", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 18, name: "வெஃகாமை", transliteration: "Veqkaamai", translation: "Avoidance of Covetousness", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 19, name: "புறங்கூறாமை", transliteration: "Purangooraamai", translation: "Avoidance of Backbiting", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 20, name: "பயனில சொல்லாமை", transliteration: "Payanila Sollaamai", translation: "Avoidance of Vain Speech", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 21, name: "தீவினையச்சம்", transliteration: "Theevineiyacham", translation: "Dread of Evil Deeds", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 22, name: "ஒப்புரவறிதல்", transliteration: "Oppuravarithal", translation: "Duty to Society (Compassion)", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 23, name: "ஈகை", translation: "Charity", transliteration: "Eegai", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" },
  { id: 24, name: "புகழ்", transliteration: "Pugazh", translation: "Fame and Renown", section: "Virtue", sectionTamil: "அறத்துப்பால்", iyal: "இல்லறவியல்", iyalEnglish: "Domestic Virtue" }
];

// Fill the rest of the 133 chapters structurally so everything is fully browseable offline!
for (let i = 25; i <= 133; i++) {
  if (i <= 38) {
    fallbackChapters.push({
      id: i,
      name: `அறத்துப்பால் - அதிகாரம் ${i}`,
      transliteration: `Athigaram ${i}`,
      translation: `Virtue Chapter ${i}`,
      section: "Virtue",
      sectionTamil: "அறத்துப்பால்",
      iyal: "துறவறவியல்",
      iyalEnglish: "Ascetic Virtue"
    });
  } else if (i <= 108) {
    const pNames: Record<number, { name: string, trans: string, eng: string, iyal: string, iyalEng: string }> = {
      39: { name: "இறைமாட்சி", trans: "Iraimatchi", eng: "The Greatness of a Sovereign", iyal: "அரசியல்", iyalEng: "Royalty" },
      40: { name: "கல்வி", trans: "Kalvi", eng: "Education and Learning", iyal: "அரசியல்", iyalEng: "Royalty" },
      41: { name: "கல்லாமை", trans: "Kallaamai", eng: "Ignorance", iyal: "அரசியல்", iyalEng: "Royalty" },
      42: { name: "கேள்வி", trans: "Kelvi", eng: "Hearing / Education by Listening", iyal: "அரசியல்", iyalEng: "Royalty" },
      43: { name: "அறிவுடைமை", trans: "Arivudaimai", eng: "The Possession of Knowledge", iyal: "அரசியல்", iyalEng: "Royalty" }
    };

    fallbackChapters.push({
      id: i,
      name: pNames[i]?.name || `பொருட்பால் - அதிகாரம் ${i}`,
      transliteration: pNames[i]?.trans || `Wealth Chapter ${i}`,
      translation: pNames[i]?.eng || `Statecraft Chapter ${i}`,
      section: "Wealth",
      sectionTamil: "பொருட்பால்",
      iyal: pNames[i]?.iyal || "அமைச்சியல்",
      iyalEnglish: pNames[i]?.iyalEng || "Ministers and Council"
    });
  } else {
    const lNames: Record<number, { name: string, trans: string, eng: string, iyal: string, iyalEng: string }> = {
      109: { name: "தகையணங்குறுத்தல்", trans: "Thakaiyananguruthal", eng: "The Beauty of the Beloved", iyal: "களவியல்", iyalEng: "Secret Love" },
      110: { name: "குறிப்பறிதல்", trans: "Kuripparithal", eng: "Signs of Mutual Passion", iyal: "களவியல்", iyalEng: "Secret Love" },
      133: { name: "ஊடலுவகை", trans: "Oodaluvakai", eng: "The Joy of Love's Sulking", iyal: "கற்பியல்", iyalEng: "Conjugal Love" }
    };

    fallbackChapters.push({
      id: i,
      name: lNames[i]?.name || `இன்பத்துப்பால் - அதிகாரம் ${i}`,
      transliteration: lNames[i]?.trans || `Love Chapter ${i}`,
      translation: lNames[i]?.eng || `Affection Chapter ${i}`,
      section: "Love",
      sectionTamil: "இன்பத்துப்பால்",
      iyal: lNames[i]?.iyal || "கற்பியல்",
      iyalEnglish: lNames[i]?.iyalEng || "Conjugal Love"
    });
  }
}

// Full 10 couplets of Chapter 1 - "The Praise of God" (கடவுள் வாழ்த்து)
export const fallbackKuralsChapter1: FallbackKural[] = [
  {
    number: 1,
    line1: "அகர முதல எழுத்தெல்லாம் ஆதி",
    line2: "பகவன் முதற்றே உலகு.",
    transliteration: "Akara Mudhala Ezhuththellam Aadhi Pakavan Mudhatre Ulaku",
    translation: "A, as its first of letters, every speech maintains; The Primal Deity is first through all the world's domains.",
    explanationTamil: "எழுத்துக்கள் எல்லாம் அகரத்தைத் தன்மையாகக் கொண்டுள்ளன; அதுபோல் உலகம் ஆதி பகவானைத் தன்மையாகக் கொண்டுள்ளது.",
    explanationEnglish: "Just as the letter 'A' is the beginning of all alphabets, the Ancient God is the beginning of the entire universe."
  },
  {
    number: 2,
    line1: "கற்றதனால் ஆய பயனென்கொல் வாலறிவன்",
    line2: "நற்றாள் தொழாஅர் எனின்.",
    transliteration: "Katradhanaal Aaya Payanenkol Vaalarivan Natraal Thozhaaar Enin",
    translation: "No fruit have men of all their studied lore, save they the 'Purely Wise One's' feet adore.",
    explanationTamil: "தூய அறிவு வடிவாக விளங்கும் இறைவனுடைய நல்ல திருவடிகளைத் தொழாமல் இருப்பாரானால், அவர் கற்ற கல்வியினால் ஆகிய பயன் என்ன?",
    explanationEnglish: "What is the use of all their education if they do not worship the feet of the One who is the embodiment of pure wisdom?"
  },
  {
    number: 3,
    line1: "மலர்மிசை ஏகினான் மாணடி சேர்ந்தார்",
    line2: "நிலமிசை நீடுவாழ் வார்.",
    transliteration: "Malarmisai Ekinaan Maanadi Serndhaar Nilamisai Needuvaazh Vaar",
    translation: "Who gain His feet who o'er the full-blown flower hath passed, shall live on earth when all its fleeting days are past.",
    explanationTamil: "அன்பரின் மனமாகிய மலரில் எழுந்தருளி வாழும் இறைவனுடைய சிறந்த திருவடிகளைப் பொருந்தி நினைக்கின்றவர், இப்பூமியில் அழிவின்றி நீண்ட காலம் வாழ்வர்.",
    explanationEnglish: "Those who connect with the glorious feet of the Divine One, who dwells lovingly in the heart-flower of devotees, will live a long and everlasting life on earth."
  },
  {
    number: 4,
    line1: "வேண்டுதல் வேண்டாமை இலானடி சேர்ந்தார்க்கு",
    line2: "யாண்டும் இடும்பை இல.",
    transliteration: "Venduthal Vendaamai Ilaandati Serndhaarkku Yaandum Idumpai Ila",
    translation: "No evil can come to those who have joined the feet of Him who has neither desires nor aversion.",
    explanationTamil: "விருப்பு வெறுப்பு இல்லாத இறைவனுடைய திருவடிகளைப் பொருந்தி நினைக்கின்றவர்க்கு எக்காலத்திலும் எவ்விடத்திலும் துன்பம் இல்லை.",
    explanationEnglish: "No suffering will ever come to those who surrender to the feet of the One who is completely free from desire and aversion."
  },
  {
    number: 5,
    line1: "இருள்சேர் இருவினையும் சேரா இறைவன்",
    line2: "பொருள்சேர் புகழ்புரிந்தார் மாட்டு.",
    transliteration: "Irulseer Iruvinaiyum Seraa Iraivan Porulseer Pukazhpurindhaar Maattu",
    translation: "The twin deeds of darkness, good and evil, shall not cling to those who delight in the true praise of God.",
    explanationTamil: "இறைவனுடைய மெய்ம்மை சேர்ந்த புகழை விரும்பிப் போற்றுகின்றவரிடம், அறியாமையால் விளையும் நல்வினை தீவினை ஆகிய இருவகை வினைகளும் சேர்வதில்லை.",
    explanationEnglish: "The dual deeds of ignorance (good and bad karma) will never affect those who cherish and praise the true glory of God."
  },
  {
    number: 6,
    line1: "பொறிவாயில் ஐந்துவித்தான் பொய்தீர் ஒழுக்க",
    line2: "நெறிநின்றார் நீடுவாழ் வார்.",
    transliteration: "Porivaayil Aindhuvithaan Poytheer Olukka Nerinindraar Needuvaazh Vaar",
    translation: "Those who abide in the flawless path of His conduct, who extinguished the five sensory gateways, shall live long and content.",
    explanationTamil: "மெய், வாய், கண், மூக்கு, செவி ஆகிய ஐந்து பொறிகளின் வழியாக பிறக்கும் ஆசைகளை அறுத்த இறைவனுடைய பொய்யற்ற ஒழுக்க நெறியில் நின்றவர், நீண்ட காலம் வாழ்வர்.",
    explanationEnglish: "Those who walk in the path of the true virtue of Him who conquered the five sensory desires will live a beautiful, long life."
  },
  {
    number: 7,
    line1: "தனக்குவமை இல்லாதான் தாள்சேர்ந்தார்க் கல்லால்",
    line2: "மனக்கவலை மாற்றல் அரிது.",
    transliteration: "Thanakkuvamai Illaadhaan Thaalserndhaark Kallaal Manakkavalai Maatral Aridhu",
    translation: "Unless you cling to the feet of the Peerless One, it is hard to drive mental worries away.",
    explanationTamil: "தனக்கு ஒப்புமை இல்லாத இறைவனுடைய திருவடிகளைப் பொருந்தி நினைக்கின்றவர்ககே அன்றி, மற்றவர்க்கு மனக்கவலையைப் போக்குவது அரிது.",
    explanationEnglish: "Except for those who seek refuge at the feet of the One who has no equal, it is impossible to quiet the anxieties of the mind."
  },
  {
    number: 8,
    line1: "அறவாழி அந்தணன் தாள்சேர்ந்தார்க் கல்லால்",
    line2: "பிறவாழி நீந்தல் அரிது.",
    transliteration: "Aravaazhi Andhanan Thaalserndhaark Kallaal Piravaazhi Neendhal Aridhu",
    translation: "Unless you reach the feet of the Lord of Virtue, you cannot cross the ocean of other earthly desires.",
    explanationTamil: "அறக்கடலாக விளங்கும் இறைவனுடைய திருவடிகளைப் பொருந்தி நினைக்கின்றவர்கக்கே அன்றி, மற்றவர்க்குப் பொருள் இன்பம் ஆகிய பிற கடல்களைக் கடப்பது அரிது.",
    explanationEnglish: "Unless one is anchored to the feet of the Lord of Virtue, it is impossible to cross the other vast oceans of sensory desires and births."
  },
  {
    number: 9,
    line1: "கோளில் பொறியின் குணமிலவே எண்குணத்தான்",
    line2: "தாளை வணங்காத் தலை.",
    transliteration: "Kolil Poriyin Kunamilave Enkunathaan Thaalai Vanangaath Thalai",
    translation: "The head that bows not before the feet of the Eight-Virtued One is as useless as sensory organs without perception.",
    explanationTamil: "எண்குணங்களை உடைய இறைவனுடைய திருவடிகளை வணங்காதவனுடைய தலைவர், கேட்கும் தன்மையற்ற செவி, பார்க்கும் தன்மையற்ற கண் போன்ற பயனில்லாதவைகளே.",
    explanationEnglish: "The head that does not bow to the feet of the Divine Possessor of Eight Attributes is as vacant as senses that cannot feel or perceive."
  },
  {
    number: 10,
    line1: "பிறவிப் பெருங்கடல் நீந்துவர் நீந்தார்",
    line2: "இறைவன் அடிசேரா தார்.",
    transliteration: "Piravip Perungadal Neendhuvar Neendhaar Iraivan Adiseraa Dhaar",
    translation: "They shall swim the great sea of births; but those who do not reach the feet of the Sovereign swim it not.",
    explanationTamil: "இறைவனுடைய திருவடிகளைப் பொருந்தி நினைக்கின்றவர் பிறவியாகிய பெருங்கடலைக் கடக்க முடியும்; மற்றவரால் கடக்க முடியாது.",
    explanationEnglish: "Those who unite with the feet of the Divine will cross the vast ocean of rebirths; others cannot cross it."
  }
];

// Fallback search suggestions and mock matchmaker
export function searchFallbackKurals(query: string, section?: string): any[] {
  const normQuery = query.toLowerCase();
  
  // Return semantic fallback match matches
  const sampleMatches = [
    {
      number: 1,
      line1: "அகர முதல எழுத்தெல்லாம் ஆதி",
      line2: "பகவன் முதற்றே உலகு.",
      translation: "A, as its first of letters, every speech maintains; The Primal Deity is first through all the world's domains.",
      relevance: "God is the absolute beginning of all creation and speech, which matches your spiritual guidance query perfectly."
    },
    {
      number: 8,
      line1: "அறவாழி அந்தணன் தாள்சேர்ந்தார்க் கல்லால்",
      line2: "பிறவாழி நீந்தல் அரிது.",
      translation: "Unless you reach the feet of the Lord of Virtue, you cannot cross the ocean of other earthly desires.",
      relevance: "Virtuous living acts as the only floating mechanism to navigate the storm-tossed seas of desires."
    },
    {
      number: 4,
      line1: "வேண்டுதல் வேண்டாமை இலானடி சேர்ந்தார்க்கு",
      line2: "யாண்டும் இடும்பை இல.",
      translation: "No evil can come to those who have joined the feet of Him who has neither desires nor aversion.",
      relevance: "Teaches detachment from love or hate as the paramount key to eternal freedom from sorrow."
    }
  ];

  return sampleMatches.filter(m => {
    return m.line1.toLowerCase().includes(normQuery) || 
           m.line2.toLowerCase().includes(normQuery) || 
           m.translation.toLowerCase().includes(normQuery) ||
           normQuery.includes("god") || normQuery.includes("spirit") || normQuery.includes("virtue") || normQuery.includes("அன்பு");
  }).slice(0, 5);
}
