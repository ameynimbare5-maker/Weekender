import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { MessageSquare, Send } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const SOCKET_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace('/api/v1', '');

export const GroupChatPanel = ({ eventId }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const socketRef = useRef(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const { data } = await api.get(`/messages/${eventId}`);
        setMessages(data.data || []);
      } catch {
        // Ignore if not approved
      }
    };
    loadHistory();

    const socket = io(SOCKET_URL, { withCredentials: true });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_group', eventId);
    });

    socket.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
    };
  }, [eventId]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socketRef.current) return;
    socketRef.current.emit('send_message', { eventId, content: text });
    setText('');
  };

  return (
    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
        <MessageSquare className="h-5 w-5 text-emerald-600" />
        Group Chat
      </h2>

      <div className="mt-4 h-64 space-y-2 overflow-y-auto rounded-xl bg-slate-50 p-4">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-slate-400">No messages yet. Say hello to the group!</p>
        ) : (
          messages.map((m) => {
            const isMe = m.senderId?._id === user?.id;
            return (
              <div key={m._id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <span className="text-[11px] text-slate-500">{m.senderId?.name}</span>
                <div
                  className={`mt-0.5 max-w-xs rounded-xl px-3 py-2 text-sm ${
                    isMe ? 'bg-emerald-600 text-white' : 'bg-white text-slate-800 border border-slate-200'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSend} className="mt-3 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message to the group..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Send className="h-4 w-4" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
};
