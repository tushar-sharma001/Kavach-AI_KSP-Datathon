import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import { ChatMessage } from '../types';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
  Database,
  ShieldCheck,
  Activity,
  FileText,
  Layers,
  Phone,
  Car,
  Building2,
  ExternalLink,
  Download,
} from 'lucide-react';

interface CopilotProps {
  initialQuery?: string;
  onOpenCaseFile?: (firNumber: string) => void;
}

export const Copilot: React.FC<CopilotProps> = ({ initialQuery = '', onOpenCaseFile }) => {
  const { language, role, currentUser } = useAuth();
  const t = translations[language].copilot;

  const [inputMessage, setInputMessage] = useState<string>(initialQuery);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'copilot',
      text: language === 'kn'
        ? `====================================================
INVESTIGATION ANALYSIS
Investigation ID: KAVACH-INTEL-${Date.now()}
Officer: ${role} (${currentUser.jurisdiction})
Confidence Score: 96%
====================================================

ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೊಲೀಸ್ ಪಡೆಗೆ ಸ್ವಾಗತ, Officer ${currentUser.name}. KAVACH AI ತನಿಖಾ ಸಹಾಯಕ ಸಿದ್ಧಗೊಂಡಿದೆ.

ವಿಶ್ಲೇಷಿಸಿದ ಮಾಹಿತಿ:
• ಪರಿಶೀಲಿಸಿದ ಎಫ್‌ಐಆರ್‌ಗಳು: 18
• ಪೊಲೀಸ್ ಠಾಣೆಗಳು: ಕೊರಮಂಗಲ, ಕೆ.ಆರ್. ಸರ್ಕಲ್, ನಿಪ್ಪಾಣಿ ಗಡಿ ಚೆಕ್‌ಪೋಸ್ಟ್
• ಶಂಕಿತರು: 18 (ಇಮ್ರಾನ್ ಶೇಕ್ ಸೇರಿದಂತೆ)
• ವಾಹನಗಳು: KA-09-MA-7711 (ಕಪ್ಪು ಬಣ್ಣದ SUV)

ಮುಖ್ಯ ವಿವರಗಳು:
• ಕೊರಮಂಗಲ ಠಾಣೆ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ವಯೋವೃದ್ಧರನ್ನು ಗುರಿಯಾಗಿಸಿಕೊಂಡು ನಡೆದ APK ಸೈಬರ್ ವಂಚನೆ ಸಿಂಡಿಕೇಟ್ (FIR-2026-BLR-0482) ಪತ್ತೆಯಾಗಿದೆ.
• ಪ್ರಾಥಮಿಕ ಶಂಕಿತ Imran "Cyber King" Shaikh ವಿರುದ್ಧ 4 ಪೂರ್ವಾಪರ ಅಪರಾಧ ಪ್ರಕರಣಗಳಿವೆ.
• ಮೈಸೂರು ಚಿನ್ನದ ದರೋಡೆ ಪ್ರಕರಣದಲ್ಲಿ ಬಳಕೆಯಾದ KA-09-MA-7711 ವಾಹನ ನಿಪ್ಪಾಣಿ NH-48 ಚೆಕ್‌ಪೋಸ್ಟ್‌ನಲ್ಲಿ ದಾಖಲಾಗಿದೆ.`
        : `====================================================
INTELLIGENCE BRIEFING
Investigation ID: KAVACH-INTEL-${Date.now()}
Officer: ${role} (${currentUser.jurisdiction})
Confidence Score: 96%
====================================================

Greetings Officer ${currentUser.name} (${role} - ${currentUser.jurisdiction}). KAVACH AI investigation workstation initialized.

Data analyzed:
• Active FIRs: 18
• Districts: Bengaluru City, Mysuru City, Belagavi, Hubballi-Dharwad, Mangaluru
• Flagged vehicle: KA-09-MA-7711
• Intercept evidence: 24 (CDR logs, ANPR feeds, CrPC 102 bank freezes)

Key findings:
• Active Cyber Fraud Syndicate identified in Koramangala PS jurisdiction (FIR-2026-BLR-0482) deploying APK phishing malware.
• Primary suspect Imran "Cyber King" Shaikh linked to 4 prior convictions with a recidivism risk score of 88/100.
• Inter-state getaway vehicle (KA-09-MA-7711) captured on ANPR toll camera at Nippani NH-48 Checkpost at 03:14 AM.

Recommended action:
• Issue CrPC 102 account freeze order for Canara Bank Koramangala Branch.
• Alert ANPR interceptor patrols on NH-48 Belagavi border for vehicle KA-09-MA-7711.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      confidenceScore: 96,
      sqlQuery: `SELECT f.fir_number, f.incident_date, s.station_name, a.accused_name, e.evidence_type 
FROM CaseMaster f
JOIN Unit s ON f.unit_id = s.unit_id
JOIN Accused a ON f.case_id = a.case_id
JOIN Evidence e ON f.case_id = e.case_id
WHERE f.district_id = 'BLR-CITY' AND f.status = 'ACTIVE'
ORDER BY f.incident_date DESC LIMIT 50;`,
      sources: ['KSP Crime Intelligence Database v2.5', 'State Crime Records Bureau (SCRB)'],
      suggestedFollowUps: language === 'kn'
        ? [
            'ಬೆಂಗಳೂರು ಸೈಬರ್ ಅಪರಾಧಗಳ ಸಮಗ್ರ ಇಂಟೆಲಿಜೆನ್ಸ್ ವರದಿ ನೀಡಿ',
            'ಮೈಸೂರು ಬಂಗಾರ ದರೋಡೆ ಶಂಕಿತರ ಪಟ್ಟಿ ಮತ್ತು CDR ಕರೆ ವಿವರಣೆ',
            'ಎನ್‌ಎಚ್ 48 ಬೆಳಗಾವಿ ಗಡಿ ಚೆಕ್‌ಪೋಸ್ಟ್ ವಾಹನ ತಪಾಸಣೆ ವಿವರ'
          ]
        : [
            'Analyze Call Detail Records (CDR) for suspect Imran Shaikh',
            'Check ANPR vehicle camera hits at Nippani NH-48 Checkpost',
            'Issue CrPC 102 bank account freeze directive for Canara Bank'
          ],
    },
  ]);

  const [loading, setLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [copiedSqlId, setCopiedSqlId] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const reportEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    reportEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (initialQuery && initialQuery.trim() !== '') {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  const latestCopilotMsg = messages[messages.length - 1];

  const handleToggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech Recognition is not supported in this browser. Please type your query.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const handleSpeakText = (msgId: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported on your browser.');
      return;
    }

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.rate = 0.95;

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputMessage;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          language,
          userRole: role,
          jurisdiction: currentUser.jurisdiction,
        }),
      });

      const data = await response.json();

      const copilotMsg: ChatMessage = {
        id: `cop-${Date.now()}`,
        sender: 'copilot',
        text: data.text || 'Analysis completed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sqlQuery: data.sqlQuery,
        confidenceScore: data.confidenceScore || 96,
        sources: data.sources || ['KSP Crime Intelligence Database v2.5'],
        suggestedFollowUps: data.suggestedFollowUps || [],
      };

      setMessages(prev => [...prev, copilotMsg]);
    } catch (err) {
      console.error('Copilot send error:', err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'copilot',
        text: 'Error connecting to intelligence server. Please verify network status.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopySql = (id: string, sql: string) => {
    navigator.clipboard.writeText(sql);
    setCopiedSqlId(id);
    setTimeout(() => setCopiedSqlId(null), 2000);
  };

  const workflowSteps = [
    { num: 1, label: 'Objective & intent', desc: 'Crime type, location, persons parsed' },
    { num: 2, label: 'KSP database verification', desc: 'Cross-referencing active FIR records' },
    { num: 3, label: 'Secure SQL generation', desc: 'Validating RBAC permissions & query safety' },
    { num: 4, label: 'Record correlation engine', desc: 'Identified Jamtara syndicate & ANPR hits' },
    { num: 5, label: 'Predictive risk calculation', desc: 'Recidivism risk score 88/100 calculated' },
    { num: 6, label: 'Knowledge graph mapping', desc: 'Mapped 18 connected suspect & vehicle nodes' },
    { num: 7, label: 'Explainable AI synthesis', desc: 'Generated supporting evidence links' },
    { num: 8, label: 'Actionable directives', desc: 'CrPC 102 bank freeze & ANPR intercept' },
  ];

  return (
    <div id="investigation-console-view" className="p-4 sm:p-6 max-w-[1600px] mx-auto space-y-4 h-[calc(100vh-4.5rem)] flex flex-col bg-slate-50 text-slate-900 font-sans">
      
      {/* Workstation Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shrink-0 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 tracking-tight flex items-center space-x-2">
              <span>Intelligence investigation workstation</span>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-2 py-0.5 rounded">
                Enterprise
              </span>
            </h1>
            <p className="text-xs text-slate-500 hidden sm:block">
              Government of Karnataka | KSP Crime Intelligence & Decision Support Platform
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-md font-semibold flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Encrypted workflow</span>
          </span>
        </div>
      </div>

      {/* 3-COLUMN WORKSTATION LAYOUT */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        
        {/* LEFT PANEL: Investigation Progress (3 Columns ~ 25%) */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between space-y-3 overflow-y-auto">
          
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-900">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>Investigation progress</span>
              </div>
              <span className="text-xs text-emerald-700 font-bold">100% executed</span>
            </div>

            {/* Steps Timeline */}
            <div className="space-y-2 text-xs">
              {workflowSteps.map(step => (
                <div key={step.num} className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg flex items-start space-x-2">
                  <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    ✓
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-slate-800">
                      Step {step.num}: {step.label}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Metrics */}
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs space-y-1.5 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Confidence score:</span>
              <span className="text-emerald-700 font-bold">96%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Data analyzed:</span>
              <span className="text-blue-700 font-semibold">18 FIRs | 24 Evidence</span>
            </div>
          </div>

        </div>

        {/* CENTER PANEL: Official Intelligence Report (6 Columns ~ 50%) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between min-h-0">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Official intelligence report
              </h2>
            </div>

            {latestCopilotMsg && latestCopilotMsg.text && (
              <button
                onClick={() => handleSpeakText(latestCopilotMsg.id, latestCopilotMsg.text)}
                className="flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800 font-semibold"
              >
                {speakingMsgId === latestCopilotMsg.id ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>Stop audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Read aloud</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Report Content Container */}
          <div className="flex-1 overflow-y-auto my-3 bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs leading-relaxed space-y-4">
            
            {messages.map((msg) => {
              if (msg.sender === 'user') {
                return (
                  <div key={msg.id} className="bg-blue-50 border border-blue-200 text-blue-900 p-3 rounded-lg font-medium">
                    <span className="text-blue-700 block text-[10px] font-bold uppercase tracking-wider">Officer Query:</span>
                    "{msg.text}"
                  </div>
                );
              }

              return (
                <div key={msg.id} className="space-y-3">
                  <div className="whitespace-pre-wrap text-slate-800 font-mono text-xs leading-relaxed">
                    {msg.text}
                  </div>

                  {/* Generated SQL Code Block */}
                  {msg.sqlQuery && (
                    <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs text-blue-700 font-semibold border-b border-slate-100 pb-1.5">
                        <span className="flex items-center space-x-1.5">
                          <Database className="w-4 h-4" />
                          <span>Generated secure SQL query</span>
                        </span>
                        <button
                          onClick={() => handleCopySql(msg.id, msg.sqlQuery!)}
                          className="text-slate-500 hover:text-slate-800 flex items-center space-x-1"
                        >
                          {copiedSqlId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedSqlId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="text-[11px] text-slate-700 overflow-x-auto p-2 bg-slate-50 rounded border border-slate-200 font-mono">
                        <code>{msg.sqlQuery}</code>
                      </pre>
                    </div>
                  )}

                  {/* Suggested Follow-Ups */}
                  {msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-200">
                      <div className="text-[11px] text-slate-500 font-semibold">Recommended follow-ups:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedFollowUps.map((q, qIdx) => (
                          <button
                            key={qIdx}
                            onClick={() => handleSendMessage(q)}
                            className="text-xs bg-white hover:bg-slate-100 text-blue-700 border border-slate-200 px-2.5 py-1 rounded-md transition-colors flex items-center space-x-1 font-medium"
                          >
                            <span>• {q}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              );
            })}

            {loading && (
              <div className="flex items-center space-x-2 text-blue-600 text-xs py-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Running intelligence reasoning engine...</span>
              </div>
            )}

            <div ref={reportEndRef} />
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
            <span className="text-slate-500">Official Karnataka State Police Report Standard</span>
            <button
              onClick={() => alert('Downloading official PDF Intelligence Report...')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>Export PDF report</span>
            </button>
          </div>

        </div>

        {/* RIGHT PANEL: Evidence & Intercept Logs (3 Columns ~ 25%) */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between space-y-3 overflow-y-auto">
          
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-900">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Evidence & intercept logs</span>
              </div>
            </div>

            {/* Evidence Cards */}
            <div className="space-y-2.5 text-xs">
              
              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-blue-700 font-semibold">
                  <span className="flex items-center space-x-1">
                    <Phone className="w-3.5 h-3.5" />
                    <span>CDR Tower Intercept</span>
                  </span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 rounded">EV-101</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Phone +91 98450 11204 recorded 14 tower dump calls to Jamtara node.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-amber-800 font-semibold">
                  <span className="flex items-center space-x-1">
                    <Car className="w-3.5 h-3.5" />
                    <span>ANPR Camera Hit</span>
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 rounded">EV-103</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Black SUV KA-09-MA-7711 captured at Nippani NH-48 Toll (03:14 AM).
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-emerald-800 font-semibold">
                  <span className="flex items-center space-x-1">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>CrPC 102 Directive</span>
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 rounded">EV-102</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Canara Bank Mule Account ...8821 freeze order served to Branch Mgr.
                </p>
              </div>

            </div>
          </div>

          {/* Quick Case Jump */}
          {onOpenCaseFile && (
            <button
              onClick={() => onOpenCaseFile('FIR-2026-BLR-0482')}
              className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-blue-700 py-2 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
            >
              <span>Inspect FIR-2026-BLR-0482</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}

        </div>

      </div>

      {/* BOTTOM COMMAND PROMPT BAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shrink-0 space-y-2 shadow-xs">
        <div className="flex items-center space-x-2">
          
          <button
            onClick={handleToggleVoiceInput}
            className={`p-2.5 rounded-lg text-xs font-medium transition-colors ${
              isListening
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-slate-100 hover:bg-slate-200 text-blue-700 border border-slate-200'
            }`}
            title={isListening ? 'Stop Listening' : 'Start Voice Input'}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder="Submit investigation query (e.g., 'Analyze CDR tower dumps for suspect Imran Shaikh' or 'ಮೈಸೂರು ದರೋಡೆ ಶಂಕಿತರ ಪಟ್ಟಿ')"
            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-sans"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim() || loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 transition-colors shadow-xs"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Start investigation</span>
          </button>

        </div>
      </div>

    </div>
  );
};
