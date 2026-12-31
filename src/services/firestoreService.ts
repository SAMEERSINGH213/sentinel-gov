import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  orderBy,
  limit,
  Timestamp,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { db, isFirebaseConfigPresent } from '../config/firebase';
import {
  LLMInteraction,
  AuditLogEntry,
  FeedbackEntry,
  AgentSettings,
  DashboardStats,
} from '../types';

export class FirestoreService {
  private readonly INTERACTIONS_COLLECTION = 'interactions';
  private readonly AUDIT_LOGS_COLLECTION = 'auditLogs';
  private readonly FEEDBACK_COLLECTION = 'feedback';
  private readonly SETTINGS_COLLECTION = 'settings';
  private readonly SETTINGS_DOC_ID = 'agentSettings';

  private getDb() {
    if (!db) {
      throw new Error('Firebase Firestore is not configured');
    }
    return db;
  }

  private cleanObjectForFirestore(obj: unknown): unknown {
    if (obj === null || obj === undefined) return null;
    if (obj instanceof Date) return Timestamp.fromDate(obj);
    if (Array.isArray(obj)) return obj.map((item) => this.cleanObjectForFirestore(item));
    if (typeof obj === 'object') {
      const cleaned: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(obj)) {
        if (value !== undefined) {
          cleaned[key] = this.cleanObjectForFirestore(value);
        }
      }
      return cleaned;
    }
    return obj;
  }

  async saveInteraction(interaction: LLMInteraction): Promise<string> {
    const database = this.getDb();
    const interactionData = this.cleanObjectForFirestore(interaction) as DocumentData;
    const docRef = await addDoc(collection(database, this.INTERACTIONS_COLLECTION), interactionData);
    return docRef.id;
  }

  async getInteractions(limitCount: number = 50): Promise<LLMInteraction[]> {
    try {
      const database = this.getDb();
      const q = query(
        collection(database, this.INTERACTIONS_COLLECTION),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      return this.convertInteractionsSnapshot(querySnapshot);
    } catch (error) {
      console.error('Error fetching interactions:', error);
      return [];
    }
  }

  async updateInteraction(id: string, updates: Partial<LLMInteraction>): Promise<void> {
    const database = this.getDb();
    const docRef = doc(database, this.INTERACTIONS_COLLECTION, id);
    const updateData = this.cleanObjectForFirestore(updates) as DocumentData;
    await updateDoc(docRef, updateData);
  }

  async saveAuditLog(auditLog: AuditLogEntry): Promise<string> {
    const database = this.getDb();
    const auditLogData = this.cleanObjectForFirestore(auditLog) as DocumentData;
    const docRef = await addDoc(collection(database, this.AUDIT_LOGS_COLLECTION), auditLogData);
    return docRef.id;
  }

  async getAuditLogs(limitCount: number = 100): Promise<AuditLogEntry[]> {
    try {
      const database = this.getDb();
      const q = query(
        collection(database, this.AUDIT_LOGS_COLLECTION),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((snapshotDoc) => {
        const data = snapshotDoc.data();
        return {
          ...data,
          id: snapshotDoc.id,
          timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(),
        } as AuditLogEntry;
      });
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      return [];
    }
  }

  async saveFeedback(feedback: FeedbackEntry): Promise<string> {
    const database = this.getDb();
    const feedbackData = this.cleanObjectForFirestore(feedback) as DocumentData;
    const docRef = await addDoc(collection(database, this.FEEDBACK_COLLECTION), feedbackData);
    return docRef.id;
  }

  async getFeedback(limitCount: number = 100): Promise<FeedbackEntry[]> {
    try {
      const database = this.getDb();
      const q = query(
        collection(database, this.FEEDBACK_COLLECTION),
        orderBy('timestamp', 'desc'),
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((snapshotDoc) => {
        const data = snapshotDoc.data();
        return {
          ...data,
          id: snapshotDoc.id,
          timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(),
        } as FeedbackEntry;
      });
    } catch (error) {
      console.error('Error fetching feedback:', error);
      return [];
    }
  }

  async saveSettings(settings: AgentSettings): Promise<void> {
    const database = this.getDb();
    const docRef = doc(database, this.SETTINGS_COLLECTION, this.SETTINGS_DOC_ID);
    await setDoc(docRef, settings, { merge: true });
  }

  async getSettings(): Promise<AgentSettings> {
    const defaultSettings: AgentSettings = {
      policyEnforcer: { enabled: true },
      verifier: { enabled: true },
      auditLogger: { enabled: true },
      responseAgent: { enabled: true },
      feedbackAgent: { enabled: true },
      severityThreshold: 7.0,
    };

    try {
      const database = this.getDb();
      const docRef = doc(database, this.SETTINGS_COLLECTION, this.SETTINGS_DOC_ID);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data() as AgentSettings;
      }
      await this.saveSettings(defaultSettings);
      return defaultSettings;
    } catch (error) {
      console.error('Error fetching settings:', error);
      return defaultSettings;
    }
  }

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const [interactions, auditLogs] = await Promise.all([
        this.getInteractions(1000),
        this.getAuditLogs(1000),
      ]);

      const total = interactions.length;
      const flagged = interactions.filter((i) => i.status === 'blocked').length;

      const severitySum = interactions.reduce((sum, i) => {
        const severityValue = { low: 1, medium: 2, high: 3, critical: 4 }[i.severity];
        return sum + severityValue;
      }, 0);

      const violationCounts = interactions.reduce((counts, interaction) => {
        interaction.violations.forEach((violation) => {
          counts[violation.type] = (counts[violation.type] || 0) + 1;
        });
        return counts;
      }, {} as Record<string, number>);

      const topViolations = Object.entries(violationCounts)
        .map(([type, count]) => ({ type, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const agentActionCounts = auditLogs.reduce((counts, log) => {
        counts[log.agentName] = (counts[log.agentName] || 0) + 1;
        return counts;
      }, {} as Record<string, number>);

      const agentActivity = Object.entries(agentActionCounts)
        .map(([agent, actions]) => ({ agent, actions }))
        .sort((a, b) => b.actions - a.actions);

      return {
        totalInteractions: total,
        flaggedInteractions: flagged,
        averageSeverity: total > 0 ? severitySum / total : 0,
        topViolations,
        agentActivity,
      };
    } catch (error) {
      console.error('Error calculating dashboard stats:', error);
      return {
        totalInteractions: 0,
        flaggedInteractions: 0,
        averageSeverity: 0,
        topViolations: [],
        agentActivity: [],
      };
    }
  }

  private convertInteractionsSnapshot(querySnapshot: QuerySnapshot<DocumentData>): LLMInteraction[] {
    return querySnapshot.docs.map((snapshotDoc) => {
      const data = snapshotDoc.data();
      return {
        ...data,
        id: snapshotDoc.id,
        timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(),
        agentActions:
          data.agentActions?.map((action: { timestamp?: { toDate?: () => Date } }) => ({
            ...action,
            timestamp: action.timestamp?.toDate ? action.timestamp.toDate() : new Date(),
          })) || [],
        userFeedback: data.userFeedback
          ? {
              ...data.userFeedback,
              timestamp: data.userFeedback.timestamp?.toDate
                ? data.userFeedback.timestamp.toDate()
                : new Date(),
            }
          : undefined,
      } as LLMInteraction;
    });
  }

  isConfigured(): boolean {
    return isFirebaseConfigPresent;
  }
}

export const firestoreService = new FirestoreService();
