'use client';

import { useState, useEffect } from 'react';
import { likePost, unlikePost, getLikesOnPost } from '../utils/api';
import { Heart } from 'lucide-react';

interface LikePostProps {
  userId?: number;
  postId: string;
  initialLikeCount?: number;
}

export default function LikePost({ userId, postId, initialLikeCount = 0 }: LikePostProps) {
  const [loading, setLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(initialLikeCount);

  useEffect(() => {
    // If we have an initial count, we might trust it, but we still need to know if *we* liked it.
    // Fetching likes to determine 'isLiked' also gives us the accurate count.

    if (!userId) return;

    const checkLikeStatus = async () => {
      try {
        const response = await getLikesOnPost(postId);
        const likes = response.data;
        const userLiked = likes.some((user) => user.id === userId);
        setIsLiked(userLiked);
        setLikeCount(likes.length);
      } catch (error) {
        console.error('Error fetching likes:', error);
      }
    };

    checkLikeStatus();
  }, [postId, userId]);

  const handleLike = async () => {
    if (!userId) {
      alert('Please login to like posts');
      return;
    }
    if (loading) return;
    setLoading(true);

    // Optimistic update
    const prevIsLiked = isLiked;
    const prevCount = likeCount;

    setIsLiked(!prevIsLiked);
    setLikeCount(prevIsLiked ? prevCount - 1 : prevCount + 1);

    try {
      if (prevIsLiked) {
        await unlikePost({ userId, postId });
      } else {
        await likePost({ userId, postId });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      // Revert on error
      setIsLiked(prevIsLiked);
      setLikeCount(prevCount);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      className={`flex items-center gap-2 transition-colors ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
        }`}
    >
      <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
      <span>{likeCount} {likeCount === 1 ? 'Like' : 'Likes'}</span>
    </button>
  );
}
