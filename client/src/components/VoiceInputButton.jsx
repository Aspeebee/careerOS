import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { SPEECH_LANG_MAP, UI_TEXT } from '../utils/i18n';

export default function VoiceInputButton({ language = 'English', onTranscript }) {
  const [listening, setListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const recognitionRef = useRef(null);

  const SpeechRecognition =
    typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

  const t = UI_TEXT[language] || UI_TEXT.English;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  if (!SpeechRecognition) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
        <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
        {t.voiceUnsupported}
      </span>
    );
  }

  const toggleListening = () => {
    setErrorMsg('');
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = SPEECH_LANG_MAP[language] || 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript && onTranscript) {
        onTranscript(transcript);
      }
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setErrorMsg('Mic permission denied or unavailable.');
      }
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggleListening}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
          listening
            ? 'animate-pulse bg-rose-600 text-white shadow-sm'
            : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
        }`}
      >
        <Mic className="h-4 w-4" aria-hidden="true" />
        {listening ? t.voiceStop : t.voiceStart}
      </button>
      {errorMsg && (
        <span role="alert" className="text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </span>
      )}
    </div>
  );
}
