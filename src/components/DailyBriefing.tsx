import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import {
  FileText,
  Volume2,
  VolumeX,
  RefreshCw,
  Printer,
  CheckCircle,
} from 'lucide-react';

export const DailyBriefing: React.FC = () => {
  const { language, role, currentUser } = useAuth();
  const t = translations[language].briefing;

  const [briefingContent, setBriefingContent] = useState<string>(
    language === 'kn'
      ? `ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೊಲೀಸ್ ದೈನಂದಿನ ಎಐ ಬುಲೆಟಿನ್:\n\n1. ಹೆಚ್ಚಿನ ಎಚ್ಚರಿಕೆ ವಲಯಗಳು: ಬೆಂಗಳೂರು ನಗರ (ಸೈಬರ್ ಎಪಿ ಕೆ ದಂಧೆ) ಹಾಗೂ ಮೈಸೂರು (ಬಂಗಾರ ದರೋಡೆ ಸಂಡಿಕೇಟ್).\n2. ಮುಖ್ಯ ಕ್ರಮಗಳು: ಎನ್ ಎಚ್ 48 ಬೆಳಗಾವಿ ಗಡಿ ಪೋಸ್ಟ್ ನಲ್ಲಿ ತಪಾಸಣೆ ತೀವ್ರಗೊಳಿಸಿ. ಇಮ್ರಾನ್ ಶೇಕ್ ನ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳನ್ನು ಫ್ರೀಜ್ ಮಾಡಲು ಸಿಆರ್ಪಿಸಿ 102 ಅಡಿಯಲ್ಲಿ ನೋಟಿಸ್ ನೀಡಿ.\n3. ಮುನ್ಸೂಚನೆ: ಕರಾವಳಿ ಭಾಗದಲ್ಲಿ ಸಿಂಥೆಟಿಕ್ ಡ್ರಗ್ಸ್ ಸಾಗಣೆ ಹೆಚ್ಚಾಗುವ ಸಾಧ್ಯತೆ.`
      : `KARNATAKA STATE POLICE DAILY INTELLIGENCE BRIEFING:\n\n1. HIGH ALERT DISTRICTS: Bengaluru City (Cyber Malware Wave) & Mysuru City (Armed Gold Heist Syndicate).\n2. TOP TACTICAL PRIORITY: Activate ANPR interceptor units on NH-48 Belagavi border for vehicle KA-09-MA-7711. Freeze 12 mule bank accounts linked to FIR-2026-BLR-0482.\n3. PREDICTIVE FORECAST: 18% spike in coastal drug trafficking expected over the weekend. Increase checkpost shifts at Talapady & Majali.`
  );

  const [loading, setLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const handleGenerateBriefing = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/briefing/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, userRole: role, district: currentUser.jurisdiction }),
      });
      const data = await res.json();
      if (data.content) {
        setBriefingContent(data.content);
      }
    } catch (err) {
      console.error('Failed to generate briefing', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSpeak = () => {
    if (!('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(briefingContent);
    utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div id="daily-briefing-view" className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 bg-slate-50 text-slate-900">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">{t.title}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleToggleSpeak}
            className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors"
          >
            {isSpeaking ? <VolumeX className="w-4 h-4 text-red-600" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
            <span>{isSpeaking ? 'Mute Audio' : t.listenAudio}</span>
          </button>

          <button
            onClick={handleGenerateBriefing}
            disabled={loading}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg text-xs shadow-2xs transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Generate Fresh AI Briefing</span>
          </button>
        </div>
      </div>

      {/* Main Executive Briefing Paper Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-6">
        
        {/* Paper Header */}
        <div className="border-b border-slate-200 pb-4 flex items-center justify-between font-mono text-xs text-slate-500">
          <div>
            <p className="text-blue-700 font-bold uppercase">STATE CRIME RECORDS BUREAU (SCRB) | GEMINI 2.5 AI</p>
            <p>Target Audience: {role} ({currentUser.jurisdiction})</p>
          </div>
          <div className="text-right">
            <p>Generated: {new Date().toLocaleDateString()}</p>
            <p className="text-emerald-700 font-bold">STATUS: OFFICIAL BRIEFING</p>
          </div>
        </div>

        {/* Content Box */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm text-slate-900 leading-relaxed font-sans whitespace-pre-wrap font-medium">
          {briefingContent}
        </div>

        {/* Priority Tactical Actions */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
            {t.topPriorityActions}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-start space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">ANPR Checkpost Blockade</p>
                <p className="text-slate-600 text-[11px]">Deploy Nippani interceptors for black Scorpio KA-09-MA-7711.</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-start space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-900">Bank Mule Account Freeze</p>
                <p className="text-slate-600 text-[11px]">Issue CrPC 102 notice to Canara Bank Indiranagar branch.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Print Button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 rounded-lg text-xs font-bold border border-slate-200"
          >
            <Printer className="w-4 h-4 text-blue-600" />
            <span>{t.downloadBriefingPdf}</span>
          </button>
        </div>

      </div>

    </div>
  );
};
