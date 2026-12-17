import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Mic, Send, Volume2, X } from "lucide-react";
import type { Language } from "../i18n";
import { assistantService, AssistantServiceError, type AssistantMessage } from "../services/assistantService";

export const startMitraVoiceEvent = "alluri-mitra:start-voice";

type ChatMessage = { id: number; text: string; from: "user" | "assistant" };
type ReplyAction = { label: string; to: string };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};

const copy = {
  te: {
    title: "అల్లూరి మిత్ర",
    subtitle: "మీ ప్రశ్న OpenAIకి పంపబడుతుంది; వ్యక్తిగత వివరాలు పంపవద్దు · సమాధానం స్వరంతో వినిపిస్తుంది",
    welcome: "నమస్కారం! మీ ప్రశ్నను టైప్ చేయండి లేదా మైక్ నొక్కి మాట్లాడండి.",
    placeholder: "మీ ప్రశ్న అడగండి…",
    speak: "మాట్లాడండి",
    stop: "ఆపండి",
    send: "పంపండి",
    read: "సమాధానం వినండి",
    listening: "వింటోంది…",
    thinking: "సమాధానం తయారు చేస్తోంది…",
    unavailable: "మిత్ర AI సెటప్ కాలేదు. సర్వర్ .envలో OPENAI_API_KEY అమర్చి, MongoDBతో API server ప్రారంభించండి.",
    requestFailed: "మిత్రకు కనెక్ట్ కాలేదు. సర్వర్ కనెక్షన్‌ను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.",
    micDenied: "మైక్రోఫోన్ అనుమతి ఇవ్వండి.",
    voiceError: "వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు. మైక్ అనుమతి, ఇంటర్నెట్ మరియు బ్రౌజర్ మద్దతు తనిఖీ చేయండి.",
    speechError: "ఈ భాషలో చదివి వినిపించడం అందుబాటులో లేదు.",
    close: "చాట్ మూసివేయండి",
    launcher: "మిత్రతో మాట్లాడండి",
    suggestions: [
      { label: "పథకాల గురించి", query: "ప్రభుత్వ పథకాల గురించి చెప్పండి" },
      { label: "నా గ్రామం", query: "నా గ్రామ వివరాలు ఎక్కడ చూడాలి?" },
      { label: "ఫిర్యాదు", query: "గ్రామ సమస్యను ఎలా నివేదించాలి?" },
      { label: "అత్యవసర సహాయం", query: "అత్యవసర సహాయం ఎలా పొందాలి?" },
    ],
  },
  en: {
    title: "Alluri Mitra",
    subtitle: "Your message is sent to OpenAI; do not share private details · replies are read aloud",
    welcome: "Hello! Type your question or tap the microphone and speak.",
    placeholder: "Ask Mitra a question…",
    speak: "Speak",
    stop: "Stop",
    send: "Send",
    read: "Read reply aloud",
    listening: "Listening…",
    thinking: "Preparing a reply…",
    unavailable: "Mitra AI is not configured. Set OPENAI_API_KEY in the server .env, then run the API with MongoDB available.",
    requestFailed: "Could not connect to Mitra. Check the server connection and try again.",
    micDenied: "Allow microphone access in your browser.",
    voiceError: "Voice input is unavailable. Check microphone permission, internet access, and browser support.",
    speechError: "Speech output is unavailable for this language.",
    close: "Close chat",
    launcher: "Chat with Mitra",
    suggestions: [
      { label: "Government schemes", query: "Tell me about government schemes" },
      { label: "My village", query: "Where can I find my village information?" },
      { label: "Report an issue", query: "How do I report a village issue?" },
      { label: "Emergency help", query: "How can I get emergency help?" },
    ],
  },
  hi: {
    title: "अल्लूरी मित्र",
    subtitle: "आपका सवाल OpenAI को भेजा जाएगा; निजी जानकारी न भेजें · जवाब आवाज़ में सुनें",
    welcome: "नमस्ते! अपना सवाल लिखें या माइक्रोफ़ोन दबाकर बोलें।",
    placeholder: "मित्र से सवाल पूछें…",
    speak: "बोलें",
    stop: "रोकें",
    send: "भेजें",
    read: "जवाब सुनें",
    listening: "सुन रहा है…",
    thinking: "जवाब तैयार हो रहा है…",
    unavailable: "मित्र AI कॉन्फ़िगर नहीं है। सर्वर .env में OPENAI_API_KEY जोड़ें और MongoDB के साथ API चलाएँ।",
    requestFailed: "मित्र से कनेक्ट नहीं हो पाया। सर्वर कनेक्शन जाँचकर फिर कोशिश करें।",
    micDenied: "ब्राउज़र में माइक्रोफ़ोन की अनुमति दें।",
    voiceError: "वॉइस इनपुट उपलब्ध नहीं है। माइक्रोफ़ोन अनुमति, इंटरनेट और ब्राउज़र सहायता जाँचें।",
    speechError: "इस भाषा में आवाज़ उपलब्ध नहीं है।",
    close: "चैट बंद करें",
    launcher: "मित्र से बात करें",
    suggestions: [
      { label: "सरकारी योजनाएँ", query: "सरकारी योजनाओं के बारे में बताइए" },
      { label: "मेरा गाँव", query: "मेरे गाँव की जानकारी कहाँ मिलेगी?" },
      { label: "समस्या दर्ज करें", query: "गाँव की समस्या कैसे दर्ज करूँ?" },
      { label: "आपातकालीन सहायता", query: "आपातकालीन सहायता कैसे मिलेगी?" },
    ],
  },
} satisfies Record<Language, {
  title: string;
  subtitle: string;
  welcome: string;
  placeholder: string;
  speak: string;
  stop: string;
  send: string;
  read: string;
  listening: string;
  thinking: string;
  unavailable: string;
  requestFailed: string;
  micDenied: string;
  voiceError: string;
  speechError: string;
  close: string;
  launcher: string;
  suggestions: { label: string; query: string }[];
}>;

const locales: Record<Language, string> = { te: "te-IN", en: "en-IN", hi: "hi-IN" };
const actions: Record<Language, ReplyAction[]> = {
  te: [
    { label: "అత్యవసర సహాయం", to: "/emergency" },
    { label: "పథకాలు", to: "/schemes" },
    { label: "నా గ్రామం", to: "/my-village" },
  ],
  en: [
    { label: "Emergency help", to: "/emergency" },
    { label: "Government schemes", to: "/schemes" },
    { label: "My village", to: "/my-village" },
  ],
  hi: [
    { label: "आपातकालीन सहायता", to: "/emergency" },
    { label: "सरकारी योजनाएँ", to: "/schemes" },
    { label: "मेरा गाँव", to: "/my-village" },
  ],
};

export function AlluriMitraChat({ language }: { language: Language }) {
  const text = copy[language];
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [voiceStatus, setVoiceStatus] = useState("");
  const [listening, setListening] = useState(false);
  const [sending, setSending] = useState(false);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const messageId = useRef(0);
  const recognitionRef = useRef<Recognition | null>(null);
  const sendingRef = useRef(false);
  const startVoiceRef = useRef<() => void>(() => undefined);
  const chatOpenRef = useRef(false);

  const readAloud = (value: string, id: number) => {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setVoiceStatus(text.speechError);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = locales[language];
    const voice = window.speechSynthesis.getVoices().find((candidate) =>
      candidate.lang.toLowerCase().startsWith(language),
    );
    if (voice) utterance.voice = voice;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = (event) => {
      setSpeakingId(null);
      if (event.error !== "canceled" && event.error !== "interrupted") setVoiceStatus(text.speechError);
    };
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (value: string) => {
    const query = value.trim();
    if (!query || sendingRef.current) return;

    const nextUserMessage: ChatMessage = { id: ++messageId.current, from: "user", text: query };
    const history: AssistantMessage[] = [
      ...messages.slice(-8).map((message) => ({
        role: message.from,
        content: message.text,
      })),
      { role: "user", content: query },
    ];
    setMessages((current) => [...current, nextUserMessage]);
    setInput("");
    setVoiceStatus("");
    sendingRef.current = true;
    setSending(true);

    try {
      const reply = await assistantService.reply(language, history);
      const nextAssistantMessage: ChatMessage = {
        id: ++messageId.current,
        from: "assistant",
        text: reply,
      };
      setMessages((current) => [...current, nextAssistantMessage]);
      if (chatOpenRef.current) readAloud(reply, nextAssistantMessage.id);
    } catch (error) {
      const message = error instanceof AssistantServiceError &&
        error.status === 503 && /not configured|सेटअप कालేదు|कॉन्फ़िगर नहीं/i.test(error.message)
        ? text.unavailable
        : text.requestFailed;
      const failedMessage: ChatMessage = {
        id: ++messageId.current,
        from: "assistant",
        text: message,
      };
      setMessages((current) => [...current, failedMessage]);
      setVoiceStatus(message);
      if (chatOpenRef.current) readAloud(message, failedMessage.id);
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  const startVoiceInput = () => {
    type Constructor = new () => Recognition;
    const speechWindow = window as Window & {
      SpeechRecognition?: Constructor;
      webkitSpeechRecognition?: Constructor;
    };
    const SpeechRecognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceStatus(text.voiceError);
      return;
    }
    if (listening) {
      recognitionRef.current?.abort();
      setListening(false);
      return;
    }

    recognitionRef.current?.abort();
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = locales[language];
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) void sendMessage(transcript);
    };
    recognition.onerror = (event) => {
      setVoiceStatus(event.error === "not-allowed" ? text.micDenied : text.voiceError);
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    try {
      setVoiceStatus("");
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setVoiceStatus(text.voiceError);
    }
  };
  startVoiceRef.current = startVoiceInput;

  useEffect(() => {
    const onVoiceRequest = () => {
      chatOpenRef.current = true;
      setOpen(true);
      startVoiceRef.current();
    };
    window.addEventListener(startMitraVoiceEvent, onVoiceRequest);
    return () => window.removeEventListener(startMitraVoiceEvent, onVoiceRequest);
  }, []);

  useEffect(() => {
    recognitionRef.current?.abort();
    setListening(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, [language]);

  useEffect(() => () => {
    recognitionRef.current?.abort();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const closeChat = () => {
    chatOpenRef.current = false;
    recognitionRef.current?.abort();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setListening(false);
    setSpeakingId(null);
    setOpen(false);
  };

  const toggleChat = () => {
    if (open) {
      closeChat();
      return;
    }
    chatOpenRef.current = true;
    setOpen(true);
  };

  return (
    <aside className="alluri-mitra" aria-label={text.title}>
      {open && (
        <section className="alluri-mitra-panel" role="dialog" aria-modal="false" aria-labelledby="alluri-mitra-title" lang={language}>
          <header>
            <div>
              <strong id="alluri-mitra-title">{text.title}</strong>
              <small>{text.subtitle}</small>
            </div>
            <button type="button" aria-label={text.close} onClick={closeChat}><X /></button>
          </header>
          <div className="alluri-mitra-messages" aria-live="polite">
            {messages.length === 0 && <p className="alluri-mitra-welcome">{text.welcome}</p>}
            {messages.map((message) => (
              <article className={`alluri-mitra-message ${message.from}`} key={message.id}>
                <p>{message.text}</p>
                {message.from === "assistant" && (
                  <>
                    <button
                      className="alluri-mitra-read"
                      type="button"
                      onClick={() => {
                        if (speakingId === message.id) {
                          window.speechSynthesis.cancel();
                          setSpeakingId(null);
                        } else {
                          readAloud(message.text, message.id);
                        }
                      }}
                      aria-label={speakingId === message.id ? text.stop : text.read}
                      aria-pressed={speakingId === message.id}
                    >
                      <Volume2 />
                    </button>
                    {actions[language].map((action) => (
                      <Link key={action.to} to={action.to} onClick={closeChat}>{action.label}</Link>
                    ))}
                  </>
                )}
              </article>
            ))}
          </div>
          {sending && <p className="alluri-mitra-status" role="status">{text.thinking}</p>}
          <div className="alluri-mitra-suggestions">
            {text.suggestions.map((suggestion) => (
              <button key={suggestion.query} type="button" disabled={sending} onClick={() => void sendMessage(suggestion.query)}>
                {suggestion.label}
              </button>
            ))}
          </div>
          {voiceStatus && <p className="alluri-mitra-status" role="status">{voiceStatus}</p>}
          <form className="alluri-mitra-input" onSubmit={submit}>
            <label className="sr-only" htmlFor="alluri-mitra-query">{text.placeholder}</label>
            <input id="alluri-mitra-query" value={input} onChange={(event) => setInput(event.target.value)} placeholder={text.placeholder} disabled={sending} />
            <button type="button" onClick={startVoiceInput} aria-label={listening ? text.stop : text.speak} aria-pressed={listening} disabled={sending}>
              {listening ? <X /> : <Mic />}
            </button>
            <button type="submit" aria-label={text.send} disabled={!input.trim() || sending}><Send /></button>
          </form>
        </section>
      )}
      <button className="alluri-mitra-launcher" type="button" aria-expanded={open} onClick={toggleChat}>
        <MessageCircle aria-hidden="true" /><span>{text.launcher}</span>
      </button>
    </aside>
  );
}
