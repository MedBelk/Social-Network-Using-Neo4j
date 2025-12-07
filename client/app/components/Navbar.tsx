'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Button } from './ui/Button';
import { LogOut, LogIn, UserPlus, User, Search, Bell, MessageCircle } from 'lucide-react';
import { searchUsers, User as UserType, getNotifications, markNotificationAsRead, Notification, getConversations, getMediaUrl } from '../utils/api';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Mobile search state
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Messages state
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const timer = setTimeout(() => {
        searchUsers(searchQuery)
          .then(res => {
            setSearchResults(res.data);
            setShowResults(true);
          })
          .catch(console.error);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  }, [searchQuery]);

  // Fetch notifications on mount
  useEffect(() => {
    if (!user) return;

    const fetchNotifications = () => {
      getNotifications(user.id)
        .then(res => setNotifications(res.data))
        .catch(console.error);
    };

    fetchNotifications();
  }, [user]);

  // Fetch unread messages count
  useEffect(() => {
    if (!user) return;

    const fetchUnreadCount = () => {
      getConversations(user.id)
        .then(res => {
          const totalUnread = res.data.reduce((sum, conv) => sum + conv.unreadCount, 0);
          setUnreadMessagesCount(totalUnread);
        })
        .catch(console.error);
    };

    fetchUnreadCount();
  }, [user]);

  // Socket listeners
  useEffect(() => {
    if (socket && user) {
      socket.on('new_notification', (notification: Notification) => {
        setNotifications(prev => [notification, ...prev]);
      });

      socket.on('new_message', (message: any) => {
        if (message.fromUser.id !== user.id) {
          setUnreadMessagesCount(prev => prev + 1);
        }
      });

      return () => {
        socket.off('new_notification');
        socket.off('new_message');
      };
    }
  }, [socket, user]);

  const handleUserClick = (userId: number) => {
    setSearchQuery('');
    setShowResults(false);
    setShowMobileSearch(false);
    router.push(`/user/${userId}`);
  };

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read
    if (!notification.read) {
      await markNotificationAsRead(notification.id);
      setNotifications(prev => prev.map(n => n.id === notification.id ? { ...n, read: true } : n));
    }

    // Navigate based on type
    if (notification.type === 'follow' && notification.fromUser) {
      router.push(`/user/${notification.fromUser.id}`);
    } else if ((notification.type === 'like' || notification.type === 'comment') && notification.post) {
      if (user) {
        router.push(`/user/${user.id}`);
      }
    }

    setShowNotifications(false);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {showMobileSearch ? (
          <div className="flex items-center h-16 gap-4">
            <Button variant="ghost" size="sm" onClick={() => setShowMobileSearch(false)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
            </Button>
            <div className="flex-1 relative" ref={searchRef}>
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full pl-4 pr-10 py-2 border rounded-full text-sm dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {showResults && searchResults.length > 0 && (
                <div className="absolute top-full mt-2 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-96 overflow-y-auto z-50">
                  {searchResults.map((result) => (
                    <button
                      key={result.id}
                      onClick={() => handleUserClick(result.id)}
                      className="w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 last:border-b-0 text-left"
                    >
                      {result.profilePic ? (
                        <img src={result.profilePic} alt={result.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          <User className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{result.name}</p>
                        {result.city && <p className="text-sm text-gray-500">{result.city}</p>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Mersoul
            </Link>

            {/* Desktop Search Bar */}
            <div className="hidden md:block flex-1 max-w-md mx-8 relative" ref={searchRef}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery && setShowResults(true)}
                  className="w-full pl-10 pr-4 py-2 border rounded-full text-sm dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Search Results Dropdown */}
              {showResults && searchResults.length > 0 && (
                <div className="absolute top-full mt-2 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-96 overflow-y-auto">
                  {searchResults.map((result) => (
                    <button
                      key={result.id}
                      onClick={() => handleUserClick(result.id)}
                      className="w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 last:border-b-0 text-left"
                    >
                      {result.profilePic ? (
                        <img src={result.profilePic} alt={result.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          <User className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{result.name}</p>
                        {result.city && <p className="text-sm text-gray-500">{result.city}</p>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 md:gap-4">
              {/* Mobile Search Icon */}
              <button
                className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                onClick={() => setShowMobileSearch(true)}
              >
                <Search className="w-5 h-5" />
              </button>

              {user ? (
                <>
                  {/* Messages Icon */}
                  <Link href="/messages" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                    <MessageCircle className="w-5 h-5" />
                    {unreadMessagesCount > 0 && (
                      <span className="absolute top-0 right-0 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                        {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                      </span>
                    )}
                  </Link>

                  {/* Notifications Bell */}
                  <div className="relative" ref={notificationsRef}>
                    <button
                      onClick={() => {
                        if (!showNotifications && notifications.length > 0) {
                          // Mark all as read locally when opening
                          const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
                          setNotifications(updatedNotifications);
                        }
                        setShowNotifications(!showNotifications);
                      }}
                      className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>

                    {/* Notifications Dropdown */}
                    {showNotifications && (
                      <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-96 overflow-y-auto">
                        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                          <h3 className="font-semibold">Notifications</h3>
                        </div>
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-gray-500">No notifications yet</div>
                        ) : (
                          notifications.map((notification) => (
                            <button
                              key={notification.id}
                              onClick={() => handleNotificationClick(notification)}
                              className={`w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-start gap-3 border-b border-gray-100 dark:border-gray-800 last:border-b-0 text-left ${!notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                                }`}
                            >
                              {notification.fromUser?.profilePic ? (
                                <img src={getMediaUrl(notification.fromUser.profilePic)} alt={notification.fromUser.name} className="w-10 h-10 rounded-full object-cover mt-1" />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mt-1">
                                  <User className="w-5 h-5 text-gray-400" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm">
                                  <span className="font-semibold">{notification.fromUser?.name}</span>{' '}
                                  <span className="text-gray-600 dark:text-gray-400">{notification.message}</span>
                                </p>
                                {notification.post && (
                                  <p className="text-xs text-gray-500 mt-1 truncate">"{notification.post.content}"</p>
                                )}
                                <p className="text-xs text-gray-400 mt-1">
                                  {new Date(notification.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                              )}
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  <Link href={`/user/${user.id}`} className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 px-3 py-2 rounded-full transition-colors">
                    {user.profilePic ? (
                      <img src={user.profilePic} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <User className="w-4 h-4 text-gray-500" />
                      </div>
                    )}
                    <span className="font-medium hidden md:block">{user.name}</span>
                  </Link>
                  <Button variant="ghost" size="sm" onClick={logout}>
                    <LogOut className="w-5 h-5" />
                  </Button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link href="/login">
                    <Button variant="ghost" size="sm">
                      <LogIn className="w-4 h-4 md:mr-2" /> <span className="hidden md:inline">Login</span>
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button size="sm">
                      <UserPlus className="w-4 h-4 md:mr-2" /> <span className="hidden md:inline">Register</span>
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
