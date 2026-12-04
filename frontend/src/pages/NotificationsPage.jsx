import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bell, CheckCheck, Inbox, MessageSquare, Send } from 'lucide-react';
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

function mergeMessages(current, incoming) {
  const messagesById = new Map();
  [...current, ...incoming].forEach((message) => messagesById.set(message.id, message));
  return [...messagesById.values()].sort(
    (first, second) =>
      new Date(first.created_at).getTime() - new Date(second.created_at).getTime()
  );
}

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
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageText, setMessageText] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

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
      setSelectedConvId((currentId) =>
        currentId && list.some((conversation) => Number(conversation.id) === Number(currentId))
          ? currentId
          : list[0]?.id || null
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, []);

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
    if (!selectedConvId || activeTab !== 'messages') {
      setMessagesLoading(false);
      return undefined;
    }

    let cancelled = false;
    setMessages([]);
    setMessagesLoading(true);

    fetchMessages(selectedConvId)
      .then((data) => {
        if (cancelled) return;
        setMessages((current) => mergeMessages(current, data.messages || []));
        loadConversations();
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setMessagesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedConvId, activeTab, loadConversations]);

  useEffect(() => {
    if (activeTab === 'messages') {
      messagesEndRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [messages, activeTab]);

  // Real-time Socket.IO listeners
  useEffect(() => {
    if (!socket) return undefined;

    const onNotif = (notif) => {
      setNotifications((prev) =>
        prev.some((notification) => notification.id === notif.id)
          ? prev
          : [notif, ...prev]
      );
    };
    const onMsg = (msg) => {
      if (msg.conversation_id === selectedConvId) {
        setMessages((prev) => mergeMessages(prev, [msg]));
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
    setError('');
    try {
      const sent = await sendMessage(selectedConvId, messageText.trim());
      setMessages((prev) => mergeMessages(prev, [sent]));
      setMessageText('');
      loadConversations();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  function selectTab(tab) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set('tab', tab);
      return next;
    });
  }

  function selectConversation(conversationId) {
    setError('');
    setSelectedConvId(conversationId);
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set('tab', 'messages');
      next.set('conv', String(conversationId));
      return next;
    });
  }

  const selectedConversation = conversations.find(
    (conversation) => Number(conversation.id) === Number(selectedConvId)
  );
  const selectedContactName =
    selectedConversation?.initiator_id === user?.id
      ? selectedConversation?.recipient_name
      : selectedConversation?.initiator_name;
  const unreadNotifications = notifications.filter((notification) => !notification.is_read).length;

  return (
    <DashboardLayout title="Notifications & Messages">
      <div className="dashboard-page space-y-6">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-900 text-white">
              <Inbox className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-extrabold text-neutral-900">
                Your inbox
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-neutral-600">
                Stay on top of updates and coordinate item returns with your community.
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Inbox views"
            className="inline-flex w-full rounded-xl border border-neutral-200 bg-white p-1 sm:w-auto"
          >
            <button
              type="button"
              aria-pressed={activeTab === 'alerts'}
              onClick={() => selectTab('alerts')}
              className="inbox-tab inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2 sm:flex-none"
            >
              <Bell className="h-3.5 w-3.5" />
              Notifications
              {unreadNotifications > 0 && (
                <span className="rounded-full bg-neutral-200 px-1.5 py-0.5 text-[10px] font-bold text-neutral-900">
                  {unreadNotifications}
                </span>
              )}
            </button>
            <button
              type="button"
              aria-pressed={activeTab === 'messages'}
              onClick={() => selectTab('messages')}
              className="inbox-tab inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2 sm:flex-none"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Messages
              <span className="rounded-full bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold text-neutral-700">
                {conversations.length}
              </span>
            </button>
          </div>
        </header>

        <Alert message={error} />

        {loading ? (
          <div role="status" aria-label="Loading inbox" className="space-y-3">
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-24 animate-pulse rounded-2xl border border-neutral-200 bg-neutral-100"
              />
            ))}
          </div>
        ) : activeTab === 'alerts' ? (
          <section aria-label="Notifications" className="surface-card space-y-5 p-4 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-neutral-900">Recent notifications</h3>
                <p className="mt-1 text-xs text-neutral-600">
                  {notifications.length} {notifications.length === 1 ? 'update' : 'updates'}
                  {unreadNotifications > 0 && ` · ${unreadNotifications} unread`}
                </p>
              </div>
              {unreadNotifications > 0 && (
                <Button variant="secondary" size="sm" onClick={handleMarkAllRead}>
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </Button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="flex flex-col items-center px-4 py-12 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-600">
                  <Bell className="h-5 w-5" />
                </span>
                <p className="mt-4 text-sm font-semibold text-neutral-900">You’re all caught up</p>
                <p className="mt-1 max-w-sm text-sm text-neutral-600">
                  Updates about claims, matches, and messages will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => {
                  const isRead = Boolean(notification.is_read);
                  return (
                    <article
                      key={notification.id}
                      className={`flex min-w-0 gap-3 rounded-2xl border p-4 transition-colors sm:gap-4 ${
                        isRead
                          ? 'border-neutral-200 bg-white'
                          : 'border-neutral-400 bg-neutral-50 shadow-sm'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isRead
                            ? 'bg-neutral-100 text-neutral-600'
                            : 'bg-neutral-900 text-white'
                        }`}
                      >
                        <Bell className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-neutral-900">
                            {notification.title}
                          </h4>
                          {!isRead && <Badge tone="neutral">New</Badge>}
                        </div>
                        <p className="mt-1 break-words text-sm leading-relaxed text-neutral-600">
                          {notification.message}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <time
                            dateTime={notification.created_at}
                            className="text-xs text-neutral-500"
                          >
                            {formatShortDate(notification.created_at)}
                          </time>
                          {!isRead && (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Mark ${notification.title} as read`}
                              onClick={() => handleMarkRead(notification.id)}
                            >
                              Mark read
                            </Button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <div className="grid min-w-0 gap-4 lg:grid-cols-12">
            <section
              aria-label="Conversations"
              className="surface-card min-w-0 p-3 sm:p-4 lg:col-span-4"
            >
              <div className="flex items-center justify-between px-2 py-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600">
                  Conversations
                </h3>
                <span className="text-xs font-semibold text-neutral-500">
                  {conversations.length}
                </span>
              </div>
              {conversations.length === 0 ? (
                <div className="flex flex-col items-center px-4 py-8 text-center">
                  <MessageSquare className="h-5 w-5 text-neutral-500" />
                  <p className="mt-3 text-sm font-semibold text-neutral-900">
                    No conversations yet
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                    Open an item to start coordinating its return.
                  </p>
                </div>
              ) : (
                <div className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1 sm:max-h-72 lg:max-h-[30rem]">
                  {conversations.map((conversation) => {
                    const otherName =
                      conversation.initiator_id === user?.id
                        ? conversation.recipient_name
                        : conversation.initiator_name;
                    const selected =
                      Number(selectedConvId) === Number(conversation.id);

                    return (
                      <button
                        key={conversation.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => selectConversation(conversation.id)}
                        className={`conversation-option dashboard-list-item w-full rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2 ${
                          selected
                            ? 'border-neutral-900 bg-neutral-100'
                            : 'border-neutral-200 bg-white hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex min-w-0 items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-neutral-900">
                            {otherName}
                          </p>
                          {Number(conversation.unread_count) > 0 && (
                            <Badge tone="neutral">{conversation.unread_count}</Badge>
                          )}
                        </div>
                        <p className="mt-1 truncate text-xs font-medium text-neutral-700">
                          {conversation.item_title}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <p className="min-w-0 truncate text-xs text-neutral-500">
                            {conversation.last_message || 'Start the conversation'}
                          </p>
                          {conversation.last_message_at && (
                            <time className="shrink-0 text-[10px] text-neutral-500">
                              {formatShortDate(conversation.last_message_at)}
                            </time>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section
              aria-label="Message thread"
              className="surface-card flex h-[30rem] min-w-0 flex-col overflow-hidden lg:col-span-8"
            >
              {!selectedConvId ? (
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                  <Inbox className="h-6 w-6 text-neutral-500" />
                  <p className="mt-3 text-sm font-semibold text-neutral-900">
                    Choose a conversation
                  </p>
                  <p className="mt-1 text-sm text-neutral-600">
                    Your messages will appear here.
                  </p>
                </div>
              ) : (
                <>
                  <header className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3.5 sm:px-5">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-neutral-900">
                        {selectedContactName || 'Conversation'}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-neutral-600">
                        About {selectedConversation?.item_title || 'this item'}
                      </p>
                    </div>
                    {selectedConversation?.item_type && (
                      <Badge
                        tone={selectedConversation.item_type === 'lost' ? 'lost' : 'found'}
                        className="shrink-0"
                      >
                        {selectedConversation.item_type}
                      </Badge>
                    )}
                  </header>

                  <div
                    role="log"
                    aria-label={`Messages with ${selectedContactName || 'contact'}`}
                    aria-live="polite"
                    className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5"
                  >
                    {messagesLoading ? (
                      <div role="status" aria-label="Loading messages" className="space-y-3">
                        <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-neutral-100" />
                        <div className="ml-auto h-12 w-2/3 animate-pulse rounded-2xl bg-neutral-200" />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                        <MessageSquare className="h-5 w-5 text-neutral-500" />
                        <p className="mt-3 text-sm font-semibold text-neutral-900">
                          Start the conversation
                        </p>
                        <p className="mt-1 text-xs text-neutral-600">
                          Coordinate verification or a safe pickup here.
                        </p>
                      </div>
                    ) : (
                      messages.map((message) => {
                        const mine = message.sender_id === user?.id;
                        return (
                          <div
                            key={message.id}
                            className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`message-bubble max-w-[88%] rounded-2xl px-4 py-2.5 text-sm sm:max-w-[75%] ${
                                mine
                                  ? 'bg-neutral-900 text-white'
                                  : 'border border-neutral-200 bg-neutral-50 text-neutral-900'
                              }`}
                              data-own={mine}
                            >
                              <p className="text-[11px] font-semibold opacity-75">
                                {message.sender_name}
                              </p>
                              <p className="mt-0.5 whitespace-pre-wrap break-words leading-relaxed">
                                {message.body}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  <form
                    onSubmit={handleSendMessage}
                    className="flex shrink-0 items-center gap-2 border-t border-neutral-200 p-3 sm:gap-2.5 sm:p-4"
                  >
                    <label htmlFor="message-input" className="sr-only">
                      Write a message
                    </label>
                    <input
                      id="message-input"
                      type="text"
                      value={messageText}
                      onChange={(event) => setMessageText(event.target.value)}
                      placeholder="Write a message..."
                      className="min-w-0 flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-500 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      aria-label="Send message"
                      disabled={!messageText.trim() || messagesLoading}
                    >
                      <Send className="h-4 w-4" />
                      <span className="hidden sm:inline">Send</span>
                    </Button>
                  </form>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
