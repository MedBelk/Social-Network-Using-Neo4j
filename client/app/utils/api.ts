import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000';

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
}

export interface Comment {
  id: string;
  content: string;
  date: string;
}
// Add these to your existing api.ts file

export interface FollowData {
  followerId: number;
  followeeId: number;
}

export interface LikeData {
  userId: number;
  postId: string;
}

export const createFollow = (data: FollowData) =>
  axios.post(`${API_BASE_URL}/follows`, data);

export const likePost = (data: LikeData) =>
  axios.post(`${API_BASE_URL}/likes`, data);


export const getUsers = () => axios.get<User[]>(`${API_BASE_URL}/users`);
export const getUserPosts = (userId: number) => axios.get<Post[]>(`${API_BASE_URL}/posts/user/${userId}`);
export const createPost = (data: { userId: number; content: string }) => axios.post<Post>(`${API_BASE_URL}/posts`, data);

export const getCommentsByPost = (postId: string) => axios.get<Comment[]>(`${API_BASE_URL}/comments/post/${postId}`);
export const createComment = (data: { userId: number; postId: string; content: string }) => axios.post<Comment>(`${API_BASE_URL}/comments`, data);
