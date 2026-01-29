import { Component, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('WNBA Chat Assistant');
  protected readonly messages = signal<Message[]>([
    {
      id: 1,
      text: 'Hello! I\'m your WNBA assistant. Ask me anything about teams, players, stats, or upcoming games!',
      isUser: false,
      timestamp: new Date()
    }
  ]);
  protected readonly userInput = signal('');
  protected readonly isTyping = signal(false);
  private messageIdCounter = 2;

  protected readonly hasMessages = computed(() => this.messages().length > 0);

  sendMessage() {
    const input = this.userInput().trim();
    if (!input) return;

    // Add user message
    const userMessage: Message = {
      id: this.messageIdCounter++,
      text: input,
      isUser: true,
      timestamp: new Date()
    };

    this.messages.update(messages => [...messages, userMessage]);
    this.userInput.set('');
    this.isTyping.set(true);

    // Simulate bot response (replace with actual API call)
    setTimeout(() => {
      const botResponse: Message = {
        id: this.messageIdCounter++,
        text: this.generateBotResponse(input),
        isUser: false,
        timestamp: new Date()
      };
      
      this.messages.update(messages => [...messages, botResponse]);
      this.isTyping.set(false);
      
      // Scroll to bottom
      setTimeout(() => {
        const chatContainer = document.querySelector('.chat-messages');
        if (chatContainer) {
          chatContainer.scrollTop = chatContainer.scrollHeight;
        }
      }, 100);
    }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
  }

  private generateBotResponse(userMessage: string): string {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'Hi there! What would you like to know about the WNBA today?';
    } else if (lowerMessage.includes('team') || lowerMessage.includes('teams')) {
      return 'The WNBA has 12 amazing teams! Which team are you interested in learning about? I can tell you about their roster, recent performance, or upcoming games.';
    } else if (lowerMessage.includes('player') || lowerMessage.includes('stats')) {
      return 'There are so many talented players in the WNBA! Are you looking for information about a specific player\'s stats, or would you like me to highlight some standout performers this season?';
    } else if (lowerMessage.includes('game') || lowerMessage.includes('schedule')) {
      return 'I can help you find information about upcoming games, recent results, or team schedules. What specific game information are you looking for?';
    } else if (lowerMessage.includes('championship') || lowerMessage.includes('finals')) {
      return 'The WNBA Finals are always exciting! Are you interested in this year\'s championship race or historical finals information?';
    } else {
      return 'That\'s a great question! I\'m here to help with WNBA information. You can ask me about teams, players, games, stats, or anything else related to the WNBA.';
    }
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  clearChat() {
    this.messages.set([
      {
        id: 1,
        text: 'Hello! I\'m your WNBA assistant. Ask me anything about teams, players, stats, or upcoming games!',
        isUser: false,
        timestamp: new Date()
      }
    ]);
    this.messageIdCounter = 2;
  }
}
