import type { ExperimentSession } from '../types';

export interface ExperimentHistory {
  totalExperiments: number;
  successfulReactions: number;
  failedReactions: number;
  totalTimeSpent: number; // in minutes
  averageYield: number;
}

export type ExportFormat = 'json' | 'csv' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  includeImages?: boolean;
  includeMetadata?: boolean;
  dateRange?: {
    from: Date;
    to: Date;
  };
}

/**
 * ExperimentService: Session management, history tracking, and data export
 */
export class ExperimentService {
  private dbName = 'ChemLabDatabase';
  private storeName = 'experiments';
  private db: IDBDatabase | null = null;

  constructor() {
    this.initializeDatabase();
  }

  /**
   * Initialize IndexedDB
   */
  private initializeDatabase(): void {
    if (typeof window === 'undefined' || !window.indexedDB) {
      console.warn('IndexedDB not available');
      return;
    }

    const request = window.indexedDB.open(this.dbName, 1);

    request.onerror = () => {
      console.error('Database failed to open');
    };

    request.onsuccess = () => {
      this.db = request.result;
      console.log('Experiment database initialized');
    };

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(this.storeName)) {
        const objectStore = db.createObjectStore(this.storeName, { keyPath: 'id' });
        objectStore.createIndex('timestamp', 'startTime', { unique: false });
        objectStore.createIndex('name', 'name', { unique: false });
        objectStore.createIndex('status', 'status', { unique: false });
      }
    };
  }

  /**
   * Save experiment session to database
   */
  async saveExperiment(session: ExperimentSession): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const objectStore = transaction.objectStore(this.storeName);
      const request = objectStore.put({
        ...session,
        savedAt: new Date(),
      });

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Load experiment session by ID
   */
  async loadExperiment(id: string): Promise<ExperimentSession | null> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readonly');
      const objectStore = transaction.objectStore(this.storeName);
      const request = objectStore.get(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  /**
   * Get all experiments
   */
  async getAllExperiments(): Promise<ExperimentSession[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readonly');
      const objectStore = transaction.objectStore(this.storeName);
      const request = objectStore.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  /**
   * Delete experiment by ID
   */
  async deleteExperiment(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const objectStore = transaction.objectStore(this.storeName);
      const request = objectStore.delete(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Get experiment history statistics
   */
  async getHistory(): Promise<ExperimentHistory> {
    const experiments = await this.getAllExperiments();

    const totalExperiments = experiments.length;
    const successfulReactions = experiments.filter(e => e.status === 'completed').length;
    const failedReactions = experiments.filter(e => e.status === 'failed').length;

    let totalTimeSpent = 0;
    let totalYield = 0;
    let yieldCount = 0;

    experiments.forEach(exp => {
      if (exp.startTime && exp.endTime) {
        totalTimeSpent += (new Date(exp.endTime).getTime() - new Date(exp.startTime).getTime()) / 60000; // ms to minutes
      }

      if (exp.results && exp.results.length > 0) {
        exp.results.forEach(result => {
          if (result.yield) {
            totalYield += result.yield;
            yieldCount++;
          }
        });
      }
    });

    const averageYield = yieldCount > 0 ? totalYield / yieldCount : 0;

    return {
      totalExperiments,
      successfulReactions,
      failedReactions,
      totalTimeSpent: Math.round(totalTimeSpent),
      averageYield: Math.round(averageYield * 10) / 10,
    };
  }

  /**
   * Export experiments to JSON
   */
  async exportToJSON(experiments?: ExperimentSession[]): Promise<string> {
    const data = experiments || (await this.getAllExperiments());
    const exportData = {
      exportDate: new Date().toISOString(),
      totalExperiments: data.length,
      experiments: data,
    };
    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Export experiments to CSV
   */
  async exportToCSV(experiments?: ExperimentSession[]): Promise<string> {
    const data = experiments || (await this.getAllExperiments());

    const headers = [
      'ID',
      'Name',
      'Description',
      'Start Time',
      'End Time',
      'Status',
      'Reactants',
      'Products',
      'Results Count',
    ];

    const rows = data.map(exp => [
      exp.id,
      exp.name,
      exp.description,
      new Date(exp.startTime).toLocaleString(),
      exp.endTime ? new Date(exp.endTime).toLocaleString() : 'N/A',
      exp.status,
      exp.materials?.map(m => m.name).join(';') || '',
      exp.procedures?.length || 0,
      exp.results?.length || 0,
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row
          .map(cell =>
            typeof cell === 'string' && cell.includes(',')
              ? `"${cell}"`
              : cell
          )
          .join(',')
      )
      .join('\n');

    return csv;
  }

  /**
   * Export experiments to PDF (returns data URL)
   */
  async exportToPDF(experiments?: ExperimentSession[]): Promise<string> {
    const data = experiments || (await this.getAllExperiments());

    // Simple HTML-to-PDF approach (in real app, use a PDF library)
    let html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Chemistry Lab Experiment Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #0084FF; }
          h2 { color: #0084FF; margin-top: 20px; border-bottom: 2px solid #00D4FF; padding-bottom: 10px; }
          .experiment { page-break-inside: avoid; margin-bottom: 20px; padding: 15px; border: 1px solid #e0e0e0; border-radius: 8px; }
          .experiment h3 { margin-top: 0; color: #333; }
          table { width: 100%; border-collapse: collapse; margin: 10px 0; }
          th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #f2f2f2; font-weight: bold; }
          .success { color: #00DD77; }
          .failed { color: #FF3333; }
        </style>
      </head>
      <body>
        <h1>🧪 Chemistry Laboratory Experiment Report</h1>
        <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Total Experiments:</strong> ${data.length}</p>
    `;

    data.forEach(exp => {
      const statusClass = exp.status === 'completed' ? 'success' : 'failed';
      html += `
        <div class="experiment">
          <h3>${exp.name}</h3>
          <p><strong>ID:</strong> ${exp.id}</p>
          <p><strong>Description:</strong> ${exp.description}</p>
          <p><strong>Status:</strong> <span class="${statusClass}">${exp.status}</span></p>
          <p><strong>Start Time:</strong> ${new Date(exp.startTime).toLocaleString()}</p>
          ${exp.endTime ? `<p><strong>End Time:</strong> ${new Date(exp.endTime).toLocaleString()}</p>` : ''}
          <p><strong>Materials Used:</strong> ${exp.materials?.map(m => m.name).join(', ') || 'None'}</p>
          <p><strong>Results Count:</strong> ${exp.results?.length || 0}</p>
        </div>
      `;
    });

    html += `
      </body>
      </html>
    `;

    // Convert to data URL
    const blob = new Blob([html], { type: 'text/html' });
    return URL.createObjectURL(blob);
  }

  /**
   * Generate experiment summary
   */
  async generateSummary(experiment: ExperimentSession): Promise<string> {
    const duration = experiment.endTime
      ? Math.round(
          (new Date(experiment.endTime).getTime() - new Date(experiment.startTime).getTime()) /
            1000 /
            60
        )
      : 0;

    const summary = `
EXPERIMENT SUMMARY
==================

Name: ${experiment.name}
ID: ${experiment.id}
Description: ${experiment.description}

TIMING
------
Start Time: ${new Date(experiment.startTime).toLocaleString()}
${experiment.endTime ? `End Time: ${new Date(experiment.endTime).toLocaleString()}` : 'Still in progress'}
Duration: ${duration} minutes
Status: ${experiment.status}

MATERIALS & EQUIPMENT
---------------------
Materials Used: ${experiment.materials?.map(m => `${m.name} (${m.molecularWeight}g/mol)`).join(', ') || 'None'}
Equipment: ${experiment.equipment?.map(e => e.name).join(', ') || 'None'}
Workstation: ${experiment.workstation}

RESULTS
-------
Total Results: ${experiment.results?.length || 0}
${
  experiment.results && experiment.results.length > 0
    ? experiment.results
        .map(
          (r, i) =>
            `Result ${i + 1}: ${r.product.name} - Yield: ${r.yield}%, Purity: ${r.purity || 'N/A'}%`
        )
        .join('\n')
    : 'No results recorded'
}

OBSERVATIONS
------------
${experiment.observations?.map(o => `- ${o.description}`).join('\n') || 'No observations recorded'}

AI INTERACTIONS
---------------
Total AI Questions: ${experiment.aiInteractions?.length || 0}

SAVED PROGRESS: ${experiment.savedProgress}%
    `;

    return summary;
  }

  /**
   * Import experiments from JSON
   */
  async importFromJSON(jsonString: string): Promise<ExperimentSession[]> {
    try {
      const data = JSON.parse(jsonString);
      const experiments = Array.isArray(data.experiments) ? data.experiments : [data];

      for (const exp of experiments) {
        await this.saveExperiment(exp);
      }

      return experiments;
    } catch (error) {
      throw new Error(`Failed to import JSON: ${error}`);
    }
  }

  /**
   * Clear all experiments
   */
  async clearAll(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const objectStore = transaction.objectStore(this.storeName);
      const request = objectStore.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
}

// Export singleton
export const experimentService = new ExperimentService();

export default ExperimentService;
