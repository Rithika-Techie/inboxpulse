// ABOUTME: Inline Global Copilot chatbot component embedded within the dashboard grid.
// ABOUTME: Processes natural language text queries contextually using mock database intelligence.

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useWorkspaceStore } from '../lib/store';
import { calculateStatus } from '../lib/work-iq-utils';
import { Send, RefreshCw, Sparkles, User, HelpCircle } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export function GlobalCopilot() {
  const { contacts, emails, meetings, resolvedActionItems } = useWorkspaceStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      sender: 'assistant',
      text: "Hi Sunny! I am your Work IQ Copilot. I can summarize your outstanding team deliverables, locate project blockers, or draft follow-up emails. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Count active alerts
  const redCount = contacts.filter(
    (c) => calculateStatus(c, emails, meetings, resolvedActionItems) === 'red'
  ).length;
  
  const yellowCount = contacts.filter(
    (c) => calculateStatus(c, emails, meetings, resolvedActionItems) === 'yellow'
  ).length;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: inputText.trim(),
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const query = userMsg.text.toLowerCase();
      let replyText = '';

      if (query.includes('block') || query.includes('stuck') || query.includes('action') || query.includes('red') || query.includes('need')) {
        replyText = `I scanned your communications. You currently have **${redCount} team members** flagged as **Needs Action**:\n\n1. **Alice Smith (DevOps Lead)**: Blocked on staging configs.\n2. **Charlie Green (Product Manager)**: Waiting on Swagger login docs from you.\n\n*Suggestion:* Click on their nodes or cards to view and send pre-populated email drafts!`;
      } else if (query.includes('meeting') || query.includes('sync') || query.includes('calendar')) {
        replyText = `You joined **2 sync meetings** today:\n\n*   **API Refinement Sync** (with Charlie): You agreed to update swagger login docs.\n*   **Staging Infrastructure Sync** (with Alice): You agreed to set up staging config files.\n\nBoth are flagged as open action items in your workspace.`;
      } else if (query.includes('alice')) {
        replyText = `**Alice Smith (DevOps Lead, Infrastructure)** status is **Needs Action (Red)**.\n\nShe is blocked on staging deployment. You have **2 unresolved action items** with her: updating environment variables and staging configuration.`;
      } else if (query.includes('bob')) {
        replyText = `**Bob Jones (Product Owner, Client Group)** status is **Waiting (Yellow)**.\n\nYou sent him a question about portal layout mockups yesterday and are awaiting his sign-off.`;
      } else if (query.includes('charlie')) {
        replyText = `**Charlie Green (PM, Product)** status is **Needs Action (Red)**.\n\nYou owe him updated Swagger API docs for the user login endpoint.`;
      } else if (query.includes('clear') || query.includes('green') || query.includes('caught up')) {
        replyText = `**Diana Prince** (QA) and **Evan Wright** (Design) are **All Clear (Green)**. There are no outstanding actions or unanswered emails between you.`;
      } else if (query.includes('help') || query.includes('do') || query.includes('what can')) {
        replyText = "Here are a few questions you can ask me:\n\n*   *\"Who is currently blocked?\"*\n*   *\"What action items did I get in meetings today?\"*\n*   *\"Check status on Alice\"*\n*   *\"Are we caught up with Evan?\"*";
      } else {
        replyText = `I am analyzing your Work IQ inbox signals. Currently, you have **${redCount} Red** alerts and **${yellowCount} Yellow** follow-ups.\n\nTo resolve items quickly, you can click on any team member's card to approve automated quick-reply email drafts generated in three selectable tones.`;
      }

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: replyText,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 750);
  };

  return (
    <div className="flex flex-col h-[520px] rounded-2xl glass-panel border border-white/5 bg-[#000000]/85 shadow-lg overflow-hidden">
      
      {/* Title Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-slate-950/45">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/15 border border-indigo-500/20 text-indigo-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-100">
              Work IQ Workspace Copilot
            </h3>
            <p className="text-[9px] text-slate-500 font-semibold mt-0.5">
              Relationship-grounded assistant
            </p>
          </div>
        </div>
        <button
          onClick={() => setMessages([
            {
              id: 'init',
              sender: 'assistant',
              text: "Workspace chat refreshed. How can I assist you with your team relationships or outstanding actions?",
              timestamp: new Date()
            }
          ])}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-white/5 transition-colors cursor-pointer"
          title="Clear Chat Log"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Metric Cards Banner */}
      <div className="grid grid-cols-2 gap-2 p-3 bg-slate-950/20 border-b border-white/5 text-[9px] font-bold uppercase tracking-wider">
        <div className="flex items-center justify-between p-2 rounded-xl bg-rose-500/5 border border-rose-500/10">
          <span className="text-slate-400">Blockers to Clear</span>
          <span className="text-rose-450 text-xs font-black">{redCount}</span>
        </div>
        <div className="flex items-center justify-between p-2 rounded-xl bg-amber-500/5 border border-amber-500/10">
          <span className="text-slate-400">Awaiting Response</span>
          <span className="text-amber-450 text-xs font-black">{yellowCount}</span>
        </div>
      </div>

      {/* Messages Thread Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 max-w-[85%] ${
                isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
              }`}
            >
              <div className={`p-1.5 rounded-lg border text-slate-400 flex items-center justify-center ${
                isUser 
                  ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' 
                  : 'bg-slate-900 border-white/5 text-slate-400'
              }`}>
                {isUser ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
              </div>
              <div className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                isUser 
                  ? 'bg-indigo-650 text-white rounded-tr-none' 
                  : 'bg-slate-950/40 border border-white/5 text-slate-300 rounded-tl-none shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-start gap-2.5 max-w-[85%] mr-auto">
            <div className="p-1.5 rounded-lg border bg-slate-900 border-white/5 text-slate-400 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/40 border border-white/5 rounded-tl-none flex items-center gap-1.5 text-slate-500 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Message Form */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-white/5 bg-slate-950/45 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask Copilot (e.g. 'Who is blocked?')..."
          className="flex-1 px-4 py-2 text-xs rounded-xl bg-slate-900 border border-slate-800 focus:outline-none focus:border-indigo-500/70 text-slate-200 placeholder-slate-500"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isTyping}
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-550 border border-indigo-500 hover:border-indigo-400 text-white disabled:opacity-40 transition-all cursor-pointer flex items-center justify-center shadow-md hover:shadow-indigo-500/10 hover:-translate-y-0.5 active:translate-y-0 duration-200"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
