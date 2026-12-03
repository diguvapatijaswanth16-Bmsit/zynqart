export const LANGUAGES = [
  { code: "en", label: "English", native: "English", speech: "en-IN", llm: "English" },
  { code: "te", label: "Telugu", native: "తెలుగు", speech: "te-IN", llm: "Telugu (తెలుగు script)" },
  { code: "hi", label: "Hindi", native: "हिन्दी", speech: "hi-IN", llm: "Hindi (Devanagari script)" },
  { code: "ta", label: "Tamil", native: "தமிழ்", speech: "ta-IN", llm: "Tamil (தமிழ் script)" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ", speech: "kn-IN", llm: "Kannada (ಕನ್ನಡ script)" },
  { code: "ml", label: "Malayalam", native: "മലയാളം", speech: "ml-IN", llm: "Malayalam (മലയാളം script)" },
  { code: "bn", label: "Bengali", native: "বাংলা", speech: "bn-IN", llm: "Bengali (বাংলা script)" },
  { code: "mr", label: "Marathi", native: "मराठी", speech: "mr-IN", llm: "Marathi (Devanagari script)" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

export function languageOf(code: string) {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

interface Copy {
  assistantTagline: string;
  placeholder: string;
  clarify: string;
  noMatch: string;
  fallbackNote: string;
  budgetNote: string;
  why: string;
  listen: string;
  stopListening: string;
  suggestions: [string, string, string];
}

export const COPY: Record<LangCode, Copy> = {
  en: {
    assistantTagline: "Describe what you need in your own words.",
    placeholder: "e.g. lightweight laptop for coding around 60k, good battery",
    clarify: "One quick question so I don't guess:",
    noMatch: "I couldn't find something that fits all of that. Here is the closest I have — tell me what you can flex (budget or features).",
    fallbackNote: "Answered with Zynqart's rule-based matcher (category · tags · budget · rating).",
    budgetNote: "closest to your budget",
    why: "Why this?",
    listen: "Tap to speak",
    stopListening: "Listening… tap to stop",
    suggestions: [
      "Lightweight laptop for coding around ₹60,000 with good battery",
      "Best camera phone under ₹30,000 for travel photos",
      "Formal outfit for an interview under ₹5,000",
    ],
  },
  te: {
    assistantTagline: "మీకు ఏం కావాలో మీ మాటల్లోనే చెప్పండి.",
    placeholder: "ఉదా: కోడింగ్ కోసం 60 వేల లోపు తేలికైన ల్యాప్‌టాప్, మంచి బ్యాటరీ",
    clarify: "ఊహించకుండా ఒక చిన్న ప్రశ్న:",
    noMatch: "మీ అవసరాలన్నీ కలిపి ఉన్న ప్రొడక్ట్ దొరకలేదు. దగ్గరగా ఉన్నవి ఇక్కడ ఉన్నాయి — బడ్జెట్ లేదా ఫీచర్‌లలో ఏది మార్చుకోగలరో చెప్పండి.",
    fallbackNote: "Zynqart నియమాల ఆధారంగా (కేటగిరీ · ట్యాగ్‌లు · బడ్జెట్ · రేటింగ్) సమాధానం.",
    budgetNote: "మీ బడ్జెట్‌కు దగ్గరగా",
    why: "ఎందుకు ఇది?",
    listen: "మాట్లాడటానికి నొక్కండి",
    stopListening: "వింటున్నాను… ఆపడానికి నొక్కండి",
    suggestions: [
      "కోడింగ్ కోసం ₹60,000 లోపు తేలికైన ల్యాప్‌టాప్, మంచి బ్యాటరీ కావాలి",
      "₹30,000 లోపు మంచి కెమెరా ఫోన్ కావాలి",
      "ఇంటర్వ్యూ కోసం ₹5,000 లోపు ఫార్మల్ డ్రెస్",
    ],
  },
  hi: {
    assistantTagline: "आपको क्या चाहिए, अपने शब्दों में बताइए।",
    placeholder: "जैसे: कोडिंग के लिए 60 हज़ार के अंदर हल्का लैपटॉप, अच्छी बैटरी",
    clarify: "अंदाज़ा लगाने से पहले एक छोटा सवाल:",
    noMatch: "आपकी सभी ज़रूरतें एक साथ पूरी करने वाला प्रोडक्ट नहीं मिला। सबसे नज़दीकी विकल्प नीचे हैं — बजट या फीचर में क्या बदल सकते हैं बताइए।",
    fallbackNote: "Zynqart के नियम-आधारित मैचर (श्रेणी · टैग · बजट · रेटिंग) से उत्तर।",
    budgetNote: "आपके बजट के सबसे करीब",
    why: "यह क्यों?",
    listen: "बोलने के लिए दबाएँ",
    stopListening: "सुन रहा हूँ… रोकने के लिए दबाएँ",
    suggestions: [
      "कोडिंग के लिए ₹60,000 के अंदर हल्का लैपटॉप, अच्छी बैटरी",
      "₹30,000 के अंदर सबसे अच्छा कैमरा फोन",
      "इंटरव्यू के लिए ₹5,000 के अंदर फॉर्मल कपड़े",
    ],
  },
  ta: {
    assistantTagline: "உங்களுக்கு என்ன வேண்டும் என்று உங்கள் வார்த்தைகளில் சொல்லுங்கள்.",
    placeholder: "உதா: கோடிங்கிற்கு ₹60,000க்குள் இலகுவான லேப்டாப், நல்ல பேட்டரி",
    clarify: "ஊகிக்காமல் ஒரு சிறு கேள்வி:",
    noMatch: "உங்கள் தேவைகள் அனைத்தையும் பூர்த்தி செய்யும் பொருள் கிடைக்கவில்லை. அருகிலுள்ளவை கீழே உள்ளன — பட்ஜெட் அல்லது அம்சத்தில் எதை மாற்றலாம் என்று சொல்லுங்கள்.",
    fallbackNote: "Zynqart விதி அடிப்படையிலான பொருத்தம் (வகை · குறிச்சொல் · பட்ஜெட் · மதிப்பீடு).",
    budgetNote: "உங்கள் பட்ஜெட்டுக்கு மிக அருகில்",
    why: "ஏன் இது?",
    listen: "பேச தட்டவும்",
    stopListening: "கேட்கிறேன்… நிறுத்த தட்டவும்",
    suggestions: [
      "கோடிங்கிற்கு ₹60,000க்குள் இலகுவான லேப்டாப், நல்ல பேட்டரி",
      "₹30,000க்குள் சிறந்த கேமரா போன்",
      "நேர்காணலுக்கு ₹5,000க்குள் முறையான உடை",
    ],
  },
  kn: {
    assistantTagline: "ನಿಮಗೆ ಏನು ಬೇಕು ಎಂದು ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ಹೇಳಿ.",
    placeholder: "ಉದಾ: ಕೋಡಿಂಗ್‌ಗಾಗಿ ₹60,000 ಒಳಗೆ ಹಗುರ ಲ್ಯಾಪ್‌ಟಾಪ್, ಉತ್ತಮ ಬ್ಯಾಟರಿ",
    clarify: "ಊಹಿಸದಿರಲು ಒಂದು ಸಣ್ಣ ಪ್ರಶ್ನೆ:",
    noMatch: "ನಿಮ್ಮ ಎಲ್ಲಾ ಅಗತ್ಯಗಳಿಗೆ ಹೊಂದುವ ಉತ್ಪನ್ನ ಸಿಗಲಿಲ್ಲ. ಹತ್ತಿರದ ಆಯ್ಕೆಗಳು ಕೆಳಗಿವೆ — ಬಜೆಟ್ ಅಥವಾ ವೈಶಿಷ್ಟ್ಯ ಯಾವುದನ್ನು ಬದಲಿಸಬಹುದು ಹೇಳಿ.",
    fallbackNote: "Zynqart ನಿಯಮ ಆಧಾರಿತ ಹೊಂದಾಣಿಕೆ (ವರ್ಗ · ಟ್ಯಾಗ್ · ಬಜೆಟ್ · ರೇಟಿಂಗ್).",
    budgetNote: "ನಿಮ್ಮ ಬಜೆಟ್‌ಗೆ ಹತ್ತಿರ",
    why: "ಇದು ಏಕೆ?",
    listen: "ಮಾತನಾಡಲು ಒತ್ತಿ",
    stopListening: "ಕೇಳುತ್ತಿದ್ದೇನೆ… ನಿಲ್ಲಿಸಲು ಒತ್ತಿ",
    suggestions: [
      "ಕೋಡಿಂಗ್‌ಗಾಗಿ ₹60,000 ಒಳಗೆ ಹಗುರ ಲ್ಯಾಪ್‌ಟಾಪ್, ಉತ್ತಮ ಬ್ಯಾಟರಿ",
      "₹30,000 ಒಳಗೆ ಉತ್ತಮ ಕ್ಯಾಮೆರಾ ಫೋನ್",
      "ಸಂದರ್ಶನಕ್ಕೆ ₹5,000 ಒಳಗೆ ಔಪಚಾರಿಕ ಉಡುಪು",
    ],
  },
  ml: {
    assistantTagline: "നിങ്ങൾക്ക് എന്ത് വേണമെന്ന് സ്വന്തം വാക്കുകളിൽ പറയൂ.",
    placeholder: "ഉദാ: കോഡിംഗിനായി ₹60,000നുള്ളിൽ ഭാരം കുറഞ്ഞ ലാപ്‌ടോപ്പ്, നല്ല ബാറ്ററി",
    clarify: "ഊഹിക്കാതിരിക്കാൻ ഒരു ചെറിയ ചോദ്യം:",
    noMatch: "നിങ്ങളുടെ എല്ലാ ആവശ്യങ്ങളും ഒത്തുപോകുന്ന ഉൽപ്പന്നം കണ്ടെത്തിയില്ല. അടുത്ത ഓപ്ഷനുകൾ താഴെയുണ്ട് — ബജറ്റോ സവിശേഷതയോ ഏത് മാറ്റാമെന്ന് പറയൂ.",
    fallbackNote: "Zynqart നിയമാധിഷ്ഠിത മാച്ചർ (വിഭാഗം · ടാഗ് · ബജറ്റ് · റേറ്റിംഗ്).",
    budgetNote: "നിങ്ങളുടെ ബജറ്റിനോട് ഏറ്റവും അടുത്ത്",
    why: "എന്തുകൊണ്ട് ഇത്?",
    listen: "സംസാരിക്കാൻ ടാപ്പ് ചെയ്യൂ",
    stopListening: "കേൾക്കുന്നു… നിർത്താൻ ടാപ്പ് ചെയ്യൂ",
    suggestions: [
      "കോഡിംഗിനായി ₹60,000നുള്ളിൽ ഭാരം കുറഞ്ഞ ലാപ്‌ടോപ്പ്, നല്ല ബാറ്ററി",
      "₹30,000നുള്ളിൽ മികച്ച ക്യാമറ ഫോൺ",
      "ഇന്റർവ്യൂവിനായി ₹5,000നുള്ളിൽ ഫോർമൽ വസ്ത്രം",
    ],
  },
  bn: {
    assistantTagline: "আপনার কী দরকার, নিজের ভাষায় বলুন।",
    placeholder: "যেমন: কোডিংয়ের জন্য ₹৬০,০০০-এর মধ্যে হালকা ল্যাপটপ, ভালো ব্যাটারি",
    clarify: "অনুমান না করার জন্য একটি ছোট প্রশ্ন:",
    noMatch: "আপনার সব চাহিদা একসাথে মেটায় এমন পণ্য পাইনি। নিকটতম বিকল্পগুলো নিচে আছে — বাজেট না ফিচার বদলাতে পারেন বলুন।",
    fallbackNote: "Zynqart-এর নিয়মভিত্তিক ম্যাচার (বিভাগ · ট্যাগ · বাজেট · রেটিং)।",
    budgetNote: "আপনার বাজেটের সবচেয়ে কাছাকাছি",
    why: "কেন এটি?",
    listen: "বলতে ট্যাপ করুন",
    stopListening: "শুনছি… থামাতে ট্যাপ করুন",
    suggestions: [
      "কোডিংয়ের জন্য ₹60,000-এর মধ্যে হালকা ল্যাপটপ, ভালো ব্যাটারি",
      "₹30,000-এর মধ্যে সেরা ক্যামেরা ফোন",
      "ইন্টারভিউয়ের জন্য ₹5,000-এর মধ্যে ফর্মাল পোশাক",
    ],
  },
  mr: {
    assistantTagline: "तुम्हाला काय हवे ते तुमच्या शब्दांत सांगा.",
    placeholder: "उदा: कोडिंगसाठी ₹६०,००० च्या आत हलका लॅपटॉप, चांगली बॅटरी",
    clarify: "अंदाज न लावण्यासाठी एक छोटा प्रश्न:",
    noMatch: "तुमच्या सर्व गरजा पूर्ण करणारे उत्पादन सापडले नाही. जवळचे पर्याय खाली आहेत — बजेट की फीचर बदलू शकता ते सांगा.",
    fallbackNote: "Zynqart च्या नियम-आधारित मॅचरने (श्रेणी · टॅग · बजेट · रेटिंग) उत्तर.",
    budgetNote: "तुमच्या बजेटच्या सर्वात जवळ",
    why: "हे का?",
    listen: "बोलण्यासाठी टॅप करा",
    stopListening: "ऐकत आहे… थांबवण्यासाठी टॅप करा",
    suggestions: [
      "कोडिंगसाठी ₹60,000 च्या आत हलका लॅपटॉप, चांगली बॅटरी",
      "₹30,000 च्या आत सर्वोत्तम कॅमेरा फोन",
      "इंटरव्ह्यूसाठी ₹5,000 च्या आत फॉर्मल कपडे",
    ],
  },
};

export function copyFor(code: string): Copy {
  return COPY[(code as LangCode) in COPY ? (code as LangCode) : "en"];
}

/** Headings used by the offline rule-based matcher so it still answers in-language. */
export const RULES_COPY: Record<LangCode, { heading: string; from: string; note: string }> = {
  en: { heading: "Best matches for you", from: "from the catalogue", note: "Rule-based match" },
  te: { heading: "మీకు సరిపోయే ఉత్తమ ఎంపికలు", from: "కేటలాగ్ నుండి", note: "నియమాల ఆధారిత సమాధానం" },
  hi: { heading: "आपके लिए सबसे अच्छे विकल्प", from: "कैटलॉग से", note: "नियम-आधारित उत्तर" },
  ta: { heading: "உங்களுக்கு சிறந்த தேர்வுகள்", from: "பட்டியலில் இருந்து", note: "விதி அடிப்படையிலான பதில்" },
  kn: { heading: "ನಿಮಗೆ ಉತ್ತಮ ಆಯ್ಕೆಗಳು", from: "ಪಟ್ಟಿಯಿಂದ", note: "ನಿಯಮ ಆಧಾರಿತ ಉತ್ತರ" },
  ml: { heading: "നിങ്ങൾക്ക് അനുയോജ്യമായ തിരഞ്ഞെടുപ്പുകൾ", from: "കാറ്റലോഗിൽ നിന്ന്", note: "നിയമാധിഷ്ഠിത ഉത്തരം" },
  bn: { heading: "আপনার জন্য সেরা পছন্দ", from: "ক্যাটালগ থেকে", note: "নিয়মভিত্তিক উত্তর" },
  mr: { heading: "तुमच्यासाठी सर्वोत्तम पर्याय", from: "कॅटलॉगमधून", note: "नियम-आधारित उत्तर" },
};


export const CHAT_WIDGET_COPY = {
  en: { title: "Zynqart AI", subtitle: "Your shopping assistant", greeting: "Hi! Tell me what you're looking for, your budget, or the features you need.", placeholder: "Ask about a product...", send: "Send", open: "Open AI chat", close: "Close chat", thinking: "Thinking…", failed: "I couldn't connect right now. Please try again.", powered: "Replies follow your selected website language." },
  te: { title: "Zynqart AI", subtitle: "మీ షాపింగ్ సహాయకుడు", greeting: "నమస్కారం! మీకు కావాల్సిన ఉత్పత్తి, బడ్జెట్ లేదా ఫీచర్ల గురించి చెప్పండి.", placeholder: "ఉత్పత్తి గురించి అడగండి...", send: "పంపండి", open: "AI చాట్ తెరవండి", close: "చాట్ మూసివేయండి", thinking: "ఆలోచిస్తోంది…", failed: "ఇప్పుడు కనెక్ట్ కాలేకపోయాను. మళ్లీ ప్రయత్నించండి.", powered: "సమాధానాలు మీరు ఎంచుకున్న వెబ్‌సైట్ భాషలో ఉంటాయి." },
  hi: { title: "Zynqart AI", subtitle: "आपका शॉपिंग सहायक", greeting: "नमस्ते! बताइए आपको कौन-सा उत्पाद, बजट या फीचर चाहिए।", placeholder: "किसी उत्पाद के बारे में पूछें...", send: "भेजें", open: "AI चैट खोलें", close: "चैट बंद करें", thinking: "सोच रहा है…", failed: "अभी कनेक्ट नहीं हो पाया। कृपया फिर कोशिश करें।", powered: "जवाब आपकी चुनी हुई वेबसाइट भाषा में होंगे।" },
  ta: { title: "Zynqart AI", subtitle: "உங்கள் ஷாப்பிங் உதவியாளர்", greeting: "வணக்கம்! உங்களுக்கு தேவையான பொருள், பட்ஜெட் அல்லது அம்சங்களைச் சொல்லுங்கள்.", placeholder: "ஒரு பொருளைப் பற்றி கேளுங்கள்...", send: "அனுப்பு", open: "AI அரட்டையைத் திற", close: "அரட்டையை மூடு", thinking: "சிந்திக்கிறது…", failed: "இப்போது இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.", powered: "பதில்கள் நீங்கள் தேர்ந்தெடுத்த இணையதள மொழியில் வரும்." },
  kn: { title: "Zynqart AI", subtitle: "ನಿಮ್ಮ ಶಾಪಿಂಗ್ ಸಹಾಯಕ", greeting: "ನಮಸ್ಕಾರ! ನಿಮಗೆ ಬೇಕಾದ ಉತ್ಪನ್ನ, ಬಜೆಟ್ ಅಥವಾ ವೈಶಿಷ್ಟ್ಯಗಳನ್ನು ತಿಳಿಸಿ.", placeholder: "ಉತ್ಪನ್ನದ ಬಗ್ಗೆ ಕೇಳಿ...", send: "ಕಳುಹಿಸಿ", open: "AI ಚಾಟ್ ತೆರೆಯಿರಿ", close: "ಚಾಟ್ ಮುಚ್ಚಿ", thinking: "ಯೋಚಿಸುತ್ತಿದೆ…", failed: "ಈಗ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.", powered: "ಉತ್ತರಗಳು ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ವೆಬ್‌ಸೈಟ್ ಭಾಷೆಯಲ್ಲಿರುತ್ತವೆ." },
  ml: { title: "Zynqart AI", subtitle: "നിങ്ങളുടെ ഷോപ്പിംഗ് സഹായി", greeting: "നമസ്കാരം! നിങ്ങൾക്ക് വേണ്ട ഉൽപ്പന്നം, ബജറ്റ്, അല്ലെങ്കിൽ സവിശേഷതകൾ പറയൂ.", placeholder: "ഒരു ഉൽപ്പന്നത്തെക്കുറിച്ച് ചോദിക്കൂ...", send: "അയയ്ക്കുക", open: "AI ചാറ്റ് തുറക്കുക", close: "ചാറ്റ് അടയ്ക്കുക", thinking: "ചിന്തിക്കുന്നു…", failed: "ഇപ്പോൾ ബന്ധപ്പെടാനായില്ല. വീണ്ടും ശ്രമിക്കൂ.", powered: "നിങ്ങൾ തിരഞ്ഞെടുത്ത വെബ്സൈറ്റ് ഭാഷയിൽ മറുപടികൾ ലഭിക്കും." },
  bn: { title: "Zynqart AI", subtitle: "আপনার কেনাকাটার সহায়ক", greeting: "হ্যালো! আপনি কী পণ্য খুঁজছেন, আপনার বাজেট বা প্রয়োজনীয় বৈশিষ্ট্য জানান।", placeholder: "কোনো পণ্য সম্পর্কে জিজ্ঞাসা করুন...", send: "পাঠান", open: "AI চ্যাট খুলুন", close: "চ্যাট বন্ধ করুন", thinking: "ভাবছে…", failed: "এখন সংযোগ করা যাচ্ছে না। আবার চেষ্টা করুন।", powered: "উত্তর আপনার নির্বাচিত ওয়েবসাইটের ভাষায় দেওয়া হবে।" },
  mr: { title: "Zynqart AI", subtitle: "तुमचा शॉपिंग सहाय्यक", greeting: "नमस्कार! तुम्हाला कोणते उत्पादन, बजेट किंवा वैशिष्ट्ये हवी आहेत ते सांगा.", placeholder: "उत्पादनाबद्दल विचारा...", send: "पाठवा", open: "AI चॅट उघडा", close: "चॅट बंद करा", thinking: "विचार करत आहे…", failed: "आत्ता कनेक्ट होऊ शकले नाही. पुन्हा प्रयत्न करा.", powered: "उत्तरे तुम्ही निवडलेल्या वेबसाइटच्या भाषेत असतील." },
} as const;

export const UI_COPY = {
  en: { assistant: "Assistant", explore: "Explore", livePrices: "Live prices", compare: "Compare", budget: "Budget", wishlist: "Wishlist", signIn: "Sign in", signOut: "Sign out", wishlistAlerts: "Wishlist & alerts", footerTagline: "Find the right product, not just any product.", project: "Built for ETC project: AI in E-Commerce", skip: "Skip to content", clear: "Clear comparison" },
  te: { assistant: "సహాయకుడు", explore: "అన్వేషించండి", livePrices: "ప్రత్యక్ష ధరలు", compare: "పోల్చండి", budget: "బడ్జెట్", wishlist: "కోరికల జాబితా", signIn: "సైన్ ఇన్", signOut: "సైన్ అవుట్", wishlistAlerts: "కోరికల జాబితా & అలర్ట్‌లు", footerTagline: "ఏదో ఒకటి కాదు, సరైన ఉత్పత్తిని కనుగొనండి.", project: "ETC ప్రాజెక్ట్ కోసం: ఈ-కామర్స్‌లో AI", skip: "విషయానికి వెళ్లండి", clear: "పోలికను తొలగించండి" },
  hi: { assistant: "सहायक", explore: "खोजें", livePrices: "लाइव कीमतें", compare: "तुलना करें", budget: "बजट", wishlist: "इच्छा सूची", signIn: "साइन इन", signOut: "साइन आउट", wishlistAlerts: "इच्छा सूची और अलर्ट", footerTagline: "सिर्फ कोई नहीं, सही उत्पाद खोजें।", project: "ETC प्रोजेक्ट: ई-कॉमर्स में AI", skip: "मुख्य सामग्री पर जाएँ", clear: "तुलना साफ़ करें" },
  ta: { assistant: "உதவியாளர்", explore: "ஆராயுங்கள்", livePrices: "நேரடி விலைகள்", compare: "ஒப்பிடு", budget: "பட்ஜெட்", wishlist: "விருப்பப்பட்டியல்", signIn: "உள்நுழை", signOut: "வெளியேறு", wishlistAlerts: "விருப்பப்பட்டியல் மற்றும் எச்சரிக்கைகள்", footerTagline: "எந்தப் பொருளையும் அல்ல, சரியான பொருளைக் கண்டறியுங்கள்.", project: "ETC திட்டம்: மின் வணிகத்தில் AI", skip: "உள்ளடக்கத்திற்குச் செல்", clear: "ஒப்பீட்டை அழி" },
  kn: { assistant: "ಸಹಾಯಕ", explore: "ಅನ್ವೇಷಿಸಿ", livePrices: "ನೇರ ಬೆಲೆಗಳು", compare: "ಹೋಲಿಸಿ", budget: "ಬಜೆಟ್", wishlist: "ಇಷ್ಟಪಟ್ಟಿಗಳು", signIn: "ಸೈನ್ ಇನ್", signOut: "ಸೈನ್ ಔಟ್", wishlistAlerts: "ಇಷ್ಟಪಟ್ಟಿಗಳು ಮತ್ತು ಎಚ್ಚರಿಕೆಗಳು", footerTagline: "ಯಾವುದೋ ಉತ್ಪನ್ನವಲ್ಲ, ಸರಿಯಾದ ಉತ್ಪನ್ನವನ್ನು ಹುಡುಕಿ.", project: "ETC ಯೋಜನೆ: ಇ-ಕಾಮರ್ಸ್‌ನಲ್ಲಿ AI", skip: "ವಿಷಯಕ್ಕೆ ತೆರಳಿ", clear: "ಹೋಲಿಕೆಯನ್ನು ತೆರವುಗೊಳಿಸಿ" },
  ml: { assistant: "സഹായി", explore: "പര്യവേക്ഷണം", livePrices: "തത്സമയ വിലകൾ", compare: "താരതമ്യം", budget: "ബജറ്റ്", wishlist: "ആഗ്രഹപ്പട്ടിക", signIn: "സൈൻ ഇൻ", signOut: "സൈൻ ഔട്ട്", wishlistAlerts: "ആഗ്രഹപ്പട്ടികയും അലേർട്ടുകളും", footerTagline: "ഏതെങ്കിലും ഉൽപ്പന്നമല്ല, ശരിയായ ഉൽപ്പന്നം കണ്ടെത്തൂ.", project: "ETC പ്രോജക്റ്റ്: ഇ-കൊമേഴ്‌സിലെ AI", skip: "ഉള്ളടക്കത്തിലേക്ക് പോകുക", clear: "താരതമ്യം മായ്ക്കുക" },
  bn: { assistant: "সহকারী", explore: "অন্বেষণ", livePrices: "লাইভ দাম", compare: "তুলনা", budget: "বাজেট", wishlist: "ইচ্ছেতালিকা", signIn: "সাইন ইন", signOut: "সাইন আউট", wishlistAlerts: "ইচ্ছেতালিকা ও সতর্কতা", footerTagline: "যেকোনো পণ্য নয়, সঠিক পণ্যটি খুঁজুন।", project: "ETC প্রকল্প: ই-কমার্সে AI", skip: "মূল বিষয়বস্তুতে যান", clear: "তুলনা মুছুন" },
  mr: { assistant: "सहाय्यक", explore: "शोधा", livePrices: "थेट किंमती", compare: "तुलना करा", budget: "बजेट", wishlist: "इच्छायादी", signIn: "साइन इन", signOut: "साइन आउट", wishlistAlerts: "इच्छायादी आणि सूचना", footerTagline: "कोणतेही उत्पादन नव्हे, योग्य उत्पादन शोधा.", project: "ETC प्रकल्प: ई-कॉमर्समधील AI", skip: "मजकुराकडे जा", clear: "तुलना साफ करा" },
} as const;

export function uiCopy(code: string) {
  return UI_COPY[(code in UI_COPY ? code : "en") as LangCode];
}


// Shared interface translations. Product names, retailer names, and specifications are intentionally excluded.
const UI_TRANSLATIONS: Partial<Record<LangCode, Record<string, string>>> = {
  te: {
    "AI Shopping Assistant": "AI షాపింగ్ సహాయకుడు",
    "New chat": "కొత్త చాట్",
    "Zynqart Assistant": "Zynqart సహాయకుడు",
    "Find the": "కనుగొనండి",
    "right product": "సరైన ఉత్పత్తిని",
    "not just any product.": "ఏదో ఒక ఉత్పత్తిని కాదు.",
    "Voice shopping": "వాయిస్ షాపింగ్",
    "Photo search": "ఫోటో ద్వారా శోధన",
    "8 languages": "8 భాషలు",
    "Every match explained": "ప్రతి సరిపోలికకు వివరణ",
    "Zynqart is thinking": "Zynqart ఆలోచిస్తోంది",
    "Enter to send · Shift+Enter for a new line": "పంపడానికి Enter · కొత్త లైన్ కోసం Shift+Enter",
    "Read this answer aloud": "ఈ సమాధానాన్ని చదవండి",
    "Search by image": "చిత్రం ద్వారా వెతకండి",
    "Upload a product photo": "ఉత్పత్తి ఫోటోను అప్‌లోడ్ చేయండి",
    "Send message": "సందేశం పంపండి",
    "Create account": "ఖాతా సృష్టించండి",
    "Sign in": "సైన్ ఇన్",
    "or": "లేదా",
    "All categories": "అన్ని వర్గాలు",
    "How value works": "విలువ ఎలా లెక్కించబడుతుంది",
    "Just above budget": "బడ్జెట్‌కు కొంచెం ఎక్కువ",
    "up to 10% over": "10% వరకు ఎక్కువ",
    "Price vs rating": "ధర మరియు రేటింగ్",
    "within budget": "బడ్జెట్‌లో",
    "stretch": "బడ్జెట్‌కు మించి",
    "What can your budget buy?": "మీ బడ్జెట్‌తో ఏమి కొనవచ్చు?",
    "Within budget": "బడ్జెట్‌లో",
    "Nothing fits this budget": "ఈ బడ్జెట్‌లో ఉత్పత్తులు లేవు",
    "Browse the catalogue": "క్యాటలాగ్‌ను చూడండి",
    "Clear": "తొలగించండి",
    "Order after comparing": "పోల్చిన తర్వాత ఆర్డర్ చేయండి",
    "Best match first": "ఉత్తమ సరిపోలిక మొదట",
    "top pick": "ఉత్తమ ఎంపిక",
    "AI verdict": "AI సూచన",
    "Pros": "ప్రయోజనాలు",
    "Cons": "లోపాలు",
    "Pick": "ఎంపిక",
    "Compare 2–4 products": "2–4 ఉత్పత్తులను పోల్చండి",
    "Compare your shortlist": "మీ ఎంపిక చేసిన ఉత్పత్తులను పోల్చండి",
    "Temporary catalogue estimates:": "తాత్కాలిక క్యాటలాగ్ అంచనాలు:",
    "Prices are sample reference estimates, not live retailer quotes. Product artwork is illustrative, not an authenticated retailer photo. Actual prices, discounts, delivery charges and availability may differ; verify them on the retailer’s website before buying.": "ఇక్కడి ధరలు నమూనా అంచనాలు మాత్రమే; ప్రత్యక్ష రిటైలర్ ధరలు కావు. ఉత్పత్తి చిత్రాలు సూచన కోసం మాత్రమే. నిజమైన ధరలు, తగ్గింపులు, డెలివరీ ఛార్జీలు మరియు లభ్యత మారవచ్చు. కొనుగోలు చేసే ముందు రిటైలర్ వెబ్‌సైట్‌లో నిర్ధారించండి.",
    "Scoring against your assistant request:": "మీ సహాయకుడి అభ్యర్థన ఆధారంగా స్కోరింగ్:",
    "Filters": "ఫిల్టర్లు",
    "Category": "వర్గం",
    "Price up to": "గరిష్ఠ ధర",
    "Minimum rating": "కనిష్ఠ రేటింగ్",
    "Brand": "బ్రాండ్",
    "Best match": "ఉత్తమ సరిపోలిక",
    "Price: low to high": "ధర: తక్కువ నుండి ఎక్కువ",
    "Price: high to low": "ధర: ఎక్కువ నుండి తక్కువ",
    "Top rated": "అత్యధిక రేటింగ్",
    "Retry": "మళ్లీ ప్రయత్నించండి",
    "Reset filters": "ఫిల్టర్లను రీసెట్ చేయండి",
    "Explore with match scores": "సరిపోలిక స్కోర్లతో అన్వేషించండి",
    "Product filters": "ఉత్పత్తి ఫిల్టర్లు",
    "Search names, specs or tags…": "పేర్లు, వివరాలు లేదా ట్యాగ్‌లను వెతకండి…",
    "Search products": "ఉత్పత్తులను వెతకండి",
    "Couldn't load the catalogue": "క్యాటలాగ్‌ను లోడ్ చేయలేకపోయాము",
    "No products match those filters": "ఆ ఫిల్టర్లకు సరిపోయే ఉత్పత్తులు లేవు",
    "Amazon API not connected": "Amazon API కనెక్ట్ కాలేదు",
    "Live retailer access still needs credentials.": "ప్రత్యక్ష రిటైలర్ యాక్సెస్‌కు ఇంకా ఆధారాలు అవసరం.",
    "Photo unavailable": "ఫోటో అందుబాటులో లేదు",
    "Live product prices": "ప్రత్యక్ష ఉత్పత్తి ధరలు",
    "Search retailer products": "రిటైలర్ ఉత్పత్తులను వెతకండి",
    "Live Flipkart offers": "ప్రత్యక్ష Flipkart ఆఫర్లు",
    "Sign in to sync": "సింక్ చేయడానికి సైన్ ఇన్ చేయండి",
    "Explore products": "ఉత్పత్తులను అన్వేషించండి",
    "Price-drop alerts": "ధర తగ్గింపు హెచ్చరికలు",
    "No price alerts yet": "ఇంకా ధర హెచ్చరికలు లేవు",
    "At your price": "మీరు నిర్ణయించిన ధరకు",
    "Your wishlist": "మీ కోరికల జాబితా",
    "No saved products yet": "ఇంకా ఉత్పత్తులు సేవ్ చేయలేదు",
    "Illustrative image": "ఉదాహరణ చిత్రం",
    "Estimated price": "అంచనా ధర",
    "View details": "వివరాలు చూడండి",
    "Added": "జోడించబడింది",
    "Compare": "పోల్చండి",
    "Colours": "రంగులు",
    "Sizes": "పరిమాణాలు",
    "Full specifications": "పూర్తి సాంకేతిక వివరాలు",
    "Price watch": "ధర పర్యవేక్షణ",
    "At its lowest": "అత్యల్ప ధర",
    "Today": "ఈ రోజు",
    "Lowest reached": "కనిష్ఠ ధర",
    "30-day high": "30 రోజుల గరిష్ఠ ధర",
    "Target price in rupees": "లక్ష్య ధర (రూపాయల్లో)",
    "Remove alert": "హెచ్చరిక తొలగించండి",
    "Alert me at this price": "ఈ ధరకు నాకు తెలియజేయండి",
    "Saved to wishlist": "కోరికల జాబితాలో సేవ్ అయింది",
    "Add to wishlist": "కోరికల జాబితాకు జోడించండి",
    "In comparison": "పోలికలో ఉంది",
    "Add to compare": "పోల్చడానికి జోడించండి",
    "Needs fit": "అవసరాలకు సరిపోలిక",
    "Use-case fit": "వినియోగానికి సరిపోలిక",
    "Budget fit": "బడ్జెట్‌కు సరిపోలిక",
    "Rating": "రేటింగ్",
    "Skip to content": "ప్రధాన విషయానికి వెళ్లండి",
    "Find the right product, not just any product.": "ఏదో ఒక ఉత్పత్తి కాదు, మీకు సరైన ఉత్పత్తిని కనుగొనండి.",
    "Built for ETC project: AI in E-Commerce": "ETC ప్రాజెక్ట్ కోసం: ఈ-కామర్స్‌లో AI",
  },
};

export function translateUiText(value: string, code: LangCode): string {
  const trimmed = value.trim();
  if (!trimmed) return value;
  const dictionaries = Object.values(UI_TRANSLATIONS);
  const original = dictionaries.flatMap((entry) => Object.entries(entry ?? {})).find(([, translated]) => translated === trimmed)?.[0] ?? trimmed;
  if (code === "en") return value.replace(trimmed, original);
  const dictionary = UI_TRANSLATIONS[code];
  if (!dictionary) return value;
  const translated = dictionary[original];
  if (translated) return value.replace(trimmed, translated);
  return value;
}
