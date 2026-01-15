import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store';
import { setCurrentExperiment } from '../store/slices/labSlice';
import AIAssistant from './AIAssistant';
import ExportModal from './ExportModal';
import { COMMON_CHEMICALS } from '../data/chemicals';
import { LAB_EQUIPMENT } from '../data/equipment';
import ReactionService from '../services/reactionService';
import './Laboratory.css';

interface DroppedItem {
  id: string;
  type: 'chemical' | 'equipment';
  name: string;
  x: number;
  y: number;
}

export default function Laboratory() {
  const dispatch = useDispatch();
  const currentExperiment = useSelector((state: RootState) => state.lab.currentExperiment);
  const reactionService = new ReactionService();
  
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'chemical' | 'equipment'>('chemical');
  const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([]);
  const [draggedItem, setDraggedItem] = useState<{ type: 'chemical' | 'equipment'; name: string } | null>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const [reactionResult, setReactionResult] = useState<any>(null);

  const handleDragStart = (item: any, type: 'chemical' | 'equipment') => {
    setDraggedItem({ type, name: item.name });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('drag-over');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');

    if (!draggedItem || !fieldRef.current) return;

    const rect = fieldRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newItem: DroppedItem = {
      id: `${draggedItem.type}-${draggedItem.name}-${Date.now()}`,
      type: draggedItem.type,
      name: draggedItem.name,
      x: Math.max(0, Math.min(x, rect.width - 60)),
      y: Math.max(0, Math.min(y, rect.height - 60)),
    };

    const updatedItems = [...droppedItems, newItem];
    setDroppedItems(updatedItems);

    // Check for reactions if two chemicals are present
    const chems = updatedItems.filter(i => i.type === 'chemical');
    if (chems.length >= 2) {
      const result = reactionService.predictReaction(chems[0].name, chems[1].name, 298);
      setReactionResult(result);
      dispatch(setCurrentExperiment({ id: `exp-${Date.now()}`, name: 'Experiment', status: 'in-progress', timestamp: new Date(), results: [], materials: [] }));
    }

    setDraggedItem(null);
  };

  const handleRemoveItem = (id: string) => {
    const updated = droppedItems.filter(item => item.id !== id);
    setDroppedItems(updated);
    if (updated.filter(i => i.type === 'chemical').length < 2) {
      setReactionResult(null);
    }
  };

  const handleClear = () => {
    setDroppedItems([]);
    setReactionResult(null);
  };

  const itemsList = selectedCategory === 'chemical' ? COMMON_CHEMICALS.slice(0, 10) : LAB_EQUIPMENT.slice(0, 10);

  return (
    <div className="laboratory-2d">
      <header className="lab-header">
        <h1>🧪 Chemistry Lab</h1>
        <p>Drag & drop chemicals and equipment to experiment</p>
      </header>

      <div className="lab-layout">
        {/* Left Sidebar */}
        <aside className="item-palette">
          <div className="category-selector">
            <button
              className={`cat-btn ${selectedCategory === 'chemical' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('chemical')}
            >
              🧬 Chemicals
            </button>
            <button
              className={`cat-btn ${selectedCategory === 'equipment' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('equipment')}
            >
              ⚙️ Equipment
            </button>
          </div>

          <div className="items-list">
            {itemsList.map((item: any, idx: number) => (
              <div
                key={idx}
                className="draggable-item"
                draggable
                onDragStart={() => handleDragStart(item, selectedCategory)}
              >
                <span className="item-icon">{selectedCategory === 'chemical' ? '🧪' : '🔬'}</span>
                <span className="item-name">{item.name}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Play Field */}
        <main className="play-field" ref={fieldRef} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
          <div className="field-header">
            <h3>Experiment Workspace</h3>
            <button className="clear-btn" onClick={handleClear}>🗑️ Clear</button>
          </div>

          {droppedItems.length === 0 ? (
            <div className="empty-field">
              <p>Drag items here to start experimenting</p>
            </div>
          ) : (
            <div className="items-on-field">
              {droppedItems.map(item => (
                <div
                  key={item.id}
                  className={`dropped-item ${item.type}`}
                  style={{ left: `${item.x}px`, top: `${item.y}px` }}
                >
                  <span className="item-icon">{item.type === 'chemical' ? '🧪' : '🔬'}</span>
                  <span className="item-label">{item.name}</span>
                  <button
                    className="remove-btn"
                    onClick={() => handleRemoveItem(item.id)}
                    title="Remove item"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {reactionResult && (
            <div className="reaction-display">
              <h4>⚡ Reaction Detected!</h4>
              <div className="reaction-info">
                <p><strong>Type:</strong> {reactionResult.type}</p>
                <p><strong>ΔH:</strong> {reactionResult.enthalpy.toFixed(2)} kJ/mol</p>
                <p><strong>Status:</strong> {reactionResult.enthalpy < 0 ? 'Exothermic 🔥' : 'Endothermic ❄️'}</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Bottom Control Panel */}
      <div className="control-panel">
        <div className="status-info">
          <span>Items: <strong>{droppedItems.length}</strong></span>
          <span>Status: <strong>{currentExperiment?.status || 'ready'}</strong></span>
        </div>
        <div className="control-buttons">
          <button className="btn primary" onClick={() => handleClear()}>Reset</button>
          <button className="btn secondary" onClick={() => setShowExportModal(true)}>📈 Export</button>
        </div>
      </div>

      <ExportModal isOpen={showExportModal} onClose={() => setShowExportModal(false)} />
      <AIAssistant />
    </div>
  );
}
