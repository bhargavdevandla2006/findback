import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, CheckCheck, MessageSquare, Send } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';
import { fetchConversations, fetchMessages, sendMessage } from '../services/conversationService';
import { getApiErrorMessage } from '../services/api';
import { formatShortDate } from '../utilities/formatters';

export default function NotificationsPage() {
  const { user } = useAuth();
  const { socket, setUnreadCount } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') === 'messages' ? 'messages' : 'alerts';
  const selectedConvParam = Number(searchParams.get('conv')) || null;

  const [notifications, setNotifications] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedConvId, setSelectedConvId] = useState(selectedConvParam);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAlerts = useCallback(async () => {
    try {
      const data = await fetchNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, [setUnreadCount]);

  const loadConversations = useCallback(async () => {
    try {
      const list = await fetchConversations();
      setConversations(list);
      if (!selectedConvId && list.length > 0) {
        setSelectedConvId(list[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, [selectedConvId]);

  useEffect(() => {
    setLoading(true);
    Promise.all([loadAlerts(), loadConversations()]).finally(() => setLoading(false));
  }, [loadAlerts, loadConversations]);

  useEffect(() => {
    if (selectedConvParam) {
      setSelectedConvId(selectedConvParam);
    }
  }, [selectedConvParam]);

  useEffect(() => {
    if (!selectedConvId || activeTab !== 'messages') return;
    fetchMessages(selectedConvId)
      .then((data) => setMessages(data.messages || []))
      .catch((err) => setError(getApiErrorMessage(err)));
  }, [selectedConvId, activeTab]);

  // Real-time Socket.IO listeners
  useEffect(() => {
    if (!socket) return undefined;

    const onNotif = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
    };
    const onMsg = (msg) => {
      if (msg.conversation_id === selectedConvId) {
        setMessages((prev) => [...prev, msg]);
      }
      loadConversations();
    };

    socket.on('notification:new', onNotif);
    socket.on('message:new', onMsg);

    return () => {
      socket.off('notification:new', onNotif);
      socket.off('message:new', onMsg);
    };
  }, [socket, selectedConvId, loadConversations]);

  async function handleMarkRead(id) {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!messageText.trim() || !selectedConvId) return;
    try {
      const sent = await sendMessage(selectedConvId, messageText.trim());
      setMessages((prev) => [...prev, sent]);
      setMessageText('');
      loadConversations();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <DashboardLayout title="Notifications & Messages">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Inbox &amp; Real-Time Alerts
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Live updates powered by Socket.IO, PostgreSQL notification history, and direct item chat.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setSearchParams({ tab: 'alerts' })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'alerts' ? 'bg-navy-900 text-white' : 'text-slate-600'
              }`}
            >
              <Bell className="h-3.5 w-3.5" />
              Notifications
            </button>
            <button
              type="button"
              onClick={() => setSearchParams({ tab: 'messages' })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'messages' ? 'bg-navy-900 text-white' : 'text-slate-600'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Messages ({conversations.length})
            </button>
          </div>
        </div>

        <Alert message={error} />

        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        ) : activeTab === 'alerts' ? (
          <div className="surface-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-navy-900">Recent Notifications</h3>
              {notifications.some((n) => !n.is_read) && (
                <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark All Read
                </Button>
              )}
            </div>

            {notifications.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No notifications yet. Claims, matches, and messages will appear here live.
              </p>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                      n.is_read
                        ? 'border-slate-200/70 bg-white'
                        : 'border-brand-200 bg-brand-50/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        {!n.is_read && <Badge tone="found">New</Badge>}
                        <p className="text-sm font-bold text-navy-900">{n.title}</p>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                      <p className="mt-1 text-xs text-slate-400">{formatShortDate(n.created_at)}</p>
                    </div>
                    {!n.is_read && (
                      <Button variant="ghost" size="sm" onClick={() => handleMarkRead(n.id)}>
                        Mark Read
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Conversation list */}
            <div className="surface-card p-4 lg:col-span-4 space-y-2">
              <h3 className="px-2 py-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                Conversations
              </h3>
              {conversations.length === 0 ? (
                <p className="p-4 text-sm text-slate-500">
                  No active conversations. Open any item to start messaging.
                </p>
              ) : (
                conversations.map((conv) => {
                  const otherName =
                    conv.initiator_id === user?.id ? conv.recipient_name : conv.initiator_name;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => setSelectedConvId(conv.id)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        selectedConvId === conv.id
                          ? 'border-brand-500 bg-brand-50/70'
                          : 'border-slate-200/70 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-navy-900">{otherName}</p>
                        {Number(conv.unread_count) > 0 && (
                          <Badge tone="found">{conv.unread_count}</Badge>
                        )}
                      </div>
                      <p className="truncate text-xs font-medium text-brand-700">
                        {conv.item_title}
                      </p>
                      {conv.last_message && (
                        <p className="mt-1 truncate text-xs text-slate-500">{conv.last_message}</p>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {/* Active thread */}
            <div className="surface-card flex h-[30rem] flex-col lg:col-span-8">
              {!selectedConvId ? (
                <div className="flex flex-1 items-center justify-center p-6 text-sm text-slate-500">
                  Select a conversation to view messages.
                </div>
              ) : (
                <>
                  <div className="flex-1 space-y-3 overflow-y-auto p-5">
                    {messages.length === 0 ? (
                      <p className="text-center text-sm text-slate-400">
                        Say hello to coordinate item verification or pickup.
                      </p>
                    ) : (
                      messages.map((msg) => {
                        const mine = msg.sender_id === user?.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-md rounded-2xl px-4 py-2.5 text-sm ${
                                mine
                                  ? 'bg-navy-900 text-white'
                                  : 'border border-slate-200 bg-slate-50 text-navy-900'
                              }`}
                            >
                              <p className="text-[11px] font-semibold opacity-75">
                                {msg.sender_name}
                              </p>
                              <p className="mt-0.5">{msg.body}</p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2.5 border-t border-slate-200 p-4"
                  >
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Write a message..."
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                    />
                    <Button type="submit" variant="primary" size="sm">
                      <Send className="h-4 w-4" />
                      Send
                    </Button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
