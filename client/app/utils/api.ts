import axios from 'axios';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

// Helper function to get media URL
// Images are now stored as base64 data URLs in the database
export const getMediaUrl = (path?: string) => {
  if (!path) return '';
  // If it's already a data URL or absolute URL, return as is
  if (path.startsWith('data:') || path.startsWith('http')) return path;
  // Legacy support for file paths (if any old data exists)
  if (path.startsWith('/')) return `${API_BASE_URL}${path}`;
  return `${API_BASE_URL}/${path}`;
};

export interface User {
  id: number;
  name: string;
  email: string;
  age?: number;
  city?: string;
  profilePic?: string;
  coverPhoto?: string;
  bio?: string;
}

export const updateUser = (userId: string, data: Partial<User> | FormData) =>
  api.put<User>(`/users/${userId}`, data);

export interface Post {
  id: string;
  content: string;
  imageUrl?: string;
  date: string;
  authorId: string;
  authorName: string;
  likeCount?: number;
  commentCount?: number;
}

export interface Comment {
  id: string;
  content: string;
  date: string;
  authorId: string;
  authorName: string;
  parentId?: string;
}

export interface FollowData {
  followerId: number | string;
  followeeId: number | string;
}

export interface LikeData {
  userId: number | string;
  postId: string;
}

export const createFollow = (data: FollowData) =>
  api.post('/follows', data);

export const unfollowUser = (data: FollowData) =>
  api.post('/follows/unfollow', data);

export const getMutualFollows = (userId: string | number, targetId: string | number) =>
  api.get<User[]>(`/follows/${userId}/mutual/${targetId}`);

export const getFollowers = (userId: string | number) =>
  api.get<User[]>(`/follows/${userId}/followers`);

export const getFollowing = (userId: string | number) =>
  api.get<User[]>(`/follows/${userId}/following`);

export const likePost = (data: LikeData) =>
  api.post('/likes', data);

export const unlikePost = (data: LikeData) =>
  api.post('/likes/unlike', data);

export const getLikesOnPost = (postId: string) =>
  api.get<User[]>(`/likes/post/${postId}`);

export const getUsers = () => api.get<User[]>('/users');
export const getUserPosts = (userId: string | number) => api.get<Post[]>(`/posts/user/${userId}`);
export const createPost = (data: { userId: number | string; content: string; imageUrl?: string } | FormData) => api.post<Post>('/posts', data);
export const deletePost = (postId: string, userId: number | string) => api.delete(`/posts/${postId}`, { data: { userId } });

export const getCommentsByPost = (postId: string) => api.get<Comment[]>(`/comments/post/${postId}`);
export const createComment = (data: { userId: number | string; postId: string; content: string }) => api.post<Comment>('/comments', data);
export const replyToComment = (data: { userId: number | string; commentId: string; content: string }) => api.post<Comment>(`/comments/${data.commentId}/reply`, { userId: data.userId, content: data.content });

export const getGlobalFeed = () => api.get<Post[]>('/feed/global');

export const getLikesReceived = (userId: string | number) => api.get<{ liker: User; post: Post }[]>(`/likes/user/${userId}/received`);
export const getCommentsReceived = (userId: string | number) => api.get<{ commenter: User; comment: Comment; post: Post }[]>(`/comments/user/${userId}/received`);

export const checkAuth = () => api.get<User>('/auth/me');
export const logoutUser = () => api.post('/auth/logout');

export const searchUsers = (query: string) => api.get<User[]>(`/users/search?query=${encodeURIComponent(query)}`);

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'reply';
  message: string;
  read: boolean;
  createdAt: string;
  fromUser: {
    id: string;
    name: string;
    profilePic?: string;
  } | null;
  post?: {
    id: string;
    content: string;
  } | null;
}

export const getNotifications = (userId: string | number) => api.get<Notification[]>(`/notifications/${userId}`);
export const markNotificationAsRead = (notificationId: string) => api.put(`/notifications/${notificationId}/read`);
export const markAllNotificationsAsRead = (userId: string | number) => api.put(`/notifications/${userId}/read-all`);

export interface Activity {
  type: 'posted' | 'liked' | 'commented';
  actorId: string;
  actorName: string;
  actorProfilePic?: string;
  postId: string;
  postContent: string;
  postAuthor?: string;
  commentContent?: string;
  timestamp: string;
}

export const getActivityFeed = (userId: string | number) => api.get<Activity[]>(`/activity/${userId}`);

export interface Message {
  id: string;
  content: string;
  createdAt: string;
  read: boolean;
  fromUser: {
    id: number;
    name: string;
    profilePic?: string;
  };
  toUser: {
    id: number;
    name: string;
    profilePic?: string;
  };
}

export interface Conversation {
  user: {
    id: number;
    name: string;
    profilePic?: string;
  };
  lastMessage: {
    id: string;
    content: string;
    createdAt: string;
    read: boolean;
  };
  unreadCount: number;
}

export const sendMessage = (fromUserId: string | number, toUserId: string | number, content: string) =>
  api.post('/messages', { fromUserId, toUserId, content });

export const getConversations = (userId: string | number) =>
  api.get<Conversation[]>(`/messages/conversations/${userId}`);

export const getMessages = (userId: string | number, otherUserId: string | number) =>
  api.get<Message[]>(`/messages/${userId}/${otherUserId}`);

export const markConversationAsRead = (userId: string | number, otherUserId: string | number) =>
  api.put(`/messages/conversation/${userId}/${otherUserId}/read`);
