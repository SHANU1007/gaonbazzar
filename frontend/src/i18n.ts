// 5-language translations for Gaon Bazzar AI
// hi = Hindi (default), en = English, as = Assamese, ta = Tamil, te = Telugu

export type Lang = "hi" | "en" | "as" | "ta" | "te";

export const LANG_LABELS: Record<Lang, string> = {
  hi: "हिंदी",
  en: "English",
  as: "অসমীয়া",
  ta: "தமிழ்",
  te: "తెలుగు",
};

export const LANG_LIST: Lang[] = ["hi", "en", "as", "ta", "te"];

type Dict = Record<Lang, string>;

const T = {
  app_name: { hi: "गाँव बाज़ार", en: "Gaon Bazaar", as: "গাঁৱ বজাৰ", ta: "காவ் பஜார்", te: "గావ్ బజార్" },
  welcome: { hi: "नमस्ते! स्वागत है", en: "Welcome!", as: "নমস্কাৰ!", ta: "வணக்கம்!", te: "నమస్తే!" },
  phone_label: { hi: "मोबाइल नंबर", en: "Phone Number", as: "মোবাইল নম্বৰ", ta: "மொபைல் எண்", te: "మొబైల్ నంబర్" },
  phone_placeholder: { hi: "10 अंक का नंबर डालें", en: "Enter 10 digit number", as: "১০ অংকৰ নম্বৰ", ta: "10 இலக்க எண்", te: "10 అంకెల నంబర్" },
  send_otp: { hi: "OTP भेजें", en: "Send OTP", as: "OTP পঠিয়াওক", ta: "OTP அனுப்பு", te: "OTP పంపండి" },
  otp_label: { hi: "OTP डालें", en: "Enter OTP", as: "OTP দিয়ক", ta: "OTP உள்ளிடு", te: "OTP నమోదు చేయండి" },
  verify: { hi: "जाँचें", en: "Verify", as: "পৰীক্ষা কৰক", ta: "சரிபார்", te: "ధృవీకరించు" },
  name_label: { hi: "आपका नाम", en: "Your Name", as: "আপোনাৰ নাম", ta: "உங்கள் பெயர்", te: "మీ పేరు" },
  shop_label: { hi: "दुकान का नाम", en: "Shop Name", as: "দোকানৰ নাম", ta: "கடை பெயர்", te: "షాప్ పేరు" },
  optional: { hi: "(वैकल्पिक)", en: "(optional)", as: "(বিকল্প)", ta: "(விருப்பம்)", te: "(ఐచ్ఛికం)" },
  dashboard: { hi: "मुख्य पेज", en: "Home", as: "ঘৰ", ta: "வீடு", te: "ముఖ్య పేజీ" },
  products: { hi: "सामान", en: "Products", as: "সামগ্ৰী", ta: "பொருட்கள்", te: "సామాను" },
  billing: { hi: "रसीद", en: "Bills", as: "ৰচিদ", ta: "ரசீது", te: "రసీదు" },
  ledger: { hi: "बही खाता", en: "Ledger", as: "বহী খাতা", ta: "கணக்கு", te: "ఖాతా" },
  transactions: { hi: "लेन-देन", en: "Transactions", as: "লেনদেন", ta: "பரிவர்த்தனை", te: "లావాదేవీలు" },
  daily_summary: { hi: "आज का हिसाब", en: "Today's Summary", as: "আজিৰ হিচাপ", ta: "இன்றைய சுருக்கம்", te: "నేటి సారాంశం" },
  cash_in: { hi: "पैसा आया", en: "Cash In", as: "পইছা আহিল", ta: "பணம் வந்தது", te: "డబ్బు వచ్చింది" },
  cash_out: { hi: "पैसा गया", en: "Cash Out", as: "পইছা গ'ল", ta: "பணம் சென்றது", te: "డబ్బు పోయింది" },
  closing_balance: { hi: "शाम का पैसा", en: "Closing Balance", as: "সন্ধিয়াৰ পইছা", ta: "மாலை இருப்பு", te: "సాయంత్రం బ్యాలెన్స్" },
  bills_today: { hi: "आज की रसीदें", en: "Bills Today", as: "আজিৰ ৰচিদ", ta: "இன்றைய ரசீதுகள்", te: "నేటి బిల్లులు" },
  total_udhar: { hi: "कुल उधार", en: "Total Udhar", as: "মুঠ ধাৰ", ta: "மொத்த கடன்", te: "మొత్తం ఉధర" },
  low_stock: { hi: "कम स्टॉक", en: "Low Stock", as: "কম ষ্টক", ta: "குறைந்த இருப்பு", te: "తక్కువ స్టాక్" },
  mandi_bhav: { hi: "मंडी भाव", en: "Mandi Prices", as: "মাণ্ডিৰ দাম", ta: "சந்தை விலை", te: "మండి ధరలు" },
  assistant: { hi: "AI सहायक", en: "AI Helper", as: "AI সহায়ক", ta: "AI உதவி", te: "AI సహాయకుడు" },
  add_product: { hi: "नया सामान जोड़ें", en: "Add Product", as: "নতুন সামগ্ৰী", ta: "புதிய பொருள்", te: "కొత్త వస్తువు" },
  product_name: { hi: "सामान का नाम", en: "Product Name", as: "সামগ্ৰীৰ নাম", ta: "பொருள் பெயர்", te: "వస్తువు పేరు" },
  price: { hi: "दाम (₹)", en: "Price (₹)", as: "দাম (₹)", ta: "விலை (₹)", te: "ధర (₹)" },
  qty: { hi: "मात्रा", en: "Qty", as: "পৰিমাণ", ta: "அளவு", te: "పరిమాణం" },
  unit: { hi: "इकाई", en: "Unit", as: "একক", ta: "அலகு", te: "యూనిట్" },
  category: { hi: "श्रेणी", en: "Category", as: "শ্ৰেণী", ta: "வகை", te: "వర్గం" },
  save: { hi: "सेव करें", en: "Save", as: "ছেভ কৰক", ta: "சேமி", te: "సేవ్" },
  cancel: { hi: "रद्द", en: "Cancel", as: "বাতিল", ta: "ரத்து", te: "రద్దు" },
  delete: { hi: "हटाएं", en: "Delete", as: "মচক", ta: "நீக்கு", te: "తొలగించు" },
  edit: { hi: "बदलें", en: "Edit", as: "সলনি", ta: "திருத்து", te: "మార్చు" },
  new_bill: { hi: "नई रसीद", en: "New Bill", as: "নতুন ৰচিদ", ta: "புதிய ரசீது", te: "కొత్త బిల్లు" },
  customer: { hi: "ग्राहक", en: "Customer", as: "গ্ৰাহক", ta: "வாடிக்கையாளர்", te: "వినియోగదారు" },
  walk_in: { hi: "साधारण ग्राहक", en: "Walk-in", as: "সাধাৰণ", ta: "வாக்கிங்", te: "సాధారణ" },
  add_item: { hi: "सामान जोड़ें", en: "Add Item", as: "সামগ্ৰী যোগ", ta: "சேர்க்க", te: "జోడించండి" },
  total: { hi: "कुल", en: "Total", as: "মুঠ", ta: "மொத்தம்", te: "మొత్తం" },
  subtotal: { hi: "उप-कुल", en: "Subtotal", as: "উপ-মুঠ", ta: "துணை மொத்தம்", te: "ఉప మొత్తం" },
  gst: { hi: "GST %", en: "GST %", as: "GST %", ta: "GST %", te: "GST %" },
  payment_mode: { hi: "भुगतान का तरीका", en: "Payment Mode", as: "পেমেন্ট", ta: "கட்டண முறை", te: "చెల్లింపు విధానం" },
  cash: { hi: "नकद", en: "Cash", as: "নগদ", ta: "ரொக்கம்", te: "నగదు" },
  upi: { hi: "UPI", en: "UPI", as: "UPI", ta: "UPI", te: "UPI" },
  udhar: { hi: "उधार", en: "Credit (Udhar)", as: "ধাৰ", ta: "கடன்", te: "ఉధర" },
  partial: { hi: "आधा-आधा", en: "Partial", as: "অংশিক", ta: "பகுதி", te: "పాక్షిక" },
  barter: { hi: "वस्तु विनिमय", en: "Barter", as: "বিনিময়", ta: "பண்டமாற்று", te: "మార్పిడి" },
  amount_paid: { hi: "अभी दिया", en: "Paid Now", as: "এতিয়া দিলে", ta: "இப்போது கொடுத்தது", te: "ఇప్పుడు ఇచ్చింది" },
  create_bill: { hi: "रसीद बनाएं", en: "Create Bill", as: "ৰচিদ বনাওক", ta: "ரசீது உருவாக்கு", te: "బిల్లు సృష్టించు" },
  share_whatsapp: { hi: "WhatsApp पर भेजें", en: "Share on WhatsApp", as: "WhatsApp পঠিয়াওক", ta: "WhatsApp அனுப்பு", te: "WhatsApp పంపండి" },
  download_excel: { hi: "Excel डाउनलोड", en: "Download Excel", as: "Excel ডাউনলোড", ta: "Excel பதிவிறக்கு", te: "Excel డౌన్‌లోడ్" },
  remind: { hi: "याद दिलाएं", en: "Remind", as: "মনত পেলাওক", ta: "நினைவூட்டு", te: "గుర్తు చేయి" },
  add_repayment: { hi: "उधार चुकता", en: "Record Payment", as: "ধাৰ পৰিশোধ", ta: "கட்டணம் பதிவு", te: "చెల్లింపు నమోదు" },
  saved: { hi: "सेव हो गया ✓", en: "Saved ✓", as: "ছেভ হ'ল ✓", ta: "சேமிக்கப்பட்டது ✓", te: "సేవ్ అయ్యింది ✓" },
  empty_products: { hi: "अभी कोई सामान नहीं। नया जोड़ें!", en: "No products yet. Add one!", as: "এতিয়ালৈ সামগ্ৰী নাই", ta: "பொருட்கள் இல்லை", te: "ఇంకా వస్తువులు లేవు" },
  empty_bills: { hi: "अभी कोई रसीद नहीं", en: "No bills yet", as: "এতিয়ালৈ ৰচিদ নাই", ta: "ரசீதுகள் இல்லை", te: "ఇంకా బిల్లులు లేవు" },
  empty_txn: { hi: "अभी कोई लेन-देन नहीं", en: "No transactions yet", as: "এতিয়ালৈ লেনদেন নাই", ta: "பரிவர்த்தனை இல்லை", te: "లావాదేవీలు లేవు" },
  empty_customers: { hi: "कोई ग्राहक उधार में नहीं", en: "No udhar customers", as: "ধাৰৰ গ্ৰাহক নাই", ta: "கடன் வாடிக்கையாளர் இல்லை", te: "ఉధర వినియోగదారులు లేరు" },
  add_txn: { hi: "लेन-देन जोड़ें", en: "Add Transaction", as: "লেনদেন যোগ", ta: "பரிவர்த்தனை சேர்", te: "లావాదేవీ జోడించు" },
  paisa_aaya: { hi: "पैसा आया", en: "Cash In", as: "পইছা আহিল", ta: "பணம் வந்தது", te: "డబ్బు వచ్చింది" },
  paisa_gaya: { hi: "पैसा गया", en: "Cash Out", as: "পইছা গ'ল", ta: "பணம் சென்றது", te: "డబ్బు పోయింది" },
  notes: { hi: "टिप्पणी", en: "Notes", as: "টোকা", ta: "குறிப்பு", te: "గమనికలు" },
  ai_greeting: { hi: "नमस्ते दोस्त! मैं गाँव बाज़ार AI हूँ। कैसे मदद करूँ?", en: "Hello friend! I'm Gaon Bazaar AI. How can I help?", as: "নমস্কাৰ! মই Gaon Bazaar AI। কেনেকৈ সহায় কৰিম?", ta: "வணக்கம்! நான் Gaon Bazaar AI. எப்படி உதவலாம்?", te: "నమస్తే! నేను Gaon Bazaar AI. ఎలా సహాయం చేయను?" },
  type_message: { hi: "अपनी बात लिखें...", en: "Type your message...", as: "বাৰ্তা লিখক...", ta: "செய்தி எழுதவும்...", te: "మెసేజ్ టైప్ చేయండి..." },
  send: { hi: "भेजें", en: "Send", as: "পঠিয়াওক", ta: "அனுப்பு", te: "పంపండి" },
  voice_record: { hi: "बोलकर बताएं", en: "Tap to speak", as: "মাতি কওক", ta: "பேசவும்", te: "మాట్లాడండి" },
  voice_stop: { hi: "बंद करें", en: "Stop", as: "বন্ধ", ta: "நிறுத்து", te: "ఆపు" },
  recording: { hi: "रिकॉर्ड हो रहा है...", en: "Recording...", as: "ৰেকৰ্ড হৈ আছে...", ta: "பதிவாகிறது...", te: "రికార్డ్ అవుతోంది..." },
  add: { hi: "जोड़ें", en: "Add", as: "যোগ", ta: "சேர்", te: "జోడించు" },
  add_customer: { hi: "नया ग्राहक", en: "New Customer", as: "নতুন গ্ৰাহক", ta: "புதிய வாடிக்கையாளர்", te: "కొత్త వినియోగదారు" },
  village: { hi: "गाँव", en: "Village", as: "গাঁও", ta: "கிராமம்", te: "గ్రామం" },
  balance: { hi: "बाकी", en: "Balance", as: "বাকী", ta: "மீதம்", te: "మిగతా" },
  view_all: { hi: "सब देखें", en: "View All", as: "সকলো চাওক", ta: "எல்லாம் காண்", te: "అన్నీ చూడండి" },
  greeting_hi: { hi: "नमस्ते", en: "Hello", as: "নমস্কাৰ", ta: "வணக்கம்", te: "నమస్తే" },
  trend_up: { hi: "बेचने का अच्छा समय", en: "Good time to sell", as: "বিক্ৰীৰ ভাল সময়", ta: "விற்க நல்ல நேரம்", te: "అమ్మడానికి మంచి సమయం" },
  trend_down: { hi: "दाम घट रहे हैं", en: "Prices falling", as: "দাম কমিছে", ta: "விலை குறைகிறது", te: "ధరలు తగ్గుతున్నాయి" },
  trend_stable: { hi: "स्थिर", en: "Stable", as: "স্থিৰ", ta: "நிலையான", te: "స్థిరం" },
  per_quintal: { hi: "/क्विंटल", en: "/Quintal", as: "/কুইণ্টেল", ta: "/குவிண்டால்", te: "/క్వింటాల్" },
  logout: { hi: "लॉग आउट", en: "Logout", as: "লগ আউট", ta: "வெளியேறு", te: "లాగౌట్" },
};

export type TKey = keyof typeof T;

export function tr(key: TKey, lang: Lang): string {
  const dict = T[key] as Dict | undefined;
  if (!dict) return key;
  return dict[lang] || dict.hi || key;
}
