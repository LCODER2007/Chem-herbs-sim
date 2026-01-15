import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSidebar, setSelectedTab } from '../store/slices/uiSlice';
import type { RootState } from '../store';
import './Header.css';

export const Header: React.FC = () => {
  const dispatch = useDispatch();
  const selectedTab = useSelector((state: RootState) => state.ui.selectedTab);

  const tabs = [
    { id: 'laboratory', label: 'Laboratory', icon: '🧪' },
    { id: 'database', label: 'Materials', icon: '📚' },
    { id: 'herbs', label: 'Nigerian Herbs', icon: '🌿' },
    { id: 'analysis', label: 'Analysis', icon: '🔬' },
    { id: 'history', label: 'History', icon: '📊' },
  ];

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-brand">
          <h1 className="brand-title">
            <span className="brand-icon">⚗️</span>
            ChemLab Simulator
          </h1>
          <p className="brand-subtitle">Advanced Chemistry & Nigerian Herbs</p>
        </div>

        <nav className="header-nav">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`nav-tab ${selectedTab === tab.id ? 'active' : ''}`}
              onClick={() => dispatch(setSelectedTab(tab.id))}
            >
              <span className="nav-icon">{tab.icon}</span>
              <span className="nav-label">{tab.label}</span>
            </button>
          ))}
        </nav>

        <button
          className="sidebar-toggle"
          onClick={() => dispatch(toggleSidebar())}
          title="Toggle sidebar"
        >
          ☰
        </button>
      </div>
    </header>
  );
};
