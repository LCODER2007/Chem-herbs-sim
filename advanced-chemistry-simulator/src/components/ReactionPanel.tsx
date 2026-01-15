import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setCurrentExperiment } from '../store/slices/labSlice';
import ReactionService, { type ReactionResult } from '../services/reactionService';
import SafetyMonitor from './SafetyMonitor';
import type { Chemical } from '../types';
import './ReactionPanel.css';

export const ReactionPanel: React.FC = () => {
  const dispatch = useDispatch();
  const [selectedReactants, setSelectedReactants] = useState<{
    reactant1?: Chemical;
    reactant2?: Chemical;
  }>({});
  const [reactionResult, setReactionResult] = useState<ReactionResult | null>(null);
  const [isReacting, setIsReacting] = useState(false);
  const [temperature, setTemperature] = useState(298.15); // 25°C

  const chemicals = useSelector(
    (state: RootState) => (state.database.chemicals as Record<string, Chemical>) || {}
  );
  const chemicalsList = Object.values(chemicals).slice(0, 12);
  const reactionService = ReactionService.getInstance();

  const handleReactantSelect = (
    reactantIndex: 'reactant1' | 'reactant2',
    chemical: Chemical
  ) => {
    setSelectedReactants(prev => ({
      ...prev,
      [reactantIndex]: chemical,
    }));
  };

  const handleStartReaction = () => {
    if (!selectedReactants.reactant1 || !selectedReactants.reactant2) return;

    setIsReacting(true);

    // Simulate reaction process
    setTimeout(() => {
      const result = reactionService.calculateReaction(
        selectedReactants.reactant1!,
        selectedReactants.reactant2!,
        temperature
      );

      setReactionResult(result);
      setIsReacting(false);

      // Update experiment in store (cast to any to handle ReactionResult)
      if (result.success) {
        const experimentData: any = {
          id: `exp_${Date.now()}`,
          name: `${selectedReactants.reactant1!.name} + ${selectedReactants.reactant2!.name}`,
          description: `Reaction at ${temperature.toFixed(2)}K`,
          startTime: new Date(Date.now()),
          reactants: result.reactants,
          products: result.products,
          workstationId: 'synthesis-1',
          status: 'completed',
          results: [],
        };
        dispatch(setCurrentExperiment(experimentData));
      }
    }, 2000);
  };

  const getCompatiblity = () => {
    if (!selectedReactants.reactant1 || !selectedReactants.reactant2) return null;
    return reactionService.checkCompatibility(
      selectedReactants.reactant1,
      selectedReactants.reactant2
    );
  };

  const compatibility = getCompatiblity();

  return (
    <div className="reaction-panel">
      <h2>⚗️ Reaction Laboratory</h2>

      <div className="reaction-setup">
        {/* Reactant 1 Selection */}
        <div className="reactant-selector">
          <h3>Reactant 1</h3>
          <div className="chemical-grid">
            {chemicalsList.map(chemical => (
              <button
                key={chemical.id}
                className={`chemical-option ${
                  selectedReactants.reactant1?.id === chemical.id ? 'selected' : ''
                }`}
                onClick={() => handleReactantSelect('reactant1', chemical)}
              >
                <span className="chemical-name">{chemical.name}</span>
                <span className="chemical-formula">{chemical.formula}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Plus sign */}
        <div className="reaction-operator">
          <span>+</span>
        </div>

        {/* Reactant 2 Selection */}
        <div className="reactant-selector">
          <h3>Reactant 2</h3>
          <div className="chemical-grid">
            {chemicalsList.map(chemical => (
              <button
                key={chemical.id}
                className={`chemical-option ${
                  selectedReactants.reactant2?.id === chemical.id ? 'selected' : ''
                }`}
                onClick={() => handleReactantSelect('reactant2', chemical)}
              >
                <span className="chemical-name">{chemical.name}</span>
                <span className="chemical-formula">{chemical.formula}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compatibility Warning */}
      {compatibility && (
        <div className={`compatibility-warning ${compatibility.risk}`}>
          <span className="risk-icon">
            {compatibility.risk === 'safe' && '✅'}
            {compatibility.risk === 'warning' && '⚠️'}
            {compatibility.risk === 'danger' && '🚫'}
          </span>
          <span>{compatibility.message}</span>
        </div>
      )}

      {/* Safety Monitor */}
      {selectedReactants.reactant1 && selectedReactants.reactant2 && (
        <SafetyMonitor
          reactant1={selectedReactants.reactant1}
          reactant2={selectedReactants.reactant2}
        />
      )}

      {/* Temperature Control */}
      <div className="temperature-control">
        <label>Temperature (K)</label>
        <input
          type="range"
          min="273.15"
          max="373.15"
          step="5"
          value={temperature}
          onChange={e => setTemperature(Number(e.target.value))}
        />
        <span className="temperature-value">{temperature.toFixed(2)} K ({(temperature - 273.15).toFixed(1)}°C)</span>
      </div>

      {/* Start Reaction Button */}
      <button
        className={`btn btn-primary btn-lg start-reaction-btn ${isReacting ? 'reacting' : ''}`}
        onClick={handleStartReaction}
        disabled={isReacting || !selectedReactants.reactant1 || !selectedReactants.reactant2}
      >
        {isReacting ? '🔄 Reaction in Progress...' : '⚡ Start Reaction'}
      </button>

      {/* Reaction Results */}
      {reactionResult && (
        <div className={`reaction-results ${reactionResult.success ? 'success' : 'no-reaction'}`}>
          <div className="results-header">
            <h3>{reactionResult.success ? '✅ Reaction Occurred!' : '❌ No Reaction'}</h3>
          </div>

          {reactionResult.success && (
            <>
              <div className="thermodynamics-panel">
                <h4>📊 Thermodynamic Properties</h4>
                <div className="property-grid">
                  <div className="property-card">
                    <span className="property-label">Enthalpy (ΔH)</span>
                    <span className={`property-value ${reactionResult.isExothermic ? 'exothermic' : 'endothermic'}`}>
                      {reactionResult.enthalpy.toFixed(2)} kJ/mol
                    </span>
                    <span className="property-type">
                      {reactionResult.isExothermic ? '🔥 Exothermic' : '❄️ Endothermic'}
                    </span>
                  </div>

                  <div className="property-card">
                    <span className="property-label">Entropy (ΔS)</span>
                    <span className="property-value">{reactionResult.entropy.toFixed(2)} J/mol·K</span>
                    <span className="property-type">Disorder</span>
                  </div>

                  <div className="property-card">
                    <span className="property-label">Gibbs Free Energy (ΔG)</span>
                    <span className={`property-value ${reactionResult.isSpontaneous ? 'spontaneous' : 'non-spontaneous'}`}>
                      {reactionResult.gibbsFreeEnergy.toFixed(2)} kJ/mol
                    </span>
                    <span className="property-type">
                      {reactionResult.isSpontaneous ? '✅ Spontaneous' : '⏹️ Non-spontaneous'}
                    </span>
                  </div>

                  <div className="property-card">
                    <span className="property-label">Equilibrium Constant (K_eq)</span>
                    <span className="property-value">{reactionResult.equilibriumConstant.toFixed(4)}</span>
                    <span className="property-type">Position</span>
                  </div>
                </div>
              </div>

              <div className="reaction-outcomes">
                <h4>📈 Reaction Outcomes</h4>
                <div className="outcome-grid">
                  <div className="outcome-item">
                    <span className="outcome-label">Yield</span>
                    <span className="outcome-value">{reactionResult.yieldPercent.toFixed(1)}%</span>
                  </div>
                  <div className="outcome-item">
                    <span className="outcome-label">Energy Released</span>
                    <span className="outcome-value">{reactionResult.energy.toFixed(2)} kJ/mol</span>
                  </div>
                  <div className="outcome-item">
                    <span className="outcome-label">Temperature Change</span>
                    <span className="outcome-value">±{reactionResult.temperatureChange.toFixed(1)}°C</span>
                  </div>
                </div>
              </div>

              {reactionResult.products.length > 0 && (
                <div className="products-panel">
                  <h4>🧪 Products Formed</h4>
                  <div className="products-list">
                    {reactionResult.products.map((product, idx) => (
                      <div key={idx} className="product-item">
                        <span className="product-name">{product.chemicalId}</span>
                        <span className="product-quantity">×{(product as any).quantity?.toFixed(1) || '1'}</span>
                        <span className={`product-state state-${product.state}`}>{product.state}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ReactionPanel;
