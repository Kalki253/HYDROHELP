// components/Chatbot/AIChatbot.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { ChatMessage, ChatRole } from '../../types';
import { LOCAL_STORAGE_KEYS } from '../../constants';
import * as geminiService from '../../services/geminiService';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import Input from '../Common/Input';
import Spinner from '../Common/Spinner';

const AIChatbot: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    // Load chat history from local storage
    const savedHistory = localStorage.getItem(LOCAL_STORAGE_KEYS.CHAT_HISTORY);
    return savedHistory ? JSON.parse(savedHistory) : [{ role: 'model', content: "Hello! I'm Hydro Helper. How can I assist you with water supply issues today?" }];
  });
  const [newMessage, setNewMessage] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Persist chat history to local storage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(messages));
  }, [messages]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() === '' || isTyping) return;

    const userMessage: ChatMessage = { role: 'user', content: newMessage.trim() };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setNewMessage('');
    setIsTyping(true);

    try {
      const responseContent = await geminiService.getChatResponse([...messages, userMessage]); // Pass updated history including user's new message
      setMessages((prevMessages) => [...prevMessages, { role: 'model', content: responseContent }]);
    } catch (error) {
      console.error("Error getting chat response:", error);
      setMessages((prevMessages) => [...prevMessages, { role: 'model', content: "Oops! I couldn't get a response. Please try again." }]);
    } finally {
      setIsTyping(false);
    }
  }, [newMessage, isTyping, messages]);

  if (!isAuthenticated) return null; // Only show chatbot to authenticated users

  return (
    <>
      {/* Floating Chatbot Icon */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 z-50"
        aria-label="Open AI Chatbot"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
        </svg>
      </button>

      {/* Chatbot Modal */}
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Hydro Helper AI Chatbot">
        <div className="flex flex-col h-[400px] sm:h-[500px]">
          {/* Message History */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 rounded-lg mb-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`mb-3 p-2 rounded-lg max-w-[80%] ${
                  msg.role === 'user'
                    ? 'bg-blue-500 text-white ml-auto rounded-br-none'
                    : 'bg-gray-200 text-gray-900 mr-auto rounded-bl-none'
                }`}
              >
                <p className="font-semibold text-xs mb-1">{msg.role === 'user' ? 'You' : 'Hydro Helper'}</p>
                <p>{msg.content}</p>
              </div>
            ))}
            {isTyping && (
              <div className="mb-3 p-2 rounded-lg max-w-[80%] bg-gray-200 text-gray-900 mr-auto rounded-bl-none">
                <p className="font-semibold text-xs mb-1">Hydro Helper</p>
                <Spinner size="sm" color="text-gray-500" />
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              id="chat-input"
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Ask Hydro Helper anything..."
              className="flex-grow"
              disabled={isTyping}
              autoComplete="off"
            />
            <Button type="submit" disabled={isTyping || newMessage.trim() === ''} loading={isTyping}>
              Send
            </Button>
          </form>
        </div>
      </Modal>
    </>
  );
};

export default AIChatbot;