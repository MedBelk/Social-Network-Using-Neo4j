'use client';

import { useEffect, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { createPost, getGlobalFeed, api, Post, getMediaUrl } from './utils/api';
import { Button } from './components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './components/ui/Card';
import Link from 'next/link';
import { Heart, MessageCircle, Send } from 'lucide-react';
import ActivityFeed from './components/ActivityFeed';
import SuggestedPeople from './components/SuggestedPeople'; // Import SuggestedPeople
import LikePost from './components/LikePost';
import CommentSection from './components/CommentSection';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      const res = await getGlobalFeed();
      setPosts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      if (imageFile) {
        const formData = new FormData();
        formData.append('userId', user.id.toString());
        formData.append('content', newPost);
        formData.append('image', imageFile);
        await createPost(formData);
      } else {
        await createPost({ userId: user.id, content: newPost });
      }
      setNewPost('');
      setImageFile(null);
      fetchFeed();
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
                    type="file"
                    accept="image/*"
                    className="w-full p-2 border rounded-md text-sm dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                  <div className="flex justify-end">
                    <Button type="submit" disabled={!newPost.trim() && !imageFile}>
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
                      <img src={getMediaUrl(post.imageUrl)} alt="Post content" className="w-full h-auto object-cover max-h-[500px]" />
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex flex-col items-start gap-4 border-t pt-4">
                  <div className="flex gap-4 w-full">
                    <LikePost userId={user?.id} postId={post.id} initialLikeCount={post.likeCount} />
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      {post.commentCount && post.commentCount > 0 ? `${post.commentCount} Comments` : 'Comment'}
                    </Button>
                  </div>

                  {/* Comments Section */}
                  <CommentSection postId={post.id} userId={user?.id} />
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>


        {/* Activity Feed Sidebar */}
        {user && (
          <div className="space-y-6 lg:block">
            <SuggestedPeople />
            <ActivityFeed />
          </div>
        )}
      </div>
    </div>
  );
}
