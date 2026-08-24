'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useEffect, useState } from 'react';
import { Send, Menu, Sun, Moon, CloudSun, MessageSquare, Bot } from 'lucide-react';
import { WeatherToolCard } from '@/components/weather-tool-card';

export default function Chat() {
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });
  const [input, setInput] = useState('');
  const [times, setTimes] = useState<Record<string, string>>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  // Load theme and configure sidebar behavior on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const initialTheme = savedTheme || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    setTheme(initialTheme);
    if (initialTheme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }

    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  };

  // Timestamp per message, set once when it first appears
  useEffect(() => {
    setTimes((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const m of messages) {
        if (!next[m.id]) {
          next[m.id] = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [messages]);

  return (
    <div className="app-shell">
      {/* Sidebar Backdrop overlay when open on mobile */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      <aside className={`sidebar ${isSidebarOpen ? '' : 'sidebar--collapsed'}`}>
        <div className="sidebar__brand">
          <div className="sidebar__logo"><CloudSun size={28} /></div>
          <div className="sidebar__title">Nexus<span>Weather</span></div>
          <div className="sidebar__tagline">Your live weather assistant</div>
        </div>
        <nav className="sidebar__nav">
          <div className="sidebar__nav-item sidebar__nav-item--active">
            <MessageSquare size={16} /> Chat
          </div>
        </nav>
      </aside>

      <main className="main-panel">
        <div className="topbar">
          <button
            className="icon-btn"
            type="button"
            aria-label="Menu"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <Menu size={18} />
          </button>
          <button
            className="icon-btn icon-btn--accent"
            type="button"
            aria-label="Theme"
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <div className="chat-scroll">
          {messages.map((message) => (
            <div key={message.id} className={`msg-row msg-${message.role}`}>
              {message.role === 'assistant' && (
                <div className="avatar"><Bot size={16} /></div>
              )}
              <div className="msg-col">
                {message.parts.map((part, i) => {
                  if (part.type === 'text') {
                    return message.role === 'user' ? (
                      <div key={i} className="msg-user-bubble">
                        {part.text}
                        <span className="msg-time">{times[message.id]}</span>
                      </div>
                    ) : (
                      <div key={i} className="msg-text">{part.text}</div>
                    );
                  }
                  if (part.type === 'tool-getWeather') {
                    return <WeatherToolCard key={part.toolCallId} part={part as any} />;
                  }
                  return null;
                })}
              </div>
            </div>
          ))}
        </div>

        <form
          className="chat-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) {
              sendMessage({ text: input });
              setInput('');
            }
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about the weather…"
          />
          <button type="submit" disabled={status === 'streaming' || status === 'submitted'}>
            <Send size={16} />
          </button>
        </form>
      </main>
    </div>
  );
}