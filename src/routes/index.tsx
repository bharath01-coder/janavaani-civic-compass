import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Construction,
  ExternalLink,
  Landmark,
  Lightbulb,
  Mic,
  Phone,
  Send,
  ShieldCheck,
  Volume2,
  Waves,
  X,
} from "lucide-react";
import { type FormEvent, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  classifyCivicRequest,
  createTrackingId,
  civicChannels,
  extractLocation,
  getUrgency,
  type CivicChannel,
} from "@/lib/janavaani";

type Language = "en" | "te";
type RecognitionResult = { transcript: string };
type RecognitionEvent = { results: ArrayLike<ArrayLike<RecognitionResult>> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => Recognition;
type SpeechWindow = Window & {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
};

type Ticket = {
  id: string;
  message: string;
  location: string;
  channel: CivicChannel;
  urgency: CivicChannel["urgency"];
};

const demoRequests = [
  {
    key: "streetlight",
    en: "Broken Streetlight",
    te: "వీధి దీపం పని చేయడం లేదు",
    text: "Streetlight not working near Gandhi Road",
    icon: Lightbulb,
  },
  {
    key: "drainage",
    en: "Overflowing Drainage",
    te: "డ్రైనేజ్ పొంగిపోతోంది",
    text: "Overflowing drainage in our street",
    icon: Waves,
  },
  {
    key: "road",
    en: "Damaged Road & Potholes",
    te: "దెబ్బతిన్న రోడ్డు & గుంతలు",
    text: "Deep potholes on main road",
    icon: Construction,
  },
  {
    key: "schemes",
    en: "Government Schemes Portal",
    te: "ప్రభుత్వ పథకాల సమాచారం",
    text: "How to check government welfare schemes?",
    icon: Landmark,
  },
];

const copy = {
  en: {
    topLabel: "Andhra Pradesh · Citizen services",
    language: "Language",
    english: "English",
    telugu: "తెలుగు",
    eyebrow: "YOUR VOICE. YOUR RIGHT.",
    title: "How can we help today?",
    subtitle: "Speak in Telugu or English. We’ll find the right official place to start.",
    micLabel: "Tap & speak your civic problem or scheme query",
    micAction: "Tap to speak",
    listening: "Listening… speak now",
    processing: "Finding the right service…",
    speechUnavailable:
      "Voice input isn’t available in this browser. Type your request below instead.",
    speechError: "We couldn’t hear that. Please try again or type your request below.",
    quickTitle: "Try a quick example",
    textTitle: "Or type your request",
    textPlaceholder: "E.g. Water pipe leaking near the market…",
    send: "Find help",
    resultLabel: "YOUR NEXT STEP",
    cardTitle: "Official action guide",
    reference: "Janavaani reference",
    notOfficial: "Keep this reference for yourself. It is not a government-issued case number.",
    department: "OFFICIAL DEPARTMENT",
    location: "LOCATION",
    summary: "YOUR REQUEST",
    urgency: "URGENCY",
    routine: "Routine",
    moderate: "Moderate",
    high: "High",
    openPortal: "Open official government portal",
    call: "Call toll-free helpline",
    extraPortals: "Other official scheme portals",
    copied: "Reference copied",
    copyRef: "Copy reference",
    reporting: "Report directly",
    reportingText: "Official channels for common local issues",
    schemesTitle: "Government schemes & services",
    schemesText: "Check services and benefits through official portals",
    open: "Open",
    telDisclaimer: "Calls connect through your phone. Portal links open in a new tab.",
    footer: "A simple guide to official Andhra Pradesh services.",
    bilingual: "తెలుగు · English",
  },
  te: {
    topLabel: "ఆంధ్రప్రదేశ్ · పౌర సేవలు",
    language: "భాష",
    english: "English",
    telugu: "తెలుగు",
    eyebrow: "మీ స్వరం. మీ హక్కు.",
    title: "ఈరోజు మీకు ఎలా సహాయం చేయాలి?",
    subtitle: "తెలుగు లేదా ఇంగ్లీష్‌లో మాట్లాడండి. సరైన ప్రభుత్వ సేవను కనుగొంటాం.",
    micLabel: "మీ పౌర సమస్య లేదా పథకం గురించి మాట్లాడండి",
    micAction: "మాట్లాడటానికి నొక్కండి",
    listening: "వింటున్నాం… మాట్లాడండి",
    processing: "సరైన సేవను కనుగొంటున్నాం…",
    speechUnavailable: "ఈ బ్రౌజర్‌లో వాయిస్ అందుబాటులో లేదు. కింద మీ సమస్యను టైప్ చేయండి.",
    speechError: "మీ మాట వినిపించలేదు. మళ్లీ ప్రయత్నించండి లేదా కింద టైప్ చేయండి.",
    quickTitle: "ఉదాహరణను ఎంచుకోండి",
    textTitle: "లేదా మీ సమస్యను టైప్ చేయండి",
    textPlaceholder: "ఉదా. మార్కెట్ దగ్గర నీటి పైపు లీక్ అవుతోంది…",
    send: "సహాయం కనుగొనండి",
    resultLabel: "మీ తదుపరి చర్య",
    cardTitle: "ప్రభుత్వ సేవ మార్గదర్శి",
    reference: "జనవాణి రిఫరెన్స్",
    notOfficial: "ఈ రిఫరెన్స్‌ను మీ కోసం ఉంచుకోండి. ఇది ప్రభుత్వ కేసు నంబర్ కాదు.",
    department: "సంబంధిత ప్రభుత్వ విభాగం",
    location: "ప్రాంతం",
    summary: "మీ అభ్యర్థన",
    urgency: "ప్రాధాన్యత",
    routine: "సాధారణం",
    moderate: "మధ్యస్థం",
    high: "అత్యవసరం",
    openPortal: "ప్రభుత్వ పోర్టల్ తెరవండి",
    call: "టోల్-ఫ్రీ నంబర్‌కు కాల్ చేయండి",
    extraPortals: "ఇతర అధికారిక పథకాల పోర్టల్స్",
    copied: "రిఫరెన్స్ కాపీ అయింది",
    copyRef: "రిఫరెన్స్ కాపీ చేయండి",
    reporting: "నేరుగా ఫిర్యాదు చేయండి",
    reportingText: "స్థానిక సమస్యల కోసం అధికారిక మార్గాలు",
    schemesTitle: "ప్రభుత్వ పథకాలు & సేవలు",
    schemesText: "అధికారిక పోర్టల్స్‌లో సేవలు, ప్రయోజనాలు చూడండి",
    open: "తెరవండి",
    telDisclaimer: "కాల్ మీ ఫోన్ ద్వారా కనెక్ట్ అవుతుంది. పోర్టల్ కొత్త ట్యాబ్‌లో తెరుచుకుంటుంది.",
    footer: "ఆంధ్రప్రదేశ్ అధికారిక సేవలకు సులభమైన మార్గదర్శి.",
    bilingual: "తెలుగు · English",
  },
} as const;

const directLinks = [
  {
    icon: ShieldCheck,
    en: "Meekosam / Spandana",
    te: "మీకోసం / స్పందన",
    detailEn: "General grievances · 1902",
    detailTe: "సాధారణ ఫిర్యాదులు · 1902",
    href: civicChannels.water.portal,
    helpline: "1902",
    tone: "mint",
  },
  {
    icon: Lightbulb,
    en: "APSPDCL Electricity",
    te: "APSPDCL విద్యుత్ సేవలు",
    detailEn: "Power & streetlights · 1912",
    detailTe: "విద్యుత్ & వీధి దీపాలు · 1912",
    href: civicChannels.electricity.portal,
    helpline: "1912",
    tone: "gold",
  },
  {
    icon: Construction,
    en: "Municipal CDMA",
    te: "మున్సిపల్ CDMA",
    detailEn: "Roads, drainage & sanitation · 1902",
    detailTe: "రోడ్లు, డ్రైనేజ్ & పారిశుద్ధ్యం · 1902",
    href: civicChannels.municipal.portal,
    helpline: "1902",
    tone: "blue",
  },
];

const schemeLinks = [
  {
    en: "AP Seva",
    te: "AP సేవ",
    detailEn: "Certificates & citizen services",
    detailTe: "ధృవపత్రాలు & పౌర సేవలు",
    href: "https://apseva.ap.gov.in/",
  },
  {
    en: "SGSW Welfare Schemes",
    te: "SGSW సంక్షేమ పథకాలు",
    detailEn: "Grama / Ward Sachivalayam",
    detailTe: "గ్రామ / వార్డు సచివాలయం",
    href: "https://bm-sgsw.ap.gov.in/",
  },
  {
    en: "myScheme India",
    te: "myScheme India",
    detailEn: "National scheme finder",
    detailTe: "జాతీయ పథకాల సమాచారం",
    href: "https://www.myscheme.gov.in/",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Janavaani — Telugu & English Civic Help" },
      {
        name: "description",
        content:
          "Speak or type a civic issue or scheme question in Telugu or English, then find the right official Andhra Pradesh service.",
      },
      { property: "og:title", content: "Janavaani — Telugu & English Civic Help" },
      {
        property: "og:description",
        content:
          "Find official Andhra Pradesh government channels for civic problems, schemes, and citizen services.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JanavaaniHome,
});

function JanavaaniHome() {
  const [language, setLanguage] = useState<Language>("en");
  const [input, setInput] = useState("");
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechMessage, setSpeechMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const t = copy[language];

  function speakConfirmation(nextTicket: Ticket, selectedLanguage: Language) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const message =
      selectedLanguage === "te"
        ? `మీ అభ్యర్థన ${nextTicket.channel.departmentTe} విభాగానికి సంబంధించినది. మీ ప్రాంతం ${nextTicket.location}. అధికారిక పోర్టల్ లేదా ఫోన్ ద్వారా సంప్రదించండి.`
        : `Your request is best handled by ${nextTicket.channel.department}. Location: ${nextTicket.location}. Please use the official portal or call the helpline.`;
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = selectedLanguage === "te" ? "te-IN" : "en-IN";
    utterance.rate = 0.88;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function createActionCard(message: string) {
    const channel = classifyCivicRequest(message);
    const nextTicket: Ticket = {
      id: createTrackingId(),
      message,
      location: extractLocation(message),
      channel,
      urgency: getUrgency(message, channel.urgency),
    };
    setTicket(nextTicket);
    setInput(message);
    setSpeechMessage("");
    setCopied(false);
    speakConfirmation(nextTicket, language);
    window.setTimeout(
      () =>
        document
          .getElementById("action-card")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      100,
    );
  }

  function startListening() {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const speechWindow = window as SpeechWindow;
    const RecognitionApi = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!RecognitionApi) {
      setSpeechMessage(t.speechUnavailable);
      textInputRef.current?.focus();
      return;
    }

    const recognition = new RecognitionApi();
    recognition.lang = language === "te" ? "te-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) createActionCard(transcript);
    };
    recognition.onerror = () => {
      setSpeechMessage(t.speechError);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setSpeechMessage("");
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setSpeechMessage(t.speechError);
    }
  }

  function submitTypedRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (message) createActionCard(message);
  }

  async function copyReference() {
    if (!ticket) return;
    try {
      await navigator.clipboard.writeText(ticket.id);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const urgencyLabel =
    ticket?.urgency === "High" ? t.high : ticket?.urgency === "Routine" ? t.routine : t.moderate;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-7">
          <a href="#home" className="flex min-w-0 items-center gap-3" aria-label="Janavaani home">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <span className="font-display text-2xl font-bold leading-none">జ</span>
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-xl font-bold leading-tight">
                Janavaani
              </span>
              <span className="hidden truncate text-xs font-medium text-muted-foreground sm:block">
                {t.topLabel}
              </span>
            </span>
          </a>
          <div className="flex shrink-0 items-center gap-2" role="group" aria-label={t.language}>
            <Button
              type="button"
              variant={language === "te" ? "default" : "outline"}
              aria-pressed={language === "te"}
              onClick={() => setLanguage("te")}
              className="h-11 px-3 text-sm"
            >
              {t.telugu}
            </Button>
            <Button
              type="button"
              variant={language === "en" ? "default" : "outline"}
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
              className="h-11 px-3 text-sm"
            >
              {t.english}
            </Button>
          </div>
        </div>
      </header>

      <main id="home">
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-9 sm:px-7 sm:pb-16 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-xs font-bold tracking-widest text-primary">{t.eyebrow}</p>
            <h1 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl">
              {t.title}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              {t.subtitle}
            </p>

            <div className="mt-8 flex flex-col items-center">
              <Button
                type="button"
                aria-label={t.micLabel}
                aria-pressed={isListening}
                onClick={startListening}
                className={`relative size-32 rounded-full p-0 text-primary-foreground shadow-lg transition-transform hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-ring [&_svg]:size-12 sm:size-36 ${isListening ? "bg-destructive hover:bg-destructive/90" : "bg-primary hover:bg-primary/90"}`}
              >
                {isListening ? (
                  <X className="size-12" strokeWidth={2.2} />
                ) : (
                  <Mic className="size-12" strokeWidth={2.2} />
                )}
              </Button>
              <p className="mt-4 text-base font-semibold text-foreground" aria-live="polite">
                {isListening ? t.listening : t.micAction}
              </p>
              {speechMessage && (
                <p className="mt-2 max-w-md text-sm font-medium text-destructive" role="status">
                  {speechMessage}
                </p>
              )}
            </div>

            <div className="mt-7">
              <p className="mb-3 text-sm font-semibold text-muted-foreground">{t.quickTitle}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {demoRequests.map(({ key, en, te, text, icon: Icon }) => (
                  <Button
                    key={key}
                    type="button"
                    variant="outline"
                    onClick={() => createActionCard(text)}
                    className="min-h-12 whitespace-normal border-border bg-card px-3 text-left text-sm font-semibold leading-5 text-foreground hover:border-primary hover:bg-accent sm:px-4"
                  >
                    <Icon className="size-4 shrink-0 text-primary" />
                    {language === "te" ? te : en}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mx-auto mt-8 max-w-2xl border-t border-border pt-6 text-left">
              <label htmlFor="request" className="mb-2 block text-sm font-bold text-foreground">
                {t.textTitle}
              </label>
              <form
                onSubmit={submitTypedRequest}
                className="flex flex-col gap-3 sm:flex-row sm:items-stretch"
              >
                <Input
                  ref={textInputRef}
                  id="request"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={t.textPlaceholder}
                  type="text"
                  className="h-auto min-h-14 flex-1 rounded-md bg-card px-4 py-3 text-base leading-6 text-foreground placeholder:text-muted-foreground focus-visible:ring-2"
                />
                <Button
                  type="submit"
                  disabled={!input.trim()}
                  className="min-h-14 px-6 text-base font-bold"
                >
                  <Send className="size-5" />
                  {t.send}
                </Button>
              </form>
            </div>
          </div>
        </section>

        {ticket && (
          <section
            id="action-card"
            className="scroll-mt-5 border-y border-border bg-soft-mint py-8 sm:py-11"
            aria-live="polite"
          >
            <div className="mx-auto max-w-4xl px-4 sm:px-7">
              <div className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
                <Check className="size-5" />
                {t.resultLabel}
              </div>
              <div className="overflow-hidden rounded-md border border-border bg-card shadow-sm">
                <div className="flex flex-col gap-4 border-b border-border px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-7">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-foreground">
                      {t.cardTitle}
                    </h2>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-primary/10 px-3 py-1.5 font-mono text-sm font-bold text-primary">
                        {ticket.id}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={copyReference}
                        className="h-9 px-2 text-sm"
                        aria-label={t.copyRef}
                      >
                        {copied ? (
                          <Check className="size-4" />
                        ) : (
                          <ExternalLink className="size-4" />
                        )}
                        {copied ? t.copied : t.copyRef}
                      </Button>
                    </div>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                      {t.notOfficial}
                    </p>
                  </div>
                  <span
                    className={`inline-flex w-fit items-center gap-2 rounded-sm px-3 py-2 text-sm font-bold ${ticket.urgency === "High" ? "bg-destructive/10 text-destructive" : ticket.urgency === "Moderate" ? "bg-sunrise/30 text-sunrise-foreground" : "bg-secondary text-secondary-foreground"}`}
                  >
                    <span className="size-2 rounded-full bg-current" aria-hidden="true" />
                    {t.urgency}: {urgencyLabel}
                  </span>
                </div>

                <div className="grid gap-x-8 gap-y-5 px-5 py-6 sm:grid-cols-2 sm:px-7">
                  <InfoBlock
                    label={t.department}
                    value={
                      language === "te" ? ticket.channel.departmentTe : ticket.channel.department
                    }
                  />
                  <InfoBlock label={t.location} value={ticket.location} />
                  <InfoBlock label={t.summary} value={ticket.message} />
                  <InfoBlock label={t.urgency} value={urgencyLabel} />
                </div>

                <div className="flex flex-col gap-3 border-t border-border bg-muted/40 px-5 py-5 sm:flex-row sm:px-7">
                  <Button
                    asChild
                    className="min-h-14 flex-1 whitespace-normal px-5 text-base font-bold leading-6"
                  >
                    <a href={ticket.channel.portal} target="_blank" rel="noreferrer">
                      <ExternalLink className="size-5 shrink-0" />
                      {t.openPortal}
                      <ArrowUpRight className="ml-auto size-5 shrink-0" />
                    </a>
                  </Button>
                  {ticket.channel.helpline && (
                    <Button
                      asChild
                      variant="outline"
                      className="min-h-14 flex-1 whitespace-normal px-5 text-base font-bold leading-6"
                    >
                      <a href={`tel:${ticket.channel.helpline}`}>
                        <Phone className="size-5 shrink-0" />
                        <span className="text-left">
                          {t.call}
                          <span className="block text-sm font-semibold">
                            {ticket.channel.helpline}
                          </span>
                        </span>
                      </a>
                    </Button>
                  )}
                </div>

                {ticket.channel.category === "schemes" && (
                  <div className="border-t border-border px-5 py-5 sm:px-7">
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {t.extraPortals}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {schemeLinks.slice(1).map((portal) => (
                        <Button
                          key={portal.href}
                          asChild
                          variant="outline"
                          className="min-h-11 whitespace-normal text-left"
                        >
                          <a href={portal.href} target="_blank" rel="noreferrer">
                            {language === "te" ? portal.te : portal.en}
                            <ChevronRight className="size-4 shrink-0" />
                          </a>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
                <Volume2 className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{t.telDisclaimer}</span>
              </div>
            </div>
          </section>
        )}

        <section className="border-t border-border bg-background py-10 sm:py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-7">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                01 / REPORT
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
                {t.reporting}
              </h2>
              <p className="mt-2 text-base text-muted-foreground">{t.reportingText}</p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {directLinks.map(
                ({ icon: Icon, en, te, detailEn, detailTe, href, helpline, tone }) => (
                  <Button
                    key={href}
                    asChild
                    variant="outline"
                    className="group h-auto min-h-28 justify-start whitespace-normal border-border bg-card p-4 text-left hover:border-primary hover:bg-accent"
                  >
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-start gap-4"
                    >
                      <span
                        className={`flex size-12 shrink-0 items-center justify-center rounded-md ${tone === "mint" ? "bg-soft-mint text-primary" : tone === "gold" ? "bg-sunrise/25 text-sunrise-foreground" : "bg-soft-blue text-blue-foreground"}`}
                      >
                        <Icon className="size-6" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-lg font-bold leading-6 text-foreground">
                          {language === "te" ? te : en}
                        </span>
                        <span className="mt-1 block text-sm font-medium leading-5 text-muted-foreground">
                          {language === "te" ? detailTe : detailEn}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1 self-center text-sm font-bold text-primary">
                        <Phone className="size-4" />
                        {helpline}
                      </span>
                    </a>
                  </Button>
                ),
              )}
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-secondary/60 py-10 sm:py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-7">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                02 / EXPLORE
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
                {t.schemesTitle}
              </h2>
              <p className="mt-2 text-base text-muted-foreground">{t.schemesText}</p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {schemeLinks.map((portal) => (
                <Button
                  key={portal.href}
                  asChild
                  variant="outline"
                  className="h-auto min-h-28 justify-start whitespace-normal border-border bg-card p-4 text-left hover:border-primary hover:bg-background"
                >
                  <a
                    href={portal.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center gap-4"
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-soft-blue text-blue-foreground">
                      <Landmark className="size-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg font-bold leading-6 text-foreground">
                        {language === "te" ? portal.te : portal.en}
                      </span>
                      <span className="mt-1 block text-sm font-medium leading-5 text-muted-foreground">
                        {language === "te" ? portal.detailTe : portal.detailEn}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-primary">
                      {t.open}
                      <ArrowUpRight className="size-4" />
                    </span>
                  </a>
                </Button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <span className="font-semibold text-foreground">
            Janavaani <span className="font-normal text-muted-foreground">· {t.bilingual}</span>
          </span>
          <span>{t.footer}</span>
        </div>
      </footer>
    </div>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-base font-semibold leading-6 text-foreground">{value}</p>
    </div>
  );
}
