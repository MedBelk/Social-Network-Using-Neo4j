'use client';

import { useState, useEffect } from 'react';
import { getCommentsByPost, createComment, Comment } from '../utils/api';
import { Button } from './ui/Button';
import Link from 'next/link';

interface CommentSectionProps {
  postId: string;
  userId?: number;
}

export default function CommentSection({ postId, userId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [visibleCount, setVisibleCount] = useState(4);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      const res = await getCommentsByPost(postId);
      setComments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async () => {
    if (!userId || !newComment.trim()) return;
    setLoading(true);
    try {
      await createComment({ userId, postId, content: newComment });
      setNewComment('');
      await fetchComments();
      // Optionally increase visible count to ensure the new comment is seen if it was hidden?
      // But since we show the *latest*, and the new one is the latest, it will be shown automatically
      // unless visibleCount is 0 (which is not).
      // However, it might push an older comment out of view. This is expected behavior for "latest 4".
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeeMore = () => {
    setVisibleCount(prev => prev + 4);
  };

  // If comments are sorted Oldest -> Newest (ASC), then the last ones are the latest.
  // slice(-N) gets the last N.
  const visibleComments = comments.length > 0 ? comments.slice(-visibleCount) : [];

  return (
    <div className="w-full space-y-4 mt-4 border-t pt-4 border-gray-100 dark:border-gray-800">
      {comments.length > visibleCount && (
        <button 
          onClick={handleSeeMore}
          className="text-sm text-gray-500 hover:text-blue-500 font-medium pl-1 mb-2"
        >
          View more comments ({comments.length - visibleCount} hidden)
        </button>
      )}

      <div className="space-y-3">
        {visibleComments.map((comment) => (
          <div key={comment.id} className="bg-gray-50 dark:bg-gray-900 p-3 rounded-md text-sm">
            <div className="flex gap-2">
              <Link href={`/user/${comment.authorId}`} className="font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap">
                {comment.authorName}
              </Link>
              <span className="text-gray-800 dark:text-gray-200 break-words flex-1">{comment.content}</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">{new Date(comment.date).toLocaleDateString()}</p>
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-gray-400 italic">No comments yet.</p>
        )}
      </div>

      {userId && (
        <div className="flex gap-2 mt-2">
          <input
            type="text"
            placeholder="Write a comment..."
            className="flex-1 px-3 py-2 border rounded-md text-sm dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCommentSubmit()}
          />
          <Button size="sm" onClick={handleCommentSubmit} disabled={!newComment.trim() || loading}>
            {loading ? '...' : 'Send'}
          </Button>
        </div>
      )}
    </div>
  );
}
