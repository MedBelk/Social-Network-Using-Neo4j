'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { getConversations, getMessages, sendMessage, markConversationAsRead, Conversation, Message, api } from '../utils/api';
import { User, Send, Circle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useSearchParams } from 'next/navigation';

export default function MessagesPage() {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const searchParams = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial load and polling for conversations (fallback)
  useEffect(() => {
    if (!user) return;

    const fetchConversations = async () => {
      try {
        const res = await getConversations(user.id);
        setConversations(res.data);

        // Check for query param to select user
        const userIdParam = searchParams.get('user');
        if (userIdParam && !selectedConversation) {
          const targetConv = res.data.find(c => c.user.id.toString() === userIdParam);
          if (targetConv) {
            handleSelectConversation(targetConv);
          } else {
            // Handle new conversation case - fetch user details and create temp conversation
            try {
              const usersRes = await api.get('/users');
              const targetUser = usersRes.data.find((u: any) => u.id.toString() === userIdParam);

              if (targetUser) {
                // Create a temporary conversation object
                const tempConversation: Conversation = {
                  user: {
                    id: targetUser.id,
                    name: targetUser.name,
                    profilePic: targetUser.profilePic
                  },
                  lastMessage: {
                    id: '',
                    content: '',
                    createdAt: new Date().toISOString(),
                    read: true
                  },
                  unreadCount: 0
                };
                setSelectedConversation(tempConversation);
              }
            } catch (err) {
              console.error('Failed to fetch user details:', err);
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
      }
    };

    fetchConversations();
    const interval = setInterval(fetchConversations, 30000); // Poll less frequently
    return () => clearInterval(interval);
  }, [user, searchParams]);

  // Fetch messages when conversation selected
  useEffect(() => {
    if (!user || !selectedConversation) return;

    const fetchMessages = () => {
      getMessages(user.id, selectedConversation.user.id)
        .then(res => {
          console.log('Raw messages from API:', res.data);
          console.log('Number of messages received:', res.data.length);

          // Filter out any invalid messages
          const validMessages = res.data.filter((msg: Message) => {
            const isValid = msg.fromUser && msg.toUser;
            if (!isValid) {
              console.log('Invalid message filtered out:', msg);
            }
            return isValid;
          });

          console.log('Valid messages after filter:', validMessages);
          console.log('Number of valid messages:', validMessages.length);
          setMessages(validMessages);
        })
        .catch(console.error);
    };

    fetchMessages();

    // Mark conversation as read
    markConversationAsRead(user.id, selectedConversation.user.id)
      .then(() => {
        // Update local conversation state to read
        setConversations(prev => prev.map(c =>
          c.user.id === selectedConversation.user.id ? { ...c, unreadCount: 0 } : c
        ));
      })
      .catch(console.error);

  }, [user, selectedConversation]);

  // Socket listener for new messages
  useEffect(() => {
    if (socket && user) {
      console.log('Setting up socket listener for new_message');

      const handleNewMessage = (message: Message) => {
        console.log('Socket received new_message:', message);

        // Validate message has required fields
        if (!message.fromUser || !message.toUser) {
          console.error('Received invalid message:', message);
          return;
        }

        // Helper to compare IDs safely
        const isSameId = (id1: string | number, id2: string | number) =>
          String(id1) === String(id2);

        const currentUserId = String(user.id);
        const fromUserId = String(message.fromUser.id);
        const toUserId = String(message.toUser.id);

        // If message belongs to current conversation, add it (if not already present)
        if (selectedConversation) {
          const selectedUserId = String(selectedConversation.user.id);

          if (isSameId(fromUserId, selectedUserId) || isSameId(toUserId, selectedUserId)) {
            console.log('Message belongs to current conversation, adding to list');
            setMessages(prev => {
              // Check if message already exists to prevent duplicates
              if (prev.some(m => String(m.id) === String(message.id))) {
                console.log('Duplicate message ignored');
                return prev;
              }
              return [...prev, message];
            });

            // Mark as read immediately if looking at it and it's from the other user
            if (isSameId(fromUserId, selectedUserId)) {
              markConversationAsRead(user.id, selectedConversation.user.id);
            }
          }
        }

        // Update conversations list (move to top, update last message)
        setConversations(prev => {
          const otherUserId = isSameId(fromUserId, currentUserId) ? toUserId : fromUserId;
          const existingIndex = prev.findIndex(c => isSameId(c.user.id, otherUserId));

          console.log(`Updating conversation for user ${otherUserId}, found at index ${existingIndex}`);

          let newConversations = [...prev];
          if (existingIndex >= 0) {
            const updatedConv = {
              ...newConversations[existingIndex],
              lastMessage: {
                ...newConversations[existingIndex].lastMessage,
                content: message.content,
                createdAt: message.createdAt,
                read: message.read
              },
              unreadCount: (!isSameId(fromUserId, currentUserId) && (!selectedConversation || !isSameId(selectedConversation.user.id, otherUserId)))
                ? newConversations[existingIndex].unreadCount + 1
                : 0
            };
            newConversations.splice(existingIndex, 1);
            newConversations.unshift(updatedConv);
          } else {
            // New conversation, would need to fetch user details or refetch all
            console.log('New conversation started, refetching all conversations');
            getConversations(user.id).then(res => setConversations(res.data));
          }
          return newConversations;
        });
      };

      socket.on('new_message', handleNewMessage);

      return () => {
        socket.off('new_message', handleNewMessage);
      };
    }
  }, [socket, user, selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedConversation || !newMessage.trim()) return;

    try {
      const res = await sendMessage(user.id, selectedConversation.user.id, newMessage);
      console.log('Send message response:', res.data);

      // Don't add message locally - the socket event will handle it
      // This prevents duplicates and ensures both sender and receiver see the message via socket
      setNewMessage('');

      // Update conversations list (for last message preview)
      setConversations(prev => {
        const existingIndex = prev.findIndex(c => c.user.id === selectedConversation.user.id);
        if (existingIndex >= 0) {
          const updated = {
            ...prev[existingIndex],
            lastMessage: {
              id: res.data.id,
              content: res.data.content,
              createdAt: res.data.createdAt,
              read: res.data.read
            }
          };
          const newArr = [...prev];
          newArr.splice(existingIndex, 1);
          newArr.unshift(updated);
          return newArr;
        } else {
          // Create new conversation entry
          const newConv: Conversation = {
            user: selectedConversation.user,
            lastMessage: {
              id: res.data.id,
              content: res.data.content,
              createdAt: res.data.createdAt,
              read: res.data.read
            },
            unreadCount: 0
          };
          return [newConv, ...prev];
        }
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleSelectConversation = async (conversation: Conversation) => {
    setSelectedConversation(conversation);

    if (user) {
      // Mark as read and update conversation list
      await markConversationAsRead(user.id, conversation.user.id);
      setConversations(prev => prev.map(c =>
        c.user.id === conversation.user.id ? { ...c, unreadCount: 0 } : c
      ));
    }
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Card className="p-6 text-center">
          <p>Please log in to view messages</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-120px)]">
        {/* Conversations List */}
        <div className={`md:col-span-1 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden flex flex-col ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold">Messages</h2>
          </div>
          <div className="overflow-y-auto flex-1">
            {conversations.length === 0 ? (
              <p className="p-4 text-gray-500 text-center">No conversations yet</p>
            ) : (
              conversations.map(conv => (
                <button
                  key={conv.user.id}
                  onClick={() => handleSelectConversation(conv)}
                  className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-800 border-b border-gray-100 dark:border-gray-800 transition-colors ${selectedConversation?.user.id === conv.user.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                >
                  <div className="relative">
                    {conv.user.profilePic ? (
                      <img src={conv.user.profilePic} alt={conv.user.name} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <User className="w-6 h-6 text-gray-500" />
                      </div>
                    )}
                    {onlineUsers.has(conv.user.id.toString()) && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full"></span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex justify-between items-baseline">
                      <h3 className="font-semibold truncate">{conv.user.name}</h3>
                      <span className="text-xs text-gray-400">
                        {new Date(conv.lastMessage.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'font-bold text-gray-900 dark:text-white' : 'text-gray-500'}`}>
                      {conv.lastMessage.content}
                    </p>
                  </div>
                  {conv.unreadCount > 0 && (
                    <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-xs text-white font-bold">{conv.unreadCount}</span>
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`md:col-span-2 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden flex flex-col ${!selectedConversation ? 'hidden md:flex' : 'flex'}`}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden mr-2 p-1"
                  onClick={() => setSelectedConversation(null)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
                </Button>
                <div className="relative">
                  {selectedConversation.user.profilePic ? (
                    <img src={selectedConversation.user.profilePic} alt={selectedConversation.user.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <User className="w-5 h-5 text-gray-500" />
                    </div>
                  )}
                  {onlineUsers.has(selectedConversation.user.id.toString()) && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-gray-900 rounded-full"></span>
                  )}
                </div>
                <div>
                  <h3 className="font-bold">{selectedConversation.user.name}</h3>
                  {onlineUsers.has(selectedConversation.user.id.toString()) ? (
                    <p className="text-xs text-green-500 font-medium">Online</p>
                  ) : (
                    <p className="text-xs text-gray-500">Offline</p>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900/50">
                {messages.filter(msg => msg.fromUser && msg.toUser).map((msg) => {
                  const isOwn = msg.fromUser.id === user.id;
                  return (
                    <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${isOwn
                          ? 'bg-blue-500 text-white rounded-br-none'
                          : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-bl-none'
                        }`}>
                        <p>{msg.content}</p>
                        <p className={`text-[10px] mt-1 ${isOwn ? 'text-blue-100' : 'text-gray-400'}`}>
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900"
                  />
                  <Button type="submit" disabled={!newMessage.trim()} className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                    <Send className="w-5 h-5" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                <User className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-lg font-medium">Select a conversation</p>
              <p className="text-sm">Choose a user to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
