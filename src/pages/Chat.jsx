import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import chatService from '../services/chatService';
import { getSocket } from '../services/socketService';
import { FaPaperPlane, FaUserCircle, FaPlus } from 'react-icons/fa';
import { format } from 'date-fns';
import NewChatModal from '../components/NewChatModal';

export default function Chat() {
  const { user } = useAuth();
  
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  
  const messagesEndRef = useRef(null);
  const socket = useRef(null);

  // 1. Fetch Conversations & Setup Socket
  useEffect(() => {
    const fetchConvos = async () => {
      try {
        const data = await chatService.getConversations();
        setConversations(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchConvos();

    const token = localStorage.getItem('token');
    if (token) {
      socket.current = getSocket(); 
      
      const handleReceiveMessage = (message) => {
        setMessages((prev) => {
          if (message.conversationId === activeChat?._id) {
            return [...prev, message];
          }
          return prev;
        });
        
        setConversations(prev => {
          const index = prev.findIndex(c => c._id === message.conversationId);
          if (index !== -1) {
            const updated = [...prev];
            updated[index] = { ...updated[index], lastMessage: message };
            return updated.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
          }
          return prev;
        });
      };

      socket.current.on('receiveMessage', handleReceiveMessage);

      return () => {
        socket.current.off('receiveMessage', handleReceiveMessage);
      };
    }
  }, [activeChat]);

  // 2. Load Messages when activeChat changes
  useEffect(() => {
    if (!activeChat) return;
    const loadMessages = async () => {
      try {
        const data = await chatService.getMessages(activeChat._id);
        setMessages(data);
      } catch (err) {
        console.error(err);
      }
    };
    loadMessages();
  }, [activeChat]);

  // 3. Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    const messageData = {
      conversationId: activeChat._id,
      text: newMessage,
    };

    socket.current.emit('sendMessage', messageData);
    setNewMessage('');
  };

  const handleChatStarted = (newConversation) => {
    setConversations(prev => {
      const exists = prev.find(c => c._id === newConversation._id);
      if (exists) return prev;
      return [newConversation, ...prev];
    });
    setActiveChat(newConversation);
  };

  const getOtherParticipant = (chat) => {
    return chat.participants.find(p => p._id !== user.id);
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-gray-100">
      {/* Sidebar */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-800">Chats</h2>
          <button
            onClick={() => setShowNewChatModal(true)}
            className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors"
            title="New Chat"
          >
            <FaPlus />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <p className="p-4 text-center text-gray-500">Loading...</p>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <p>No chats yet.</p>
              <button 
                onClick={() => setShowNewChatModal(true)}
                className="mt-2 text-blue-600 hover:underline"
              >
                Start a new conversation
              </button>
            </div>
          ) : (
            conversations.map((chat) => {
              const otherUser = getOtherParticipant(chat);
              return (
                <div
                  key={chat._id}
                  onClick={() => setActiveChat(chat)}
                  className={`flex items-center gap-3 p-4 cursor-pointer border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                    activeChat?._id === chat._id ? 'bg-blue-50' : ''
                  }`}
                >
                  <FaUserCircle className="text-4xl text-blue-200" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">
                      {otherUser?.name || 'Unknown User'}
                    </p>
                    <p className="text-sm text-gray-500 truncate">
                      {chat.lastMessage?.text || 'Start a conversation...'}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-[#f0f2f5]">
        {activeChat ? (
          <>
            <div className="h-16 bg-white border-b border-gray-200 flex items-center px-6 shadow-sm z-10">
              <FaUserCircle className="text-3xl text-blue-300 mr-3" />
              <h3 className="font-semibold text-gray-800">
                {getOtherParticipant(activeChat)?.name}
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg, index) => {
                const isMe = msg.sender === user.id || msg.sender === user._id;
                return (
                  <div key={index} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[70%] p-3 rounded-2xl shadow-sm ${
                        isMe
                          ? 'bg-blue-600 text-white rounded-tr-sm'
                          : 'bg-white text-gray-800 rounded-tl-sm'
                      }`}
                    >
                      <p className="text-sm">{msg.text}</p>
                      <span className={`text-[10px] block text-right mt-1 ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                        {format(new Date(msg.createdAt), 'HH:mm')}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="h-20 bg-gray-100 flex items-center px-4 gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 h-12 px-4 rounded-xl border-none outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="h-12 w-12 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <FaPaperPlane className="-ml-1" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <FaUserCircle className="text-8xl mb-4 opacity-20" />
            <h3 className="text-xl font-medium">Select a chat or start a new one</h3>
          </div>
        )}
      </div>

      {showNewChatModal && (
        <NewChatModal
          onClose={() => setShowNewChatModal(false)}
          onChatStarted={handleChatStarted}
        />
      )}
    </div>
  );
}