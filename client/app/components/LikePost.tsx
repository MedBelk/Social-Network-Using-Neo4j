'use client';

import { useState } from 'react';
import { likePost } from '../utils/api';

interface LikePostProps {
  userId: number;
  postId: string;
}

export default function LikePost({ userId, postId }: LikePostProps) {
  const [loading, setLoading] = useState(false);

  const handleLike = async () => {
    setLoading(true);
    await likePost({ userId, postId });
    setLoading(false);
    alert('Post liked!');
  };

  return (
    <button onClick={handleLike} disabled={loading}>
      {loading ? 'Liking...' : 'Like'}
    </button>
  );
}
