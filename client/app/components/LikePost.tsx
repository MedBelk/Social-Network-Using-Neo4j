'use client';

import { useState, useEffect } from 'react';
import { likePost, unlikePost, getLikesOnPost } from '../utils/api';
import { Heart } from 'lucide-react';

interface LikePostProps {
  userId?: number;
  postId: string;
}

export default function LikePost({ userId, postId }: LikePostProps) {
  const [loading, setLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (!userId) return;
    
    const checkLikeStatus = async () => {
      try {
        const response = await getLikesOnPost(postId);
        const likes = response.data;
        const userLiked = likes.some((user) => user.id === userId);
        setIsLiked(userLiked);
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
    try {
      if (isLiked) {
        await unlikePost({ userId, postId });
        setIsLiked(false);
      } else {
        await likePost({ userId, postId });
        setIsLiked(true);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      className={`flex items-center gap-2 transition-colors ${
        isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
      }`}
    >
      <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
      {isLiked ? 'Liked' : 'Like'}
    </button>
  );
}
