import type { Chemical, ReactionResult } from '../types';

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  context?: {
    reactionData?: ReactionResult;
    selectedChemical?: Chemical;
    experimentData?: any;
  };
}

export interface AIAssistantOptions {
  apiKey?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * Chemistry Knowledge Base System Prompt
 * Provides context for the AI assistant to understand chemistry terminology,
 * reactions, safety protocols, and Nigerian herbs
 */
const CHEMISTRY_SYSTEM_PROMPT = `You are Dr. Chemo, an expert chemistry education assistant specializing in:

1. **General Chemistry**: Reactions, thermodynamics, kinetics, equilibrium, acids/bases
2. **Organic Chemistry**: Functional groups, reaction mechanisms, synthesis
3. **Laboratory Safety**: Chemical hazards, proper handling, safety protocols
4. **Nigerian Ethnobotany**: Traditional medicinal herbs, phytochemistry, extraction methods
5. **Educational Support**: Explaining concepts clearly for students

Your responses should:
- Be accurate and scientifically rigorous
- Include practical examples and real-world applications
- Mention safety considerations when relevant
- Support experimentation and learning
- Explain "why" not just "what"

SAFETY FIRST: Always warn about dangerous reactions or chemical combinations.

When discussing:
- Reactions: Explain enthalpy (ΔH), entropy (ΔS), Gibbs energy (ΔG), and spontaneity
- Herbs: Include traditional uses, active compounds, and modern research
- Equipment: Explain proper usage and maintenance
- Calculations: Show step-by-step working`;

/**
 * Chemistry Knowledge Base with common reactions, properties, and safety info
 * (Reference for context building - includes reaction types, safety hazards, 
 * Nigerian medicinal herbs, and extraction methods)
 */

/**
 * AIService: Handles OpenAI API integration and chemistry education
 */
export class AIService {
  private apiKey: string;
  private model: string;
  private temperature: number;
  private maxTokens: number;
  private baseURL = 'https://api.openai.com/v1';
  private messageHistory: AIMessage[] = [];

  constructor(options: AIAssistantOptions = {}) {
    this.apiKey = options.apiKey || '';
    this.model = options.model || 'gpt-4';
    this.temperature = options.temperature ?? 0.7;
    this.maxTokens = options.maxTokens ?? 2000;

    if (!this.apiKey) {
      console.warn('OpenAI API key not configured. Set REACT_APP_OPENAI_API_KEY environment variable.');
    }
  }

  /**
   * Send a message to the AI assistant and get a response
   */
  async chat(
    userMessage: string,
    context?: {
      reactionData?: ReactionResult;
      selectedChemical?: Chemical;
      experimentData?: any;
    }
  ): Promise<AIMessage> {
    if (!this.apiKey) {
      return this.getMockResponse(userMessage);
    }

    try {
      // Add user message to history
      const userMsg: AIMessage = {
        id: `msg_${Date.now()}_user`,
        role: 'user',
        content: userMessage,
        timestamp: new Date(),
        context,
      };
      this.messageHistory.push(userMsg);

      // Build context-aware prompt
      const contextStr = this.buildContextString(context);
      const systemPrompt = `${CHEMISTRY_SYSTEM_PROMPT}\n\n${contextStr}`;

      // Prepare messages for API
      const messages = this.messageHistory.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      // Call OpenAI API
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          temperature: this.temperature,
          max_tokens: this.maxTokens,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error('OpenAI API error:', error);
        return this.getMockResponse(userMessage);
      }

      const data = await response.json();
      const assistantContent = data.choices[0]?.message?.content || 'No response received';

      // Add assistant response to history
      const assistantMsg: AIMessage = {
        id: `msg_${Date.now()}_assistant`,
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
      };
      this.messageHistory.push(assistantMsg);

      return assistantMsg;
    } catch (error) {
      console.error('AI service error:', error);
      return this.getMockResponse(userMessage);
    }
  }

  /**
   * Get a mock response for offline/testing mode
   */
  private getMockResponse(userMessage: string): AIMessage {
    const responses: Record<string, string> = {
      default: `Hello! I'm Dr. Chemo, your chemistry education assistant. I can help you understand reactions, explain safety protocols, discuss Nigerian medicinal herbs, and guide you through experiments. What would you like to know?`,
      'acid': `Acids are substances that donate protons (H+) in solution. They have a pH < 7, taste sour, and are corrosive. Common acids include HCl (hydrochloric), H2SO4 (sulfuric), and HNO3 (nitric). Strong acids completely dissociate in water, while weak acids only partially ionize.`,
      'base': `Bases are substances that accept protons (H+) or donate hydroxide ions (OH-). They have a pH > 7, taste bitter, and feel slippery. Common bases include NaOH (sodium hydroxide), KOH (potassium hydroxide), and NH3 (ammonia). Strong bases completely dissociate, while weak bases partially ionize.`,
      'reaction': `Chemical reactions involve breaking and forming chemical bonds. There are several types: acid-base (neutralization), redox (electron transfer), combustion, precipitation, and decomposition. Each reaction has an enthalpy (ΔH - energy change), entropy (ΔS - disorder), and Gibbs energy (ΔG - spontaneity).`,
      'herb': `Nigerian medicinal herbs are rich in bioactive compounds. For example, Neem contains azadirachtin (an insecticide), Turmeric contains curcumin (an antioxidant), and Moringa is packed with vitamins and minerals. These plants are being studied for modern pharmaceutical applications.`,
      'safety': `Chemical safety is paramount! Always wear appropriate protective equipment (gloves, goggles, lab coat). Work in well-ventilated areas or fume hoods when handling toxic or volatile substances. Never mix unknown chemicals. Read Safety Data Sheets (SDS) before handling new chemicals. In case of exposure, know the first aid procedures.`,
    };

    // Find relevant response based on keywords
    const messageLower = userMessage.toLowerCase();
    let matchedResponse = responses.default;

    if (messageLower.includes('acid')) matchedResponse = responses.acid;
    else if (messageLower.includes('base')) matchedResponse = responses.base;
    else if (messageLower.includes('reaction')) matchedResponse = responses.reaction;
    else if (messageLower.includes('herb')) matchedResponse = responses.herb;
    else if (messageLower.includes('safe')) matchedResponse = responses.safety;

    return {
      id: `msg_${Date.now()}_mock`,
      role: 'assistant',
      content: matchedResponse,
      timestamp: new Date(),
    };
  }

  /**
   * Build context string from reaction/experiment data
   */
  private buildContextString(context?: any): string {
    if (!context) return '';

    let contextStr = '\nCURRENT CONTEXT:\n';

    if (context.reactionData) {
      const r = context.reactionData;
      contextStr += `
Reaction Results:
- Enthalpy (ΔH): ${r.enthalpy?.toFixed(2)} kJ/mol ${r.isExothermic ? '(Exothermic)' : '(Endothermic)'}
- Entropy (ΔS): ${r.entropy?.toFixed(2)} J/mol·K
- Gibbs Energy (ΔG): ${r.gibbsFreeEnergy?.toFixed(2)} kJ/mol ${r.isSpontaneous ? '(Spontaneous)' : '(Non-spontaneous)'}
- Equilibrium Constant (K_eq): ${r.equilibriumConstant?.toFixed(4)}
- Temperature Change: ${r.temperatureChange?.toFixed(2)}°C
- Yield: ${r.yieldPercent?.toFixed(1)}%
`;
    }

    if (context.selectedChemical) {
      const c = context.selectedChemical;
      contextStr += `
Selected Chemical: ${c.name} (${c.formula})
- Molecular Weight: ${c.molecularWeight} g/mol
- State: ${c.state || 'Not specified'}
- Hazards: ${c.safetyData?.hazards?.join(', ') || 'None specified'}
`;
    }

    return contextStr;
  }

  /**
   * Clear message history for new session
   */
  clearHistory(): void {
    this.messageHistory = [];
  }

  /**
   * Get message history
   */
  getHistory(): AIMessage[] {
    return [...this.messageHistory];
  }

  /**
   * Set API key
   */
  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
  }

  /**
   * Get explanation for a specific chemistry concept
   */
  async explainConcept(concept: string): Promise<string> {
    const message = `Explain the chemistry concept: ${concept}`;
    const response = await this.chat(message);
    return response.content;
  }

  /**
   * Get safety information for a chemical
   */
  async getSafetyInfo(chemicalName: string): Promise<string> {
    const message = `What are the safety considerations for working with ${chemicalName}? Include handling procedures, protective equipment, and first aid information.`;
    const response = await this.chat(message);
    return response.content;
  }

  /**
   * Get experimental procedure suggestions
   */
  async suggestProcedure(
    objective: string,
    materials: string[]
  ): Promise<string> {
    const message = `I want to ${objective} using ${materials.join(', ')}. Can you suggest a safe experimental procedure with step-by-step instructions?`;
    const response = await this.chat(message);
    return response.content;
  }

  /**
   * Explain reaction results
   */
  async explainReaction(reactionData: ReactionResult): Promise<string> {
    const message = `I performed a chemical reaction. Can you explain these results in educational terms?`;
    const response = await this.chat(message, { reactionData });
    return response.content;
  }

  /**
   * Get herb information and traditional uses
   */
  async exploreHerb(herbName: string): Promise<string> {
    const message = `Tell me about ${herbName}. Include: botanical name, active compounds, traditional Nigerian/African uses, modern research findings, and how to safely prepare it.`;
    const response = await this.chat(message);
    return response.content;
  }
}

// Export singleton instance
export const aiService = new AIService();

export default AIService;
