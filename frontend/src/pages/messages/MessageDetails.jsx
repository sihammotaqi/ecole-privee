import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiService, endpoints } from '../../services/api';
import { PaperAirplaneIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

// Placeholder since useMessages hook is in useDashboard — quick inline version
function useConversation(userId) {
  const [messages, setMessages] = React.useState([]);
  const [loading, setLoading]   = React.useState(false);

  React.useEffect(() => {
    if (!userId) return;
    setLoading(true);
    apiService.get(endpoints.messages.conversation(userId))
      .then((r) => setMessages(r.data?.data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  return { messages, loading, setMessages };
}

export default function MessageDetails() {
  const { id }    = useParams(); // conversation partner's user ID
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const { messages, loading, setMessages } = useConversation(id);
  const [text, setText]   = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      const response = await apiService.post(endpoints.messages.send, {
        recipient_id: id,
        content:      text.trim(),
      });
      setMessages((prev) => [...prev, response.data.data]);
      setText('');
    } catch (_) {
      toast.error('Erreur lors de l\'envoi du message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50">
        <button onClick={() => navigate('/messages')} className="p-1.5 rounded-lg hover:bg-slate-200 transition-colors">
          <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
        </button>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          ?
        </div>
        <div>
          <p className="font-semibold text-slate-900 text-sm">Conversation</p>
          <p className="text-xs text-slate-400">Utilisateur #{id}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : ''}`}>
                <div className="w-48 h-10 bg-slate-100 rounded-2xl animate-pulse" />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-16">Aucun message. Commencez la conversation !</p>
        ) : (
          messages.map((msg) => {
            const isOwn = msg.sender_id === user?.id;
            return (
              <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                  isOwn
                    ? 'bg-violet-600 text-white rounded-br-sm'
                    : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                }`}>
                  <p>{msg.content}</p>
                  <p className={`text-xs mt-1 ${isOwn ? 'text-violet-200' : 'text-slate-400'}`}>
                    {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Compose */}
      <form onSubmit={handleSend} className="flex items-center gap-3 px-6 py-4 border-t border-slate-100">
        <input
          type="text"
          placeholder="Écrire un message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-400"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="p-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white rounded-xl transition-colors"
        >
          <PaperAirplaneIcon className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
