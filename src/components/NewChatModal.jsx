import React, { useState } from 'react';
import { FaTimes, FaSearch } from 'react-icons/fa';
import chatService from '../services/chatService';
import toast from 'react-hot-toast';

export default function NewChatModal({ onClose, onChatStarted }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    try {
      const conversation = await chatService.startConversationByEmail(email.trim());
      toast.success('Chat started!');
      onChatStarted(conversation); // Pass the new chat back to the main page
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'User not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <FaTimes />
        </button>
        
        <h2 className="text-xl font-bold text-gray-800 mb-4">Start New Chat</h2>
        <p className="text-sm text-gray-500 mb-6">
          Enter the email address of the person you want to chat with.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              User Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="friend@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Searching...' : <><FaSearch /> Find User</>}
          </button>
        </form>
      </div>
    </div>
  );
}