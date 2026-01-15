import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { experimentService, type ExperimentHistory, type ExportFormat } from '../services/experimentService';
import './ExportModal.css';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * ExportModal Component
 * Modal for viewing experiment history and exporting data
 */
const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('json');
  const [history, setHistory] = useState<ExperimentHistory | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'history' | 'export'>('history');

  const currentExperiment = useSelector(
    (state: RootState) => state.lab.currentExperiment
  );

  // Load history on open
  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen]);

  const loadHistory = async () => {
    try {
      const historyData = await experimentService.getHistory();
      setHistory(historyData);
    } catch (error) {
      console.error('Failed to load history:', error);
      setExportMessage('Failed to load experiment history');
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportMessage('');

    try {
      let data = '';
      let filename = '';
      let mimeType = 'text/plain';

      switch (exportFormat) {
        case 'json':
          data = await experimentService.exportToJSON();
          filename = `experiments_${new Date().toISOString().split('T')[0]}.json`;
          mimeType = 'application/json';
          break;
        case 'csv':
          data = await experimentService.exportToCSV();
          filename = `experiments_${new Date().toISOString().split('T')[0]}.csv`;
          mimeType = 'text/csv';
          break;
        case 'pdf':
          data = await experimentService.exportToPDF();
          filename = `experiments_${new Date().toISOString().split('T')[0]}.html`;
          mimeType = 'text/html';
          break;
      }

      // Create and trigger download
      const blob = new Blob([data], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportMessage(`✅ Exported ${exportFormat.toUpperCase()} successfully!`);
      setTimeout(() => setExportMessage(''), 3000);
    } catch (error) {
      console.error('Export error:', error);
      setExportMessage(`❌ Export failed: ${error}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCurrentExperiment = async () => {
    if (!currentExperiment) {
      setExportMessage('No current experiment to export');
      return;
    }

    setIsExporting(true);
    setExportMessage('');

    try {
      const summary = await experimentService.generateSummary(currentExperiment as any);
      const filename = `experiment_${currentExperiment.id}_summary.txt`;
      const blob = new Blob([summary], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportMessage('✅ Experiment summary exported successfully!');
      setTimeout(() => setExportMessage(''), 3000);
    } catch (error) {
      console.error('Export error:', error);
      setExportMessage(`❌ Export failed: ${error}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure? This will delete all saved experiments.')) {
      try {
        await experimentService.clearAll();
        setExportMessage('✅ All experiments cleared');
        loadHistory();
      } catch (error) {
        setExportMessage(`❌ Failed to clear experiments: ${error}`);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="export-modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2>📊 Experiment Manager</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {/* Tabs */}
        <div className="modal-tabs">
          <button
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            📈 History & Statistics
          </button>
          <button
            className={`tab-btn ${activeTab === 'export' ? 'active' : ''}`}
            onClick={() => setActiveTab('export')}
          >
            💾 Export Data
          </button>
        </div>

        {/* Content */}
        <div className="modal-content">
          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="history-section">
              {history ? (
                <>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-icon">🧪</div>
                      <div className="stat-content">
                        <div className="stat-label">Total Experiments</div>
                        <div className="stat-value">{history.totalExperiments}</div>
                      </div>
                    </div>

                    <div className="stat-card success">
                      <div className="stat-icon">✅</div>
                      <div className="stat-content">
                        <div className="stat-label">Successful</div>
                        <div className="stat-value">{history.successfulReactions}</div>
                      </div>
                    </div>

                    <div className="stat-card warning">
                      <div className="stat-icon">❌</div>
                      <div className="stat-content">
                        <div className="stat-label">Failed</div>
                        <div className="stat-value">{history.failedReactions}</div>
                      </div>
                    </div>

                    <div className="stat-card info">
                      <div className="stat-icon">⏱️</div>
                      <div className="stat-content">
                        <div className="stat-label">Total Time</div>
                        <div className="stat-value">{history.totalTimeSpent} min</div>
                      </div>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon">📊</div>
                      <div className="stat-content">
                        <div className="stat-label">Average Yield</div>
                        <div className="stat-value">{history.averageYield}%</div>
                      </div>
                    </div>

                    <div className="stat-card">
                      <div className="stat-icon">📉</div>
                      <div className="stat-content">
                        <div className="stat-label">Success Rate</div>
                        <div className="stat-value">
                          {history.totalExperiments > 0
                            ? Math.round((history.successfulReactions / history.totalExperiments) * 100)
                            : 0}
                          %
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="history-summary">
                    <h3>📝 Summary</h3>
                    <p>
                      You have completed <strong>{history.totalExperiments}</strong> experiments with a{' '}
                      <strong>
                        {history.totalExperiments > 0
                          ? Math.round((history.successfulReactions / history.totalExperiments) * 100)
                          : 0}
                        %
                      </strong>{' '}
                      success rate. Average yield is <strong>{history.averageYield}%</strong>.
                    </p>
                    <p>
                      Total time spent in the laboratory: <strong>{history.totalTimeSpent} minutes</strong> (
                      {Math.round(history.totalTimeSpent / 60)} hours).
                    </p>
                  </div>
                </>
              ) : (
                <div className="loading">Loading history...</div>
              )}
            </div>
          )}

          {/* Export Tab */}
          {activeTab === 'export' && (
            <div className="export-section">
              {/* Export Options */}
              <div className="export-options">
                <h3>Choose Export Format</h3>
                <div className="format-selector">
                  <label className={`format-option ${exportFormat === 'json' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      value="json"
                      checked={exportFormat === 'json'}
                      onChange={e => setExportFormat(e.target.value as ExportFormat)}
                    />
                    <span className="format-name">📄 JSON</span>
                    <span className="format-desc">Structured data for backup and re-import</span>
                  </label>

                  <label className={`format-option ${exportFormat === 'csv' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      value="csv"
                      checked={exportFormat === 'csv'}
                      onChange={e => setExportFormat(e.target.value as ExportFormat)}
                    />
                    <span className="format-name">📊 CSV</span>
                    <span className="format-desc">Spreadsheet format for analysis in Excel/Sheets</span>
                  </label>

                  <label className={`format-option ${exportFormat === 'pdf' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      value="pdf"
                      checked={exportFormat === 'pdf'}
                      onChange={e => setExportFormat(e.target.value as ExportFormat)}
                    />
                    <span className="format-name">📋 HTML Report</span>
                    <span className="format-desc">Formatted report for printing or sharing</span>
                  </label>
                </div>
              </div>

              {/* Export Buttons */}
              <div className="export-buttons">
                <button
                  className="btn btn-primary btn-lg"
                  onClick={handleExport}
                  disabled={isExporting}
                >
                  {isExporting ? '⏳ Exporting...' : '💾 Export All Experiments'}
                </button>

                {currentExperiment && (
                  <button
                    className="btn btn-secondary btn-lg"
                    onClick={handleExportCurrentExperiment}
                    disabled={isExporting}
                  >
                    {isExporting ? '⏳ Exporting...' : '📄 Export Current Experiment'}
                  </button>
                )}
              </div>

              {/* Message */}
              {exportMessage && (
                <div className={`export-message ${exportMessage.includes('✅') ? 'success' : 'error'}`}>
                  {exportMessage}
                </div>
              )}

              {/* Danger Zone */}
              <div className="danger-zone">
                <h3>⚠️ Danger Zone</h3>
                <p>Permanently delete all saved experiments. This action cannot be undone.</p>
                <button
                  className="btn btn-danger"
                  onClick={handleClearAll}
                >
                  🗑️ Delete All Experiments
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
