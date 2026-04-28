import React, { useState, useMemo } from 'react';

// ─── Données fictives ────────────────────────────────────────────────────────

const CURRENT_USER = {
  id: 'u1',
  name: 'Marie Dupont',
  role: 'Administrateur',
  avatar: 'MD',
};

const INITIAL_CONVERSATIONS = [
  {
    id: 'c1',
    participants: [
      { id: 'u2', name: 'Prof. Jean Martin', role: 'Enseignant', avatar: 'JM' },
    ],
    subject: 'Résultats du trimestre – 3ème B',
    lastMessage: 'Bonjour, les bulletins du 3ème B sont prêts pour validation.',
    lastMessageTime: '2025-06-18T09:14:00',
    unread: 2,
    priority: 'high',
    messages: [
      {
        id: 'm1',
        senderId: 'u2',
        senderName: 'Prof. Jean Martin',
        senderAvatar: 'JM',
        body: 'Bonjour Mme Dupont, je vous informe que les bulletins du 3ème B sont prêts pour validation.',
        timestamp: '2025-06-18T09:14:00',
        read: false,
      },
      {
        id: 'm2',
        senderId: 'u2',
        senderName: 'Prof. Jean Martin',
        senderAvatar: 'JM',
        body: 'Pouvez-vous les examiner avant vendredi ? Merci d\'avance.',
        timestamp: '2025-06-18T09:15:00',
        read: false,
      },
    ],
  },
  {
    id: 'c2',
    participants: [
      { id: 'u3', name: 'Sophie Bernard (Parent)', role: 'Parent', avatar: 'SB' },
    ],
    subject: 'Absence de Lucas Bernard – 17 juin',
    lastMessage: 'Mon fils est absent pour raisons médicales aujourd\'hui.',
    lastMessageTime: '2025-06-17T07:42:00',
    unread: 1,
    priority: 'normal',
    messages: [
      {
        id: 'm3',
        senderId: 'u3',
        senderName: 'Sophie Bernard',
        senderAvatar: 'SB',
        body: 'Bonjour, mon fils Lucas Bernard (6ème A) est absent pour raisons médicales aujourd\'hui. Je ferai parvenir le certificat médical demain. Cordialement.',
        timestamp: '2025-06-17T07:42:00',
        read: false,
      },
    ],
  },
  {
    id: 'c3',
    participants: [
      { id: 'u4', name: 'Comptable – Fatou Diallo', role: 'Comptable', avatar: 'FD' },
    ],
    subject: 'Rappel paiements en retard – Mai 2025',
    lastMessage: '12 familles n\'ont pas encore réglé les frais de mai.',
    lastMessageTime: '2025-06-16T14:30:00',
    unread: 0,
    priority: 'high',
    messages: [
      {
        id: 'm4',
        senderId: 'u4',
        senderName: 'Fatou Diallo',
        senderAvatar: 'FD',
        body: 'Bonjour, je vous signale que 12 familles n\'ont pas encore réglé les frais de scolarité de mai 2025. Faut-il envoyer les rappels automatiques ?',
        timestamp: '2025-06-16T14:30:00',
        read: true,
      },
      {
        id: 'm5',
        senderId: 'u1',
        senderName: 'Marie Dupont',
        senderAvatar: 'MD',
        body: 'Oui, merci. Veuillez déclencher les rappels par SMS et email pour ces familles.',
        timestamp: '2025-06-16T15:00:00',
        read: true,
      },
    ],
  },
  {
    id: 'c4',
    participants: [
      { id: 'u5', name: 'Prof. Amina Kone', role: 'Enseignant', avatar: 'AK' },
    ],
    subject: 'Demande de matériel pédagogique',
    lastMessage: 'Nous manquons de manuels de sciences pour la 5ème.',
    lastMessageTime: '2025-06-15T11:00:00',
    unread: 0,
    priority: 'normal',
    messages: [
      {
        id: 'm6',
        senderId: 'u5',
        senderName: 'Prof. Amina Kone',
        senderAvatar: 'AK',
        body: 'Bonjour, nous manquons de manuels de sciences pour la classe de 5ème. Serait-il possible de commander 10 exemplaires supplémentaires avant la rentrée des vacances ?',
        timestamp: '2025-06-15T11:00:00',
        read: true,
      },
    ],
  },
  {
    id: 'c5',
    participants: [
      { id: 'u6', name: 'Directeur – Paul Nguyen', role: 'Directeur', avatar: 'PN' },
    ],
    subject: 'Réunion pédagogique – 20 juin',
    lastMessage: 'La réunion est confirmée pour vendredi à 15h00.',
    lastMessageTime: '2025-06-14T16:20:00',
    unread: 0,
    priority: 'low',
    messages: [
      {
        id: 'm7',
        senderId: 'u6',
        senderName: 'Paul Nguyen',
        senderAvatar: 'PN',
        body: 'Bonjour Marie, je confirme la réunion pédagogique de vendredi 20 juin à 15h00 en salle de conférence. Merci de diffuser l\'information aux enseignants.',
        timestamp: '2025-06-14T16:20:00',
        read: true,
      },
      {
        id: 'm8',
        senderId: 'u1',
        senderName: 'Marie Dupont',
        senderAvatar: 'MD',
        body: 'Bien reçu, je transmets immédiatement.',
        timestamp: '2025-06-14T16:45:00',
        read: true,
      },
    ],
  },
];

// ─── Utilitaires ─────────────────────────────────────────────────────────────

function formatTime(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now - d) / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return d.toLocaleDateString('fr-FR', { weekday: 'short' });
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
}

const ROLE_COLORS = {
  Administrateur: 'bg-violet-100 text-violet-700',
  Directeur: 'bg-blue-100 text-blue-700',
  Enseignant: 'bg-emerald-100 text-emerald-700',
  Parent: 'bg-amber-100 text-amber-700',
  Comptable: 'bg-rose-100 text-rose-700',
  Élève: 'bg-sky-100 text-sky-700',
};

const PRIORITY_STYLES = {
  high: { dot: 'bg-rose-500', label: 'Urgent' },
  normal: { dot: 'bg-amber-400', label: 'Normal' },
  low: { dot: 'bg-slate-300', label: 'Bas' },
};

const AVATAR_COLORS = [
  'bg-violet-500', 'bg-blue-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-rose-500', 'bg-sky-500', 'bg-indigo-500',
];

function avatarColor(initials) {
  let hash = 0;
  for (const c of initials) hash += c.charCodeAt(0);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

// ─── Sous-composants ──────────────────────────────────────────────────────────

const Avatar = ({ initials, size = 'md' }) => {
  const sz = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-11 h-11 text-base' : 'w-9 h-9 text-sm';
  return (
    <span
      className={`${sz} ${avatarColor(initials)} inline-flex items-center justify-center rounded-full font-semibold text-white shrink-0 select-none`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
};

const Badge = ({ count }) =>
  count > 0 ? (
    <span className="ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-violet-600 text-white text-[11px] font-bold leading-none">
      {count > 99 ? '99+' : count}
    </span>
  ) : null;

const PriorityDot = ({ priority }) => {
  const s = PRIORITY_STYLES[priority] || PRIORITY_STYLES.normal;
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${s.dot} shrink-0`}
      title={s.label}
      aria-label={`Priorité : ${s.label}`}
    />
  );
};

// ─── Modal Nouveau message ────────────────────────────────────────────────────

const NewMessageModal = ({ onClose, onSend }) => {
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const handleSend = () => {
    if (!to.trim() || !body.trim()) return;
    onSend({ to, subject, body });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Nouveau message"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden animate-in">
        {/* Header modal */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-800">Nouveau message</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        {/* Champs */}
        <div className="px-5 py-4 flex flex-col gap-3">
          <div>
            <label htmlFor="msg-to" className="block text-xs font-medium text-slate-500 mb-1">À</label>
            <input
              id="msg-to"
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Nom du destinataire…"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
            />
          </div>
          <div>
            <label htmlFor="msg-subject" className="block text-xs font-medium text-slate-500 mb-1">Objet</label>
            <input
              id="msg-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Objet du message…"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
            />
          </div>
          <div>
            <label htmlFor="msg-body" className="block text-xs font-medium text-slate-500 mb-1">Message</label>
            <textarea
              id="msg-body"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Rédigez votre message…"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
            />
          </div>
        </div>

        {/* Footer modal */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-100 bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={handleSend}
            disabled={!to.trim() || !body.trim()}
            className="px-5 py-2 rounded-lg text-sm font-semibold bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Composant principal ──────────────────────────────────────────────────────

const Messages = ({ onSelectConversation }) => {
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | unread | sent
  const [activeId, setActiveId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const totalUnread = useMemo(
    () => conversations.reduce((acc, c) => acc + c.unread, 0),
    [conversations]
  );

  const filtered = useMemo(() => {
    return conversations.filter((c) => {
      const matchSearch =
        !search ||
        c.subject.toLowerCase().includes(search.toLowerCase()) ||
        c.participants.some((p) =>
          p.name.toLowerCase().includes(search.toLowerCase())
        );
      const matchFilter =
        filter === 'all' ||
        (filter === 'unread' && c.unread > 0) ||
        (filter === 'sent' && c.messages.some((m) => m.senderId === CURRENT_USER.id));
      return matchSearch && matchFilter;
    });
  }, [conversations, search, filter]);

  const handleSelect = (conv) => {
    setActiveId(conv.id);
    // Marque comme lu
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conv.id
          ? {
              ...c,
              unread: 0,
              messages: c.messages.map((m) => ({ ...m, read: true })),
            }
          : c
      )
    );
    if (onSelectConversation) onSelectConversation(conv);
  };

  const handleNewMessage = ({ to, subject, body }) => {
    const id = `c${Date.now()}`;
    const newConv = {
      id,
      participants: [{ id: `ext-${Date.now()}`, name: to, role: 'Utilisateur', avatar: to.slice(0, 2).toUpperCase() }],
      subject: subject || '(Sans objet)',
      lastMessage: body,
      lastMessageTime: new Date().toISOString(),
      unread: 0,
      priority: 'normal',
      messages: [
        {
          id: `m${Date.now()}`,
          senderId: CURRENT_USER.id,
          senderName: CURRENT_USER.name,
          senderAvatar: CURRENT_USER.avatar,
          body,
          timestamp: new Date().toISOString(),
          read: true,
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(id);
  };

  const FILTERS = [
    { key: 'all', label: 'Tous' },
    { key: 'unread', label: 'Non lus' },
    { key: 'sent', label: 'Envoyés' },
  ];

  return (
    <>
      <div className="flex flex-col h-full bg-white">
        {/* ── Header ── */}
        <div className="px-5 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-slate-800">Messagerie</h1>
              {totalUnread > 0 && (
                <span className="inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full bg-violet-100 text-violet-700 text-xs font-bold">
                  {totalUnread}
                </span>
              )}
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 active:scale-95 transition-all shadow-sm"
              aria-label="Nouveau message"
            >
              <span className="text-base leading-none">✉</span>
              <span className="hidden sm:inline">Nouveau</span>
            </button>
          </div>

          {/* Recherche */}
          <div className="relative mb-3">
            <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 text-sm pointer-events-none">
              🔍
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un message ou un contact…"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition"
              aria-label="Rechercher dans la messagerie"
            />
          </div>

          {/* Filtres */}
          <div className="flex gap-1" role="tablist" aria-label="Filtres messages">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  filter === f.key
                    ? 'bg-violet-100 text-violet-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Liste conversations ── */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50" role="list" aria-label="Conversations">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-2">
              <span className="text-4xl">📭</span>
              <p className="text-sm">Aucun message trouvé</p>
            </div>
          ) : (
            filtered.map((conv) => {
              const participant = conv.participants[0];
              const isActive = conv.id === activeId;
              const hasUnread = conv.unread > 0;

              return (
                <button
                  key={conv.id}
                  role="listitem"
                  onClick={() => handleSelect(conv)}
                  className={`w-full text-left flex items-start gap-3 px-5 py-4 transition-colors ${
                    isActive
                      ? 'bg-violet-50 border-l-2 border-violet-500'
                      : 'hover:bg-slate-50 border-l-2 border-transparent'
                  }`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <Avatar initials={participant.avatar} size="lg" />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className={`text-sm truncate ${hasUnread ? 'font-semibold text-slate-800' : 'font-medium text-slate-600'}`}>
                        {participant.name}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {formatTime(conv.lastMessageTime)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mb-1">
                      <PriorityDot priority={conv.priority} />
                      <span className={`text-xs truncate ${hasUnread ? 'font-medium text-slate-700' : 'text-slate-500'}`}>
                        {conv.subject}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400 truncate leading-snug">
                        {conv.lastMessage}
                      </span>
                      <Badge count={conv.unread} />
                    </div>

                    {/* Rôle tag */}
                    <span className={`mt-1.5 inline-block text-[10px] font-medium px-2 py-0.5 rounded-full ${ROLE_COLORS[participant.role] || 'bg-slate-100 text-slate-500'}`}>
                      {participant.role}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* ── Footer info ── */}
        <div className="px-5 py-2.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            {filtered.length} conversation{filtered.length !== 1 ? 's' : ''}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <Avatar initials={CURRENT_USER.avatar} size="sm" />
            {CURRENT_USER.name}
          </span>
        </div>
      </div>

      {/* ── Modal nouveau message ── */}
      {showModal && (
        <NewMessageModal
          onClose={() => setShowModal(false)}
          onSend={handleNewMessage}
        />
      )}
    </>
  );
};

export default Messages;