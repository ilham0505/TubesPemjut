/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles } from 'lucide-react';
import { Message } from '../types';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'bot',
      text: 'Sampurasun! 🙏 Saya Plizzy, asisten virtual *Plizzeat Dimsum Bandung*. Ada yang bisa saya bantu hari ini? Anda bisa tanya mengenai Menu, Harga, Promo, Jam Buka, Lokasi Gerai, atau Cara Memesan!',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText;
    setInputText('');

    const userMsg: Message = {
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: userText })
      });
      const data = await res.json();
      
      const botMsg: Message = {
        sender: 'bot',
        text: data.reply || "Maaf, sistem chatbot sedang sibuk. Silakan tanyakan hal lain or hubungi WA kami secara instan!",
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errMsg: Message = {
        sender: 'bot',
        text: 'Maaf, terjadi kendala sinyal server. Silakan pastikan Anda terhubung ke internet dan coba lagi.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    'Menu Best Seller',
    'Buka jam berapa?',
    'Alamat Lokasi',
    'Info Promo Hari Ini'
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Bot Icon Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-brand-orange hover:bg-brand-dark text-white p-4 rounded-full shadow-2xl flex items-center justify-center cursor-pointer transition-all duration-300 transform hover:scale-110 relative group premium-glow"
        >
          <MessageCircle size={26} />
          <span className="absolute right-14 bg-brand-dark text-white text-xs font-black py-1 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow">
            Tanya Plizzy 🥟
          </span>
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white animate-pulse"></span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white rounded-2xl shadow-2xl w-[350px] sm:w-[380px] h-[500px] flex flex-col border border-gray-100 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-brand-dark text-white px-5 py-4 flex justify-between items-center border-b border-gray-800">
            <div className="flex items-center space-x-2.5">
              <div className="bg-brand-orange text-white p-2 rounded-xl">
                <Bot size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-tight leading-none">Plizzy Bot</h3>
                <span className="text-[10px] text-green-400 font-semibold block mt-0.5 flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block mr-1"></span>
                  <span>Resto Assistant • Online</span>
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg, idx) => {
              const isBot = msg.sender === 'bot';
              return (
                <div key={idx} className={`flex ${isBot ? 'justify-start' : 'justify-end'} items-end space-x-2`}>
                  {isBot && (
                    <div className="bg-brand-orange text-white p-1.5 rounded-lg shrink-0">
                      <Bot size={14} />
                    </div>
                  )}
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs inline-block leading-relaxed ${
                      isBot
                        ? 'bg-white text-gray-800 rounded-bl-none shadow-sm border border-gray-100'
                        : 'bg-brand-orange text-white rounded-br-none shadow-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    <span
                      className={`text-[9px] block mt-1.5 text-right ${
                        isBot ? 'text-gray-400' : 'text-orange-200'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                  {!isBot && (
                    <div className="bg-brand-dark text-white p-1.5 rounded-lg shrink-0">
                      <User size={14} />
                    </div>
                  )}
                </div>
              );
            })}
            
            {isLoading && (
              <div className="flex justify-start items-center space-x-2 animate-pulse">
                <div className="bg-brand-orange text-white p-1.5 rounded-lg">
                  <Bot size={14} />
                </div>
                <div className="bg-white rounded-2xl rounded-bl-none py-2 px-4 shadow-sm border border-gray-100">
                  <div className="flex space-x-1 py-1">
                    <span className="w-2 h-2 bg-brand-orange rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-brand-orange rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 bg-brand-orange rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-4 py-2 bg-gray-50 border-t border-gray-100/50 flex space-x-2 overflow-x-auto scrollbar-none scroll-smooth">
            {quickPrompts.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setInputText(p);
                }}
                className="bg-white hover:bg-brand-orange/10 hover:text-brand-orange active:bg-brand-orange/20 select-none text-gray-600 text-[11px] font-bold py-1.5 px-3 rounded-full shrink-0 border border-gray-200 transition-colors cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Form Input */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 flex items-center space-x-2 bg-white">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Tanyakan sesuatu pada Plizzy..."
              className="flex-1 bg-gray-50 text-xs border border-gray-200 rounded-xl px-3.5 py-3 focus:outline-none focus:border-brand-orange/50 focus:bg-white text-gray-800"
            />
            <button
              type="submit"
              className="bg-brand-orange hover:bg-brand-dark text-white p-3 rounded-xl transition-colors cursor-pointer"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
