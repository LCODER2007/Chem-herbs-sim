import React, { useMemo } from 'react';
import type { Chemical } from '../types';
import { safetyService, type SafetyAssessment, type CompatibilityWarning } from '../services/safetyService';
import './SafetyMonitor.css';

interface SafetyMonitorProps {
  chemical?: Chemical;
  reactant1?: Chemical;
  reactant2?: Chemical;
  showDetailedView?: boolean;
}

/**
 * SafetyMonitor Component
 * Displays chemical hazards, compatibility warnings, and safety procedures
 */
const SafetyMonitor: React.FC<SafetyMonitorProps> = ({
  chemical,
  reactant1,
  reactant2,
  showDetailedView = false,
}) => {
  // Assess single chemical
  const chemicalAssessment = useMemo<SafetyAssessment | null>(() => {
    return chemical ? safetyService.assessChemical(chemical) : null;
  }, [chemical]);

  // Check compatibility
  const compatibilityWarning = useMemo<CompatibilityWarning | null>(() => {
    return reactant1 && reactant2 ? safetyService.checkCompatibility(reactant1, reactant2) : null;
  }, [reactant1, reactant2]);

  // Get alert styling
  const getAlertStyle = (risk: string) => {
    const alert = safetyService.getSafetyAlert(risk as any);
    return {
      backgroundColor: alert.color + '20',
      borderLeftColor: alert.color,
      icon: alert.icon,
      color: alert.color,
    };
  };

  if (!chemicalAssessment && !compatibilityWarning) {
    return null;
  }

  return (
    <div className="safety-monitor">
      {/* Compatibility Warning (Higher Priority) */}
      {compatibilityWarning && (
        <div className="safety-section compatibility-section">
          <div className="safety-header">
            <span className="safety-icon">🔬</span>
            <h3>Reaction Safety Assessment</h3>
          </div>

          <div
            className={`safety-alert alert-${compatibilityWarning.risk}`}
            style={getAlertStyle(compatibilityWarning.risk)}
          >
            <div className="alert-icon">
              {safetyService.getSafetyAlert(compatibilityWarning.risk).icon}
            </div>
            <div className="alert-content">
              <p className="alert-message">{compatibilityWarning.message}</p>
              {compatibilityWarning.hazards.length > 0 && (
                <div className="hazard-tags">
                  {compatibilityWarning.hazards.map((hazard, idx) => (
                    <span key={idx} className="hazard-tag">
                      {hazard}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Precautions */}
          {compatibilityWarning.precautions.length > 0 && (
            <div className="safety-section-item">
              <h4>⚡ Critical Precautions</h4>
              <ul className="precautions-list">
                {compatibilityWarning.precautions.map((precaution, idx) => (
                  <li key={idx}>{precaution}</li>
                ))}
              </ul>
            </div>
          )}

          {compatibilityWarning.risk === 'danger' && (
            <div className="danger-notice">
              <strong>⛔ WARNING:</strong> This reaction is DANGEROUS. Do not proceed without
              proper supervision, equipment, and safety protocols.
            </div>
          )}
        </div>
      )}

      {/* Single Chemical Assessment */}
      {chemicalAssessment && !compatibilityWarning && (
        <div className="safety-section chemical-section">
          <div className="safety-header">
            <span className="safety-icon">⚗️</span>
            <h3>Chemical Safety Profile</h3>
            <span className="chemical-name">{chemical?.name}</span>
          </div>

          {/* Risk Badge */}
          <div
            className={`risk-badge risk-${chemicalAssessment.risk}`}
            style={getAlertStyle(chemicalAssessment.risk)}
          >
            <span className="badge-icon">
              {safetyService.getSafetyAlert(chemicalAssessment.risk).icon}
            </span>
            <span className="badge-text">
              {safetyService.getSafetyAlert(chemicalAssessment.risk).message}
            </span>
            <span className="score">Score: {chemicalAssessment.score}/100</span>
          </div>

          {/* Hazards */}
          {chemicalAssessment.hazards.length > 0 && (
            <div className="safety-section-item">
              <h4>☠️ Hazards</h4>
              <div className="hazards-grid">
                {chemicalAssessment.hazards.map((hazard, idx) => (
                  <div key={idx} className="hazard-item">
                    {hazard}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Incompatibilities */}
          {chemicalAssessment.incompatibilities.length > 0 && (
            <div className="safety-section-item">
              <h4>❌ Incompatible Materials</h4>
              <ul className="incompatibilities-list">
                {chemicalAssessment.incompatibilities.slice(0, 5).map((incompat, idx) => (
                  <li key={idx}>{incompat}</li>
                ))}
                {chemicalAssessment.incompatibilities.length > 5 && (
                  <li className="more-items">
                    +{chemicalAssessment.incompatibilities.length - 5} more
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Required Equipment */}
          {chemicalAssessment.equipmentNeeded.length > 0 && (
            <div className="safety-section-item">
              <h4>🛡️ Required Equipment</h4>
              <ul className="equipment-list">
                {chemicalAssessment.equipmentNeeded.map((equipment, idx) => (
                  <li key={idx}>{equipment}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Precautions */}
          {chemicalAssessment.precautions.length > 0 && (
            <div className="safety-section-item">
              <h4>⚡ Safety Precautions</h4>
              <ul className="precautions-list">
                {chemicalAssessment.precautions.map((precaution, idx) => (
                  <li key={idx}>{precaution}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Emergency Procedure */}
          {showDetailedView && (
            <div className="safety-section-item emergency">
              <h4>🚑 Emergency Procedure</h4>
              <p>{chemicalAssessment.emergencyProcedure}</p>
            </div>
          )}
        </div>
      )}

      {/* Compact View Toggle */}
      {showDetailedView && (
        <div className="safety-footer">
          <p className="references">
            📚 References: Safety Data Sheet (SDS), NFPA 704, GHS Classification
          </p>
        </div>
      )}
    </div>
  );
};

export default SafetyMonitor;
