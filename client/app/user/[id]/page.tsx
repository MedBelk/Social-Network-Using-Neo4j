'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { getUserPosts, getCommentsByPost, createComment, Post, Comment } from '../../utils/api';
import CreatePost from './CreatePost';
import FollowUser from './FollowUser';
import LikePost from '../../components/LikePost';

function UserPageContent({ userId, loggedInUserId }: { userId: number; loggedInUserId: number }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const fetchPosts = () => {
    if (!userId) return;
    getUserPosts(userId)
      .then(res => setPosts(res.data))
      .catch(console.error);
  };

  useEffect(() => {
    fetchPosts();
  }, [userId]);

  const loadComments = (postId: string) => {
    getCommentsByPost(postId)
      .then(res => setComments(prev => ({ ...prev, [postId]: res.data })))
      .catch(console.error);
  };

  const handleChange = (postId: string, value: string) => {
    setCommentInputs(prev => ({ ...prev, [postId]: value }));
  };

  const handleSubmit = async (postId: string) => {
    const content = commentInputs[postId];
    if (!content) {
      alert('Comment cannot be empty');
      return;
    }
    await createComment({ userId: loggedInUserId, postId, content });
    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    loadComments(postId);
  };

  return (
    <div>
      <h2>User {userId} Profile</h2>
      <FollowUser userId={loggedInUserId} followeeId={userId} />

      <h3>Create a Post</h3>
      <CreatePost userId={loggedInUserId} onPostCreated={fetchPosts} />

      <h3>Posts</h3>
      {posts.map(post => (
        <div key={post.id} style={{ marginBottom: 20, borderBottom: '1px solid #ccc', paddingBottom: 10 }}>
          <p>{post.content}</p>

          <LikePost userId={loggedInUserId} postId={post.id} />

          <button onClick={() => loadComments(post.id)}>Load Comments</button>
          <div>
            {comments[post.id]?.length ? (
              comments[post.id].map(comment => (
                <p key={comment.id}>{comment.content}</p>
              ))
            ) : (
              <p>No comments yet.</p>
            )}
          </div>

          <input
            type="text"
            placeholder="Add a comment"
            value={commentInputs[post.id] || ''}
            onChange={e => handleChange(post.id, e.target.value)}
          />
          <button onClick={() => handleSubmit(post.id)}>Submit</button>
        </div>
      ))}
    </div>
  );
}

export default function UserPageWrapper() {
  const { userId: loggedInUserId } = useAuth();
  const router = useRouter();
  const params = useParams();
  const userId = Number(params.id);

  useEffect(() => {
    if (!loggedInUserId) {
      router.push('/login');
    }
  }, [loggedInUserId, router]);

  if (!loggedInUserId) return null;

  return <UserPageContent userId={userId} loggedInUserId={loggedInUserId} />;
}
