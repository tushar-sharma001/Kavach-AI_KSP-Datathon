import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role, Language } from '../types';

interface AuthContextType {
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  role: Role;
  setRole: (role: Role) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const DEFAULT_USER: User = {
  id: 'USR-801',
  name: 'Ananya Sharma',
  badgeNumber: 'KSP-IND-7709',
  role: 'SP',
  jurisdiction: 'Bengaluru Central Division',
  rank: 'Superintendent of Police',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USER);
  const [language, setLanguage] = useState<Language>('en');

  const setRole = (newRole: Role) => {
    setCurrentUser(prev => ({
      ...prev,
      role: newRole,
      rank: newRole === 'Constable' ? 'Police Constable' :
            newRole === 'Inspector' ? 'Police Inspector' :
            newRole === 'SP' ? 'Superintendent of Police' :
            newRole === 'DIG' ? 'Deputy Inspector General' :
            newRole === 'Commissioner' ? 'Police Commissioner' : 'System Admin',
    }));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        role: currentUser.role,
        setRole,
        language,
        setLanguage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
