import { FIRRecord } from '../../types';

export interface RAGChunk {
  id: string;
  source: 'FIR_RECORD' | 'PENAL_CODE' | 'CRIMINAL_ANTECEDENT' | 'SOP_GUIDELINE';
  title: string;
  content: string;
  metadata: Record<string, any>;
  score?: number;
}

// In-Memory Vector & Hybrid Keyword Search Knowledge Base for KSP Sentinel
const KSP_PENAL_CODES = [
  {
    id: 'SEC-IPC-420',
    source: 'PENAL_CODE' as const,
    title: 'IPC Section 420 / BNS Section 318 - Cheating & Fraud',
    content: 'Cheating and dishonestly inducing delivery of property. Applies to financial fraud, cyber phishing, digital arrests, and fake investment schemes.',
    metadata: { section: '420 IPC', bns: '318 BNS', category: 'Cybercrime / Fraud' },
  },
  {
    id: 'SEC-IT-66D',
    source: 'PENAL_CODE' as const,
    title: 'IT Act Section 66D - Personation by Computer Resource',
    content: 'Punishment for cheating by personation using computer resource. Covers fake APK downloads, spoofed WhatsApp customer support, and identity theft.',
    metadata: { section: '66D IT Act', category: 'Cybercrime' },
  },
  {
    id: 'SEC-IPC-395',
    source: 'PENAL_CODE' as const,
    title: 'IPC Section 395 / BNS Section 310 - Dacoity & Armed Robbery',
    content: 'Punishment for dacoity involving 5 or more persons with deadly weapons. Applies to organized jewelry store heists, bank robberies, and highway intercepts.',
    metadata: { section: '395 IPC', bns: '310 BNS', category: 'Organized Crime' },
  },
  {
    id: 'SEC-CRPC-102',
    source: 'SOP_GUIDELINE' as const,
    title: 'CrPC Section 102 - Power of Police Officer to Seize Property / Freeze Mule Bank Accounts',
    content: 'Allows Investigating Officers (IO) to issue urgent freeze orders to banks holding illicit funds from cyber fraud or stolen assets.',
    metadata: { section: '102 CrPC', category: 'Procedure / SOP' },
  },
];

export class RAGEngine {
  private knowledgeBase: RAGChunk[] = [...KSP_PENAL_CODES];

  constructor(firs: FIRRecord[]) {
    this.indexFIRs(firs);
  }

  public indexFIRs(firs: FIRRecord[]) {
    const firChunks: RAGChunk[] = firs.map(fir => ({
      id: `CHUNK-${fir.firNumber}`,
      source: 'FIR_RECORD',
      title: `${fir.firNumber} - ${fir.stationName} (${fir.district})`,
      content: `FIR Number: ${fir.firNumber}. Station: ${fir.stationName}, District: ${fir.district}. Category: ${fir.category}. Severity: ${fir.severity}. Status: ${fir.status}. Summary: ${fir.summary}. Suspects: ${fir.suspects.map(s => `${s.name} (${s.alias || 'No alias'}, Risk: ${s.riskScore})`).join(', ')}. Sections: ${fir.sectionsIPC.join(', ')}. Investigating Officer: ${fir.investigatingOfficer}. Tags: ${fir.tags.join(', ')}.`,
      metadata: {
        firNumber: fir.firNumber,
        district: fir.district,
        category: fir.category,
        severity: fir.severity,
        suspects: fir.suspects,
      },
    }));

    this.knowledgeBase = [...KSP_PENAL_CODES, ...firChunks];
  }

  public retrieveContext(query: string, topK: number = 4): { contextText: string; chunks: RAGChunk[] } {
    const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 2);

    const scoredChunks = this.knowledgeBase.map(chunk => {
      let score = 0;
      const fullText = (chunk.title + ' ' + chunk.content + ' ' + JSON.stringify(chunk.metadata)).toLowerCase();

      for (const term of terms) {
        if (fullText.includes(term)) {
          score += 2;
        }
        if (chunk.title.toLowerCase().includes(term)) {
          score += 3;
        }
      }

      // Exact phrase bonus
      if (fullText.includes(query.toLowerCase())) {
        score += 10;
      }

      return { ...chunk, score };
    });

    const results = scoredChunks
      .filter(c => (c.score || 0) > 0)
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, topK);

    const fallbackResults = results.length > 0 ? results : this.knowledgeBase.slice(0, topK);

    const contextText = fallbackResults
      .map(c => `[Source: ${c.source} | ${c.title}]\n${c.content}`)
      .join('\n\n');

    return {
      contextText,
      chunks: fallbackResults,
    };
  }
}
