'use client';

import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { createPost, likePost, createComment, getCommentsByPost, getGlobalFeed, api, Post, Comment } from './utils/api';
import { Button } from './components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './components/ui/Card';
import Link from 'next/link';
import { Heart, MessageCircle, Send } from 'lucide-react';
import ActivityFeed from './components/ActivityFeed';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [comments, setComments] = useState<{ [key: string]: Comment[] }>({});
  const [newComment, setNewComment] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      const res = await getGlobalFeed();
      setPosts(res.data);
      // Fetch comments for each post (could be optimized)
      res.data.forEach((post: Post) => fetchComments(post.id));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      const res = await getCommentsByPost(postId);
      setComments(prev => ({ ...prev, [postId]: res.data }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await createPost({ userId: user.id, content: newPost, imageUrl: imageUrl || undefined });
      setNewPost('');
      setImageUrl('');
      fetchFeed();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (postId: string) => {
    if (!user) return;
    try {
      await likePost({ userId: user.id, postId });
      // Ideally update local state or refetch
      alert('Liked!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (postId: string) => {
    if (!user || !newComment[postId]) return;
    try {
      await createComment({ userId: user.id, postId, content: newComment[postId] });
      setNewComment(prev => ({ ...prev, [postId]: '' }));
      fetchComments(postId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-6">
          {user && (
            <Card>
              <CardContent className="pt-6">
                <form onSubmit={handleCreatePost} className="space-y-4">
                  <textarea
                    className="w-full p-3 border rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none dark:bg-gray-900 dark:border-gray-700"
                    placeholder="What's on your mind?"
                    rows={3}
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                  />
                  <input
                    type="url"
                    className="w-full p-2 border rounded-md text-sm dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Image URL (optional)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" disabled={!newPost.trim() && !imageUrl.trim()}>
                      <Send className="w-4 h-4 mr-2" />
                      Post
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="space-y-6">
            {posts.map(post => (
              <Card key={post.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <Link href={`/user/${post.authorId}`} className="font-semibold hover:underline text-lg">
                        {post.authorName}
                      </Link>
                      <p className="text-sm text-gray-500">
                        {new Date(post.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="whitespace-pre-wrap text-gray-800 dark:text-gray-200">{post.content}</p>
                  {post.imageUrl && (
                    <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800">
                      <img src={post.imageUrl} alt="Post content" className="w-full h-auto object-cover max-h-[500px]" />
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex flex-col items-start gap-4 border-t pt-4">
                  <div className="flex gap-4 w-full">
                    <Button variant="ghost" size="sm" onClick={() => handleLike(post.id)}>
                      <Heart className="w-4 h-4 mr-2" />
                      Like
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Comment
                    </Button>
                  </div>
                  
                  {/* Comments Section */}
                  <div className="w-full space-y-4">
                    {comments[post.id]?.map((comment: any) => (
                      <div key={comment.id} className="bg-gray-50 dark:bg-gray-900 p-3 rounded-md text-sm">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">{comment.authorName}: </span>
                        {comment.content}
                      </div>
                    ))}
                    {user && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Write a comment..."
                          className="flex-1 px-3 py-2 border rounded-md text-sm dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={newComment[post.id] || ''}
                          onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                        />
                        <Button size="sm" onClick={() => handleComment(post.id)} disabled={!newComment[post.id]}>
                          Send
                        </Button>
                      </div>
                    )}
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>

        {/* Activity Feed Sidebar */}
        {user && (
          <div className="hidden lg:block">
            <ActivityFeed />
          </div>
        )}
      </div>
    </div>
  );
}
