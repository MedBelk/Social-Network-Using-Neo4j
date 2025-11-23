'use client';

import { useState } from 'react';
import { createFollow } from '../../utils/api';

interface FollowUserProps {
  userId: number; // current logged-in user ID
  followeeId: number; // user to follow
}

export default function FollowUser({ userId, followeeId }: FollowUserProps) {
  const [loading, setLoading] = useState(false);

  const handleFollow = async () => {
    setLoading(true);
    await createFollow({ followerId: userId, followeeId });
    setLoading(false);
    alert('Followed successfully!');
  };

  return (
    <button onClick={handleFollow} disabled={loading}>
      {loading ? 'Following...' : 'Follow'}
    </button>
  );
}
