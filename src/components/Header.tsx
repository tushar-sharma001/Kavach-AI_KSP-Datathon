import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { translations } from '../data/translations';
import { Role } from '../types';
import { Shield, Globe, Bell, User as UserIcon, AlertTriangle, ChevronDown, Mic, Radio } from 'lucide-react';
import { VoiceAssistant } from './VoiceAssistant';

interface HeaderProps {
  unreadAlertCount: number;
  onOpenAlerts: () => void;
  onQuickCopilot?: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ unreadAlertCount, onOpenAlerts, onQuickCopilot }) => {
  const { currentUser, role, setRole, language, setLanguage } = useAuth();
  const t = translations[language];
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);

  const rolesList: Role[] = ['Constable', 'Inspector', 'SP', 'DIG', 'Commissioner', 'Admin'];

  return (
    <>
      <header id="header-container" className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            
            {/* Left: Official Government Emblem & Department Name */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-blue-700 flex items-center justify-center text-white shadow-xs shrink-0">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm tracking-tight text-slate-900">
                    {language === 'kn' ? 'ಕವಾಚ್ ಎಐ - ಕರ್ನಾಟಕ ಪೊಲೀಸ್' : 'KAVACH AI'}
                  </span>
                  <span className="text-[10px] bg-blue-50 text-blue-800 border border-blue-200 font-semibold px-2 py-0.5 rounded">
                    Government of Karnataka | KSP
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 hidden sm:block">
                  Karnataka Intelligence Vigilance, Analytics & Decision Support System
                </p>
              </div>
            </div>

            {/* Center High-Level Alert Ticker */}
            <div className="hidden lg:flex items-center bg-amber-50 border border-amber-200 rounded-full px-3 py-1 text-xs text-amber-900 space-x-2 max-w-md truncate">
              <Radio className="w-3.5 h-3.5 text-amber-600 shrink-0 animate-pulse" />
              <span className="truncate">
                <strong className="font-semibold">Notice:</strong> ANPR flagged vehicle KA-09-MA-7711 at Nippani Checkpost.
              </span>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center space-x-2.5 text-xs">
              
              {/* Voice Terminal Launcher -> AI Investigation Assistant */}
              <button
                onClick={() => setShowVoiceModal(true)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-medium transition-colors"
                title="Open AI Investigation Assistant"
              >
                <Mic className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">AI Investigation Assistant</span>
              </button>

              {/* Early Warning Bell */}
              <button
                id="header-alert-btn"
                onClick={onOpenAlerts}
                className="relative p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
                title="Early Warning Alerts"
              >
                <Bell className="w-4 h-4" />
                {unreadAlertCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {unreadAlertCount}
                  </span>
                )}
              </button>

              {/* Language Toggle */}
              <button
                id="header-lang-btn"
                onClick={() => setLanguage(language === 'en' ? 'kn' : 'en')}
                className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-medium transition-all"
              >
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <span>{language === 'en' ? 'English' : 'ಕನ್ನಡ'}</span>
              </button>

              {/* Role Switcher */}
              <div className="relative group">
                <div className="flex items-center space-x-1 bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 cursor-pointer hover:bg-slate-200 transition-colors font-medium">
                  <span className="text-slate-500">{t.role}:</span>
                  <span className="font-semibold text-blue-700">{role}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </div>
                
                <div className="absolute right-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1 hidden group-hover:block z-50">
                  <div className="px-3 py-1 text-[10px] font-semibold text-slate-400 border-b border-slate-100 uppercase tracking-wider">
                    Switch Role
                  </div>
                  {rolesList.map(r => (
                    <button
                      key={r}
                      onClick={() => setRole(r)}
                      className={`w-full text-left px-3 py-1.5 text-xs transition-colors flex items-center justify-between ${
                        r === role ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{t.roles[r]}</span>
                      {r === role && <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* User Profile Badge */}
              <div className="hidden md:flex items-center space-x-2 pl-2 border-l border-slate-200">
                <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-semibold text-xs">
                  <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-slate-800">{currentUser.name}</p>
                  <p className="text-[10px] text-slate-500">{currentUser.badgeNumber}</p>
                </div>
              </div>

            </div>

          </div>
        </div>
      </header>

      {/* Voice Assistant Modal */}
      <VoiceAssistant
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onSendQuery={(q) => {
          if (onQuickCopilot) onQuickCopilot(q);
        }}
      />
    </>
  );
};
