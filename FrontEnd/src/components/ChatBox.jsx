import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

export default function ChatBox({ t }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const chatRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadMessages = () => api.getChatMessages()
      .then((response) => {
        if (!active) return;
        setMessages(response?.messages || response?.data || response || []);
      })
      .catch((requestError) => active && setError(requestError.message));
    loadMessages();
    const interval = window.setInterval(loadMessages, 10000);
    return () => { active = false; window.clearInterval(interval); };
  }, []);

  useEffect(() => {
    const closeProfile = (event) => {
      if (!chatRef.current?.contains(event.target)) setSelectedProfile(null);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedProfile(null);
    };
    document.addEventListener('mousedown', closeProfile);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeProfile);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    try {
      await api.sendChatMessage({ text });
      setMessage('');
      setError('');
      const response = await api.getChatMessages();
      setMessages(response?.messages || response?.data || response || []);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div ref={chatRef} className="chat-box flex flex-1 flex-col min-h-0">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {error && <p className="text-xs text-red-400">{error}</p>}
        {messages.map((item) => (
          <div key={item.id} className="chat-message">
            <button
              type="button"
              className={`chat-avatar ${item.avatar ? 'chat-avatar-image' : ''}`}
              style={item.avatar ? { backgroundImage: `url(${item.avatar})` } : undefined}
              onClick={() => setSelectedProfile(item)}
              aria-label={`View ${item.username}'s profile`}
            >
              {!item.avatar && (item.initial || item.avatar)}
            </button>
            <div className="chat-message-body">
              <button type="button" className="chat-author" onClick={() => setSelectedProfile(item)}>
                {item.author}
              </button>
              <p>{item.text}</p>
            </div>
            {selectedProfile?.id === item.id && (
              <div className="chat-profile-popover" role="dialog" aria-label={`${item.username} profile`}>
                <div className="chat-profile-heading">
                  <span
                    className={`chat-avatar chat-avatar-large ${item.avatar ? 'chat-avatar-image' : ''}`}
                    style={item.avatar ? { backgroundImage: `url(${item.avatar})` } : undefined}
                  >
                    {!item.avatar && (item.initial || item.avatar)}
                  </span>
                  <div>
                    <strong>{item.username}</strong>
                    <span>{item.role === 'SYSTEM' ? 'Lobby system' : 'Suko player'}</span>
                  </div>
                </div>
                <small>{item.role === 'SYSTEM' ? 'Official match lobby messages' : 'Active in the match lobby'}</small>
              </div>
            )}
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} className="chat-form flex gap-2 border-t border-gray-800 p-3">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t.writeMessage}
          aria-label={t.writeMessage}
          className="chat-input min-w-0 flex-1 rounded-lg bg-gray-950 px-3 py-2 text-sm text-white"
        />
        <button type="submit" className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-bold text-gray-950">
          {t.send}
        </button>
      </form>
    </div>
  );
}