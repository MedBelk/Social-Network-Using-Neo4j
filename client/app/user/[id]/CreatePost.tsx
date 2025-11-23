'use client';

import { useState } from 'react';
import { createPost } from '../../utils/api';

interface CreatePostProps {
  userId: number;
  onPostCreated: () => void;
}

export default function CreatePost({ userId, onPostCreated }: CreatePostProps) {
  const [content, setContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return alert('Post content cannot be empty');
    await createPost({ userId, content });
    setContent('');
    onPostCreated();
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '1rem' }}>
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="What's on your mind?"
        rows={3}
        style={{ width: '100%', resize: 'vertical' }}
      />
      <button type="submit" style={{ marginTop: '0.5rem' }}>
        Post
      </button>
    </form>
  );
}
