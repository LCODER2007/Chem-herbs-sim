import React, { useState, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { AIMessage } from '../services/aiService';
import type { RootState } from '../store';
import { aiService } from '../services/aiService';
import './AIAssistant.css';

/**
 * AIAssistant Component
 * Chat interface for interacting with Dr. Chemo, the chemistry education AI
 */
const AIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Get current experiment context from Redux
  const currentExperiment = useSelector(
    (state: RootState) => state.lab.currentExperiment
  );

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize with welcome message
  useEffect(() => {
    const welcomeMsg: AIMessage = {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! 👋 I'm Dr. Chemo, your chemistry education assistant. I can help you:

• Understand chemical reactions & thermodynamics
• Learn about laboratory safety
• Explore Nigerian medicinal herbs & phytochemistry
• Get experimental suggestions
• Explain concepts in chemistry

What would you like to learn about today?`,
      timestamp: new Date(),
    };
    setMessages([welcomeMsg]);
  }, []);

  /**
   * Handle sending a message
   */
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    // Add user message
    const userMsg: AIMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Send to AI service with context
      const aiResponse = await aiService.chat(inputValue, {
        experimentData: currentExperiment,
      });

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg: AIMessage = {
        id: `error_${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  /**
   * Handle quick action buttons
   */
  const handleQuickAction = async (action: string) => {
    let prompt = '';

    switch (action) {
      case 'explain':
        prompt = 'Can you explain what just happened in this reaction?';
        break;
      case 'safety':
        prompt = 'What safety precautions should I take?';
        break;
      case 'concept':
        prompt = 'Explain chemical equilibrium in simple terms';
        break;
      case 'herb':
        prompt = 'Tell me about Neem and its medicinal properties';
        break;
      default:
        return;
    }

    setInputValue(prompt);
    setMessages(prev => [
      ...prev,
      {
        id: `quick_${Date.now()}`,
        role: 'user',
        content: prompt,
        timestamp: new Date(),
      },
    ]);
    setIsLoading(true);

    try {
      const response = await aiService.chat(prompt, {
        experimentData: currentExperiment,
      });
      setMessages(prev => [...prev, response]);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Clear conversation
   */
  const handleClearChat = () => {
    aiService.clearHistory();
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Chat cleared! Ready to start a new conversation about chemistry, safety, or herbs.`,
        timestamp: new Date(),
      },
    ]);
  };

  return (
    <div className="ai-assistant">
      {/* Toggle Button */}
      <button
        className="ai-toggle"
        onClick={() => setIsOpen(!isOpen)}
        title={isOpen ? 'Close Dr. Chemo' : 'Open Dr. Chemo'}
      >
        {isOpen ? '✕' : '🤖'}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="ai-panel">
          {/* Header */}
          <div className="ai-header">
            <div className="ai-title">
              <span className="ai-icon">🧪</span>
              <div>
                <h3>Dr. Chemo</h3>
                <p>Chemistry Education AI</p>
              </div>
            </div>
            <button
              className="ai-clear-btn"
              onClick={handleClearChat}
              title="Clear conversation"
            >
              🔄
            </button>
          </div>

          {/* Messages */}
          <div className="ai-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`ai-message ${msg.role}`}>
                <div className="ai-message-avatar">
                  {msg.role === 'user' ? '👤' : '🧬'}
                </div>
                <div className="ai-message-content">
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="ai-message assistant">
                <div className="ai-message-avatar">🧬</div>
                <div className="ai-message-content">
                  <span className="typing-indicator">
                    <span></span><span></span><span></span>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions (show when no message history or at start) */}
          {messages.length <= 1 && !isLoading && (
            <div className="ai-quick-actions">
              <button
                onClick={() => handleQuickAction('explain')}
                className="quick-action-btn"
                title="Get explanation of last reaction"
              >
                📊 Explain Reaction
              </button>
              <button
                onClick={() => handleQuickAction('safety')}
                className="quick-action-btn"
                title="Learn safety tips"
              >
                ⚠️ Safety Tips
              </button>
              <button
                onClick={() => handleQuickAction('concept')}
                className="quick-action-btn"
                title="Learn chemistry concepts"
              >
                🎓 Learn Concept
              </button>
              <button
                onClick={() => handleQuickAction('herb')}
                className="quick-action-btn"
                title="Explore herbs"
              >
                🌿 Explore Herb
              </button>
            </div>
          )}

          {/* Input */}
          <div className="ai-input-area">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyPress={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask Dr. Chemo anything about chemistry..."
              disabled={isLoading}
              className="ai-input"
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              className="ai-send-btn"
            >
              {isLoading ? '⏳' : '→'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
