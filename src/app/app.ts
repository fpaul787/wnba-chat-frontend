import { Component, signal, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, of } from 'rxjs';

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ApiRequest {
  message: string;
}

interface ApiResponse {
  response: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://127.0.0.1:8000/api/chat';
  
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
    if (!input || this.isTyping()) return;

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

    // Call Django API
    this.callChatApi(input);
  }

  private callChatApi(message: string) {
    const request: ApiRequest = { message };
    
    this.http.post<ApiResponse>(this.apiUrl, request)
      .pipe(
        catchError((error: HttpErrorResponse) => {
          console.error('API Error:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          console.error('Error details:', error.error);
          
          let errorMessage = 'Sorry, I\'m having trouble connecting right now. Please try again.';
          
          if (error.status === 0) {
            errorMessage = 'CORS error: The server is running but blocking cross-origin requests. Please configure CORS in your Django backend or use a proxy.';
          } else if (error.status >= 500) {
            errorMessage = 'The server encountered an error. Please try again later.';
          } else if (error.status === 404) {
            errorMessage = 'The chat service endpoint was not found. Check if /api/chat exists.';
          } else if (error.status >= 400 && error.status < 500) {
            errorMessage = `Client error (${error.status}): ${error.error?.message || error.message}`;
          }
          
          return of({ response: errorMessage });
        })
      )
      .subscribe({
        next: (response) => {
          const botMessage: Message = {
            id: this.messageIdCounter++,
            text: response.response || 'I received your message but couldn\'t generate a response.',
            isUser: false,
            timestamp: new Date()
          };
          
          this.messages.update(messages => [...messages, botMessage]);
          this.isTyping.set(false);
          
          // Scroll to bottom
          this.scrollToBottom();
        },
        error: (error) => {
          console.error('Subscription error:', error);
          const errorMessage: Message = {
            id: this.messageIdCounter++,
            text: 'An unexpected error occurred. Please try again.',
            isUser: false,
            timestamp: new Date()
          };
          
          this.messages.update(messages => [...messages, errorMessage]);
          this.isTyping.set(false);
        }
      });
  }

  private scrollToBottom() {
    setTimeout(() => {
      const chatContainer = document.querySelector('.chat-messages');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!this.isTyping()) {
        this.sendMessage();
      }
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
