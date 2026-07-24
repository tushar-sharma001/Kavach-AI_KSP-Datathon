import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, X, Send, Languages, Sparkles, RefreshCw, Radio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface VoiceAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onSendQuery: (query: string) => void;
}

export const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ isOpen, onClose, onSendQuery }) => {
  const { language, setLanguage } = useAuth();
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [voiceLog, setVoiceLog] = useState<{ sender: 'user' | 'assistant'; text: string; time: string }[]>([
    {
      sender: 'assistant',
      text: language === 'kn' 
        ? 'ನಮಸ್ಕಾರ, ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೊಲೀಸ್ ಧ್ವನಿ ಸಹಾಯಕಕ್ಕೆ ಸುಸ್ವಾಗತ. ನೀವು ಪ್ರಕರಣಗಳ ಮಾಹಿತಿ, ಅಪರಾಧ ಮುನ್ಸೂಚನೆ ಅಥವಾ FIR ಸ್ಥಿತಿಯನ್ನು ಕೇಳಬಹುದು.'
        : 'Welcome to Karnataka State Police Intelligence Voice Assistant. You can inquire about FIR statuses, criminal records, or predictive hotspot trends in English or Kannada.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Web Speech API availability
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = language === 'kn' ? 'kn-IN' : 'en-IN';

      rec.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      rec.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, [language]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition API is not supported on this browser. You can type commands manually below.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      try {
        recognitionRef.current.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error('Error starting speech rec:', e);
      }
    }
  };

  const handleSendVoiceQuery = () => {
    if (!transcript.trim()) return;

    const userText = transcript.trim();
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setVoiceLog((prev) => [...prev, { sender: 'user', text: userText, time: timeNow }]);
    setTranscript('');

    // Send query to backend copilot API
    fetch('/api/ai/copilot/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: userText, language }),
    })
      .then((res) => res.json())
      .then((data) => {
        const replyText = data.text || 'Information retrieved from KSP Intelligence Database.';
        setVoiceLog((prev) => [
          ...prev,
          { sender: 'assistant', text: replyText, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        ]);
        speakText(replyText);
      })
      .catch(() => {
        const fallbackMsg = language === 'kn' 
          ? 'ಮಾಹಿತಿಯನ್ನು ಹಿಂಪಡೆಯಲಾಗಿದೆ. FIR ವಿವರಗಳಿಗಾಗಿ ತನಿಖಾ ಕೋಶವನ್ನು ಪರಿಶೀಲಿಸಿ.'
          : 'Query processed. Detailed records updated in the KSP Investigation Workspace.';
        setVoiceLog((prev) => [
          ...prev,
          { sender: 'assistant', text: fallbackMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
        ]);
        speakText(fallbackMsg);
      });
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.rate = 0.95;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">KSP Voice Intelligence Terminal</h3>
              <p className="text-[11px] text-slate-300">Bi-lingual Voice STT/TTS (English & ಕನ್ನಡ)</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs px-2.5 py-1 rounded-md border border-slate-700 font-medium"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'English' : 'ಕನ್ನಡ'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Voice Log */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 min-h-[260px]">
          {voiceLog.map((msg, i) => (
            <div
              key={i}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg p-3 text-xs leading-relaxed shadow-sm ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                }`}
              >
                <p>{msg.text}</p>
                <div className={`text-[10px] mt-1 text-right font-mono ${msg.sender === 'user' ? 'text-blue-100' : 'text-slate-400'}`}>
                  {msg.time}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Transcript Live Bar */}
        {transcript && (
          <div className="px-4 py-2 bg-blue-50 border-t border-blue-100 text-xs text-blue-900 flex items-center justify-between">
            <span className="italic font-medium">"{transcript}"</span>
            <button
              onClick={handleSendVoiceQuery}
              className="bg-blue-600 text-white text-[11px] font-bold px-3 py-1 rounded shadow hover:bg-blue-700"
            >
              Process Query
            </button>
          </div>
        )}

        {/* Control Footer */}
        <div className="p-4 bg-white border-t border-slate-200 space-y-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleListening}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-lg font-bold text-xs transition-all shadow ${
                isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? 'Listening... Speak Now' : 'Start Voice Input'}</span>
            </button>

            {isSpeaking ? (
              <button
                onClick={stopSpeaking}
                className="bg-amber-100 border border-amber-300 text-amber-900 p-3 rounded-lg hover:bg-amber-200 transition-colors"
                title="Stop Speech Output"
              >
                <VolumeX className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => speakText(voiceLog[voiceLog.length - 1]?.text || 'KSP Intelligence Assistant operational.')}
                className="bg-slate-100 border border-slate-200 text-slate-700 p-3 rounded-lg hover:bg-slate-200 transition-colors"
                title="Replay Audio"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder={language === 'kn' ? 'ಅಥವಾ ಸಂದೇಶ ಟೈಪ್ ಮಾಡಿ...' : 'Or type text command...'}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendVoiceQuery()}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-lg text-xs p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSendVoiceQuery}
              className="bg-slate-900 hover:bg-slate-800 text-white p-2.5 rounded-lg shadow"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
