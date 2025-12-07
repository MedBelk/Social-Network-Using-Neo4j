'use client';

import { useState, useEffect } from 'react';
import { getCommentsByPost, createComment, replyToComment, Comment } from '../utils/api';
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
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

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
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReplySubmit = async (parentId: string) => {
    if (!userId || !replyContent.trim()) return;
    setLoading(true);
    try {
      await replyToComment({ userId, commentId: parentId, content: replyContent });
      setReplyContent('');
      setReplyingTo(null);
      await fetchComments();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeeMore = () => {
    setVisibleCount(prev => prev + 4);
  };

  // Group comments into a map for O(1) lookup
  const commentMap = new Map<string, Comment[]>();
  const rootComments: Comment[] = [];

  comments.forEach(comment => {
    // Logic for sorting can be done here or later. Currently logic in backend is ASC date.
    if (comment.parentId) {
      if (!commentMap.has(comment.parentId)) {
        commentMap.set(comment.parentId, []);
      }
      commentMap.get(comment.parentId)?.push(comment);
    } else {
      rootComments.push(comment);
    }
  });

  // Display logic: Show last N *root* comments? Or all? 
  // Original logic was slice(-visibleCount) of ALL comments.
  // Let's stick to slicing root comments to keep UI clean, but always show ALL replies to visible roots.

  const visibleRootComments = rootComments.length > 0 ? rootComments.slice(-visibleCount) : [];

  const CommentItem = ({ comment, depth = 0 }: { comment: Comment, depth?: number }) => {
    const replies = commentMap.get(comment.id) || [];
    const isReplying = replyingTo === comment.id;

    return (
      <div className={`mt-2 ${depth > 0 ? 'ml-6 border-l-2 border-gray-200 dark:border-gray-800 pl-3' : ''}`}>
        <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-md text-sm">
          <div className="flex gap-2 items-start">
            <Link href={`/user/${comment.authorId}`} className="font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap">
              {comment.authorName}
            </Link>
            <div className="flex-1">
              <span className="text-gray-800 dark:text-gray-200 break-words">{comment.content}</span>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-xs text-gray-400">{new Date(comment.date).toLocaleDateString()}</p>
                {userId && (
                  <button
                    onClick={() => setReplyingTo(isReplying ? null : comment.id)}
                    className="text-xs text-gray-500 hover:text-blue-500 font-medium"
                  >
                    Reply
                  </button>
                )}
              </div>
            </div>
          </div>

          {isReplying && (
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                autoFocus
                placeholder={`Reply to ${comment.authorName}...`}
                className="flex-1 px-3 py-1 border rounded-md text-xs dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleReplySubmit(comment.id)}
              />
              <Button size="sm" onClick={() => handleReplySubmit(comment.id)} disabled={!replyContent.trim() || loading} className="h-7 text-xs px-2">
                Reply
              </Button>
            </div>
          )}
        </div>

        {/* Render replies recursively */}
        {replies.map(reply => (
          <CommentItem key={reply.id} comment={reply} depth={depth + 1} />
        ))}
      </div>
    );
  };

  return (
    <div className="w-full space-y-4 mt-4 border-t pt-4 border-gray-100 dark:border-gray-800">
      {rootComments.length > visibleCount && (
        <button
          onClick={handleSeeMore}
          className="text-sm text-gray-500 hover:text-blue-500 font-medium pl-1 mb-2"
        >
          View more comments ({rootComments.length - visibleCount} hidden threads)
        </button>
      )}

      <div className="space-y-3">
        {visibleRootComments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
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
