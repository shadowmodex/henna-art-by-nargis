import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "hi";

type Dict = Record<string, { en: string; hi: string }>;

const dict: Dict = {
  "nav.home": { en: "Home", hi: "मुख्य" },
  "nav.about": { en: "About", hi: "परिचय" },
  "nav.gallery": { en: "Gallery", hi: "गैलरी" },
  "nav.services": { en: "Services", hi: "सेवाएँ" },
  "nav.reviews": { en: "Reviews", hi: "समीक्षाएँ" },
  "nav.contact": { en: "Contact", hi: "संपर्क" },
  "nav.booking": { en: "Book Now", hi: "बुक करें" },
  "hero.eyebrow": { en: "Timeless art. Eternal beauty.", hi: "कालातीत कला। शाश्वत सौंदर्य।" },
  "hero.title.1": { en: "Where Tradition", hi: "जहाँ परंपरा" },
  "hero.title.2": { en: "Meets Elegance", hi: "मिलती है सौंदर्य से" },
  "hero.sub": { en: "Bespoke mehndi crafted with devotion — for the moments that stay with you forever.", hi: "आपके अविस्मरणीय पलों के लिए, समर्पण से रची गई मेहंदी।" },
  "cta.book": { en: "Book an Appointment", hi: "अपॉइंटमेंट बुक करें" },
  "cta.whatsapp": { en: "Chat on WhatsApp", hi: "व्हाट्सएप पर बात करें" },
  "cta.explore": { en: "Explore the Portfolio", hi: "पोर्टफोलियो देखें" },
  "cta.viewAll": { en: "View all galleries", hi: "सभी गैलरी देखें" },
  "cta.discover": { en: "Discover our story", hi: "हमारी कहानी जानें" },
  "section.collection": { en: "The Collection", hi: "संग्रह" },
  "section.philosophy": { en: "Our Philosophy", hi: "हमारा दर्शन" },
  "section.about": { en: "About the Artist", hi: "कलाकार के बारे में" },
  "section.testimonials": { en: "In Their Words", hi: "उनके शब्दों में" },
  "section.services": { en: "Services", hi: "सेवाएँ" },
  "section.contact": { en: "Contact", hi: "संपर्क" },
  "empty.gallery": { en: "New collection coming soon.", hi: "नया संग्रह जल्द ही आ रहा है।" },
  "empty.reviews": { en: "Client stories will appear here soon.", hi: "ग्राहक कहानियाँ जल्द ही यहाँ दिखेंगी।" },
  "empty.services": { en: "Services are being curated.", hi: "सेवाएँ संकलित की जा रही हैं।" },
  "footer.tagline": { en: "Timeless mehndi for the moments that matter.", hi: "अनमोल पलों के लिए कालातीत मेहंदी।" },
  "footer.rights": { en: "All rights reserved.", hi: "सर्वाधिकार सुरक्षित।" },
  "booking.title": { en: "Reserve Your Date", hi: "अपनी तारीख आरक्षित करें" },
  "booking.sub": { en: "Share a few details and Nargis will personally confirm your appointment.", hi: "कुछ विवरण साझा करें, नर्गिस स्वयं आपकी अपॉइंटमेंट की पुष्टि करेंगी।" },
  "form.name": { en: "Full name", hi: "पूरा नाम" },
  "form.phone": { en: "Phone", hi: "फ़ोन" },
  "form.email": { en: "Email (optional)", hi: "ईमेल (वैकल्पिक)" },
  "form.date": { en: "Event date", hi: "आयोजन तिथि" },
  "form.time": { en: "Preferred time", hi: "पसंदीदा समय" },
  "form.service": { en: "Service", hi: "सेवा" },
  "form.location": { en: "Event location", hi: "स्थान" },
  "form.notes": { en: "Notes for Nargis", hi: "नर्गिस के लिए नोट्स" },
  "form.submit": { en: "Send request", hi: "अनुरोध भेजें" },
  "form.success": { en: "Your request has been sent. Nargis will be in touch shortly.", hi: "आपका अनुरोध भेज दिया गया है।" },
  "why.title": { en: "Why Henna Art by Nargis", hi: "क्यों चुनें" },
  "why.custom": { en: "Custom Designs", hi: "कस्टम डिज़ाइन" },
  "why.custom.body": { en: "Every design is drawn to your story.", hi: "हर डिज़ाइन आपकी कहानी के अनुसार।" },
  "why.premium": { en: "Premium Henna", hi: "प्रीमियम मेहंदी" },
  "why.premium.body": { en: "100% natural henna for rich, safe color.", hi: "100% प्राकृतिक मेहंदी।" },
  "why.pro": { en: "Professional Artist", hi: "प्रोफेशनल कलाकार" },
  "why.pro.body": { en: "Years of dedication and precision.", hi: "वर्षों की महारत।" },
  "why.travel": { en: "Travel Across NCR", hi: "दिल्ली NCR यात्रा" },
  "why.travel.body": { en: "We come to you, across Delhi NCR.", hi: "हम आपके पास आते हैं।" },
};

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof typeof dict) => string;
  pick: <T extends { name_en?: string | null; name_hi?: string | null; body_en?: string | null; body_hi?: string | null; description_en?: string | null; description_hi?: string | null; label_en?: string | null; label_hi?: string | null }>(obj: T, field: "name" | "body" | "description" | "label") => string;
}

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = typeof window !== "undefined" ? (window.localStorage.getItem("lang") as Lang | null) : null;
    if (saved === "en" || saved === "hi") setLangState(saved);
  }, []);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") window.localStorage.setItem("lang", l);
  }, []);
  const t = useCallback((key: keyof typeof dict) => dict[key]?.[lang] ?? String(key), [lang]);
  const pick = useCallback(<T extends Record<string, unknown>>(obj: T, field: string) => {
    const enKey = `${field}_en` as keyof T;
    const hiKey = `${field}_hi` as keyof T;
    const val = (lang === "hi" ? obj[hiKey] : obj[enKey]) ?? obj[enKey] ?? obj[hiKey] ?? "";
    return String(val ?? "");
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang, t, pick } as Ctx), [lang, setLang, t, pick]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
