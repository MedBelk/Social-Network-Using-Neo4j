import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
});

export interface User {
  id: number;
  name: string;
  email: string;
  age?: number;
  city?: string;
}

export interface Post {
  id: string;
  content: string;
  date: string;
  authorId: string;
  authorName: string;
}

export interface Comment {
  id: string;
  content: string;
  date: string;
  authorId: string;
  authorName: string;
}
// Add these to your existing api.ts file

export interface FollowData {
  followerId: number | string;
  followeeId: number | string;
}

export interface LikeData {
  userId: number | string;
  postId: string;
}


export const getLikesReceived = (userId: string | number) => api.get<{ liker: User; post: Post }[]>(`/likes/user/${userId}/received`);
export const getCommentsReceived = (userId: string | number) => api.get<{ commenter: User; comment: Comment; post: Post }[]>(`/comments/user/${userId}/received`);

export const checkAuth = () => api.get<User>('/auth/me');
export const logoutUser = () => api.post('/auth/logout');
