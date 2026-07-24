export interface MessageTurn {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  sqlQuery?: string;
  metadata?: Record<string, any>;
}

export interface ConversationSession {
  sessionId: string;
  userId: string;
  userRole: string;
  jurisdiction: string;
  turns: MessageTurn[];
  summary: string;
  createdAt: string;
  updatedAt: string;
}

export class ConversationMemoryStore {
  private sessions: Map<string, ConversationSession> = new Map();

  public getOrCreateSession(sessionId: string, userId: string = 'OFF-1092', userRole: string = 'Inspector', jurisdiction: string = 'Bengaluru City'): ConversationSession {
    if (!this.sessions.has(sessionId)) {
      const newSession: ConversationSession = {
        sessionId,
        userId,
        userRole,
        jurisdiction,
        turns: [],
        summary: 'New KSP Intelligence Investigation Session Started.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      this.sessions.set(sessionId, newSession);
    }
    return this.sessions.get(sessionId)!;
  }

  public addTurn(sessionId: string, turn: Omit<MessageTurn, 'id' | 'timestamp'>): ConversationSession {
    const session = this.getOrCreateSession(sessionId);
    const fullTurn: MessageTurn = {
      ...turn,
      id: `TURN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
    };

    session.turns.push(fullTurn);
    session.updatedAt = new Date().toISOString();

    // Maintain a rolling memory window of 10 turns max
    if (session.turns.length > 10) {
      session.turns = session.turns.slice(session.turns.length - 10);
    }

    // Update running summary
    const lastUserQuery = session.turns.filter(t => t.sender === 'user').slice(-1)[0]?.text || '';
    session.summary = `Session focused on query regarding: "${lastUserQuery.substring(0, 80)}" with ${session.turns.length} exchange turns recorded.`;

    return session;
  }

  public getFormattedHistory(sessionId: string): string {
    const session = this.sessions.get(sessionId);
    if (!session || session.turns.length === 0) return 'No previous conversation turns.';

    return session.turns
      .map(t => `${t.sender.toUpperCase()}: ${t.text}`)
      .join('\n');
  }

  public clearSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }
}

export const globalMemoryStore = new ConversationMemoryStore();
