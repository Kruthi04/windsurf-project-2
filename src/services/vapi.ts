import * as Speech from 'expo-speech';
import Vapi from '@vapi-ai/react-native';
import { EXPO_PUBLIC_VAPI_PUBLIC_KEY, EXPO_PUBLIC_VAPI_ASSISTANT_ID } from '@env';

export interface VapiConfig {
  apiKey: string;
  assistantId?: string;
}

export class VapiService {
  private config: VapiConfig;
  private isListening: boolean = false;
  private vapiClient: Vapi | null = null;
  private isCallActive: boolean = false;

  constructor(config: VapiConfig) {
    this.config = config;
    
    // Initialize Vapi client if API key is provided
    if (config.apiKey && config.apiKey !== '') {
      try {
        this.vapiClient = new Vapi(config.apiKey);
        this.setupVapiEventListeners();
      } catch (error) {
        console.warn('Failed to initialize Vapi client, falling back to Speech:', error);
        this.vapiClient = null;
      }
    }
  }

  private setupVapiEventListeners(): void {
    if (!this.vapiClient) return;

    this.vapiClient.on('call-start', () => {
      console.log('Vapi call started');
      this.isCallActive = true;
      this.isListening = true;
    });

    this.vapiClient.on('call-end', () => {
      console.log('Vapi call ended');
      this.isCallActive = false;
      this.isListening = false;
    });

    this.vapiClient.on('speech-start', () => {
      console.log('User started speaking');
    });

    this.vapiClient.on('speech-end', () => {
      console.log('User stopped speaking');
    });

    this.vapiClient.on('error', (error) => {
      console.error('Vapi error:', error);
      this.isCallActive = false;
      this.isListening = false;
    });

    this.vapiClient.on('message', (message) => {
      console.log('Vapi message:', message);
    });
  }

  // Text-to-Speech using Expo Speech (fallback)
  async speak(text: string): Promise<void> {
    return new Promise((resolve) => {
      Speech.speak(text, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
        onDone: () => resolve(),
        onError: (error) => {
          console.error('Speech error:', error);
          resolve();
        },
      });
    });
  }

  async stop(): Promise<void> {
    await Speech.stop();
  }

  // Voice reminder for medication
  async speakMedicationReminder(medicationName: string, dosage: string): Promise<void> {
    const message = `It's time to take your ${medicationName}, ${dosage}. Please confirm when you've taken it.`;
    await this.speak(message);
  }

  // Confirmation message
  async speakConfirmation(medicationName: string): Promise<void> {
    const message = `Great! I've logged that you took ${medicationName}. Stay healthy!`;
    await this.speak(message);
  }

  // Error message
  async speakError(message: string): Promise<void> {
    await this.speak(message);
  }

  // Start a Vapi voice call with custom assistant
  async startVapiCall(systemMessage: string): Promise<void> {
    if (!this.vapiClient) {
      console.warn('Vapi client not initialized, using fallback speech');
      await this.speak(systemMessage);
      return;
    }

    try {
      // Use assistant ID if provided, otherwise create inline assistant
      if (this.config.assistantId) {
        await this.vapiClient.start(this.config.assistantId);
      } else {
        // Create inline assistant configuration
        await this.vapiClient.start({
          model: {
            provider: 'openai',
            model: 'gpt-4',
            messages: [
              {
                role: 'system',
                content: 'You are a friendly medication assistant for seniors. Keep responses brief, clear, and encouraging. Help them manage their medications.',
              },
            ],
          },
          voice: {
            provider: '11labs',
            voiceId: 'pNInz6obpgDQGcFmaJgB', // Rachel voice - clear and friendly
          },
          firstMessage: systemMessage,
        } as any);
      }
      
      this.isListening = true;
    } catch (error) {
      console.error('Failed to start Vapi call:', error);
      // Fallback to text-to-speech
      await this.speak(systemMessage);
      throw error;
    }
  }

  // Stop the current Vapi call
  async stopVapiCall(): Promise<void> {
    if (this.vapiClient && this.isCallActive) {
      try {
        this.vapiClient.stop();
        this.isListening = false;
        this.isCallActive = false;
      } catch (error) {
        console.error('Failed to stop Vapi call:', error);
      }
    }
  }

  // Send a message during an active call
  async sendMessage(message: string): Promise<void> {
    if (this.vapiClient && this.isCallActive) {
      try {
        this.vapiClient.send({
          type: 'add-message',
          message: {
            role: 'system',
            content: message,
          },
        });
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    }
  }

  isCurrentlyListening(): boolean {
    return this.isListening;
  }

  isCallInProgress(): boolean {
    return this.isCallActive;
  }
}

// Singleton instance
let vapiInstance: VapiService | null = null;

export const getVapiService = (config?: VapiConfig): VapiService => {
  if (!vapiInstance) {
    // Use provided config or fall back to environment variables
    const finalConfig = config || {
      apiKey: EXPO_PUBLIC_VAPI_PUBLIC_KEY || '',
      assistantId: EXPO_PUBLIC_VAPI_ASSISTANT_ID,
    };
    vapiInstance = new VapiService(finalConfig);
  }
  return vapiInstance;
};
