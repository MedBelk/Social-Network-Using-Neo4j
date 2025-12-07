'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { getUserPosts, createFollow, unfollowUser, getLikesReceived, getCommentsReceived, getMutualFollows, getFollowers, getFollowing, Post, Comment, api, User as UserType, getMediaUrl, deletePost } from '../../utils/api';
import { Button } from '../../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { User, Heart, MessageCircle, Calendar, MapPin, Grid, ThumbsUp, UserMinus, UserPlus, Users, Mail, MoreVertical, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import EditProfileModal from '../../components/EditProfileModal';
import LikePost from '../../components/LikePost';
import CommentSection from '../../components/CommentSection';

export default function ProfilePage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const profileId = params.id as string;

  const [activeTab, setActiveTab] = useState<'posts' | 'likes' | 'comments' | 'mutuals'>('posts');
  const [posts, setPosts] = useState<Post[]>([]);
  const [likesReceived, setLikesReceived] = useState<{ liker: any; post: Post }[]>([]);
  const [commentsReceived, setCommentsReceived] = useState<{ commenter: any; comment: Comment; post: Post }[]>([]);
  const [mutuals, setMutuals] = useState<any[]>([]);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [profileUser, setProfileUser] = useState<UserType | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (profileId) {
      // Fetch profile user details
      api.get(`/users`).then(res => {
        const found = res.data.find((u: any) => u.id === profileId);
        if (found) setProfileUser(found);
      });

      fetchPosts();
      fetchStats();
      fetchFollowStats();
      if (user) {
        checkFollowStatus();
        fetchMutuals();
      }
    }
  }, [profileId, user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (openDropdownId && !target.closest('.post-dropdown')) {
        setOpenDropdownId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openDropdownId]);

  const fetchPosts = () => {
    getUserPosts(profileId)
      .then(res => setPosts(res.data))
      .catch(console.error);
  };

  const fetchStats = () => {
    getLikesReceived(profileId).then(res => setLikesReceived(res.data)).catch(console.error);
    getCommentsReceived(profileId).then(res => setCommentsReceived(res.data)).catch(console.error);
  };

  const fetchFollowStats = () => {
    getFollowers(profileId).then(res => setFollowersCount(res.data.length)).catch(console.error);
    getFollowing(profileId).then(res => setFollowingCount(res.data.length)).catch(console.error);
  };

  const fetchMutuals = () => {
    if (!user || user.id.toString() === profileId) return;
    getMutualFollows(user.id, profileId)
      .then(res => setMutuals(res.data))
      .catch(console.error);
  };

  const checkFollowStatus = async () => {
    if (!user || user.id.toString() === profileId) return;
    try {
      const res = await api.get(`/follows/${user.id}/following`);
      const following = res.data.find((u: any) => u.id === profileId);
      setIsFollowing(!!following);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFollowToggle = async () => {
    if (!user) return;
    try {
      if (isFollowing) {
        await unfollowUser({ followerId: user.id, followeeId: profileId });
        setIsFollowing(false);
      } else {
        await createFollow({ followerId: user.id, followeeId: profileId });
        setIsFollowing(true);
      }
      fetchFollowStats(); // Refresh stats after toggle
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!user) return;
    
    if (!confirm('Are you sure you want to delete this post?')) {
      return;
    }
    
    try {
      await deletePost(postId, user.id);
      // Refresh posts after deletion
      fetchPosts();
      setOpenDropdownId(null);
    } catch (err) {
      console.error('Failed to delete post:', err);
      alert('Failed to delete post. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center overflow-hidden">
              {profileUser?.profilePic ? (
                <img
                  src={getMediaUrl(profileUser.profilePic)}
                  alt={profileUser.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-blue-600 dark:text-blue-400" />
              )}
            </div>
            <div className="flex-1 text-center md:text-left space-y-2">
              <h1 className="text-2xl font-bold">{profileUser?.name || posts[0]?.authorName || 'User Profile'}</h1>
              {profileUser?.bio && (
                <p className="text-gray-600 dark:text-gray-300">{profileUser.bio}</p>
              )}
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-500">
                {profileUser?.city && (
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {profileUser.city}</span>
                )}
                <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> Joined 2023</span>
                {mutuals.length > 0 && (
                  <span className="flex items-center gap-1 text-blue-600 font-medium">
                    <Users className="w-4 h-4" /> {mutuals.length} Mutual Connections
                  </span>
                )}
              </div>

              {/* Stats */}
              <div className="flex gap-6 mt-4">
                <div className="text-center">
                  <span className="block font-bold text-lg">{posts.length}</span>
                  <span className="text-xs text-gray-500 uppercase tracking-wide">Posts</span>
                </div>
                <div className="text-center">
                  <span className="block font-bold text-lg">{followersCount}</span>
                  <span className="text-xs text-gray-500 uppercase tracking-wide">Followers</span>
                </div>
                <div className="text-center">
                  <span className="block font-bold text-lg">{followingCount}</span>
                  <span className="text-xs text-gray-500 uppercase tracking-wide">Following</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {user && user.id.toString() === profileId ? (
                <Button onClick={() => setIsEditModalOpen(true)} variant="outline">
                  Edit Profile
                </Button>
              ) : (
                user && (
                  <div className="flex gap-3">
                    <Button
                      onClick={handleFollowToggle}
                      variant={isFollowing ? "outline" : "primary"}
                      className={isFollowing ? "text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300" : ""}
                    >
                      {isFollowing ? (
                        <>
                          <UserMinus className="w-4 h-4 mr-2" /> Unfollow
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4 mr-2" /> Follow
                        </>
                      )}
                    </Button>
                    <Button
                      onClick={() => router.push(`/messages?user=${profileId}`)}
                      variant="outline"
                    >
                      <Mail className="w-4 h-4 mr-2" /> Message
                    </Button>
                  </div>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {profileUser && (
        <EditProfileModal
          user={profileUser}
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={(updated) => {
            setProfileUser(updated);
          }}
        />
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
        <button
          onClick={() => setActiveTab('posts')}
          className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'posts'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
        >
          <Grid className="w-4 h-4" /> Posts
        </button>
        <button
          onClick={() => setActiveTab('likes')}
          className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'likes'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
        >
          <ThumbsUp className="w-4 h-4" /> Likes Received
        </button>
        <button
          onClick={() => setActiveTab('comments')}
          className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'comments'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
        >
          <MessageCircle className="w-4 h-4" /> Comments Received
        </button>
        {mutuals.length > 0 && (
          <button
            onClick={() => setActiveTab('mutuals')}
            className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'mutuals'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
          >
            <Users className="w-4 h-4" /> Mutuals
          </button>
        )}
      </div>

      {/* Content */}
      <div className="space-y-6">
        {activeTab === 'posts' && (
          posts.length > 0 ? (
            posts.map(post => (
              <Card key={post.id}>
                <CardHeader className="relative">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">{new Date(post.date).toLocaleDateString()}</p>
                    {user && user.id.toString() === profileId && (
                      <div className="relative post-dropdown">
                        <button
                          onClick={() => setOpenDropdownId(openDropdownId === post.id ? null : post.id)}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                          aria-label="Post options"
                        >
                          <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                        {openDropdownId === post.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete Post
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p>{post.content}</p>
                  {post.imageUrl && (
                    <div className="mt-4 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800">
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

                  <CommentSection postId={post.id} userId={user?.id} />
                </CardFooter>
              </Card>
            ))
          ) : <p className="text-center text-gray-500 py-8">No posts yet.</p>
        )}

        {activeTab === 'likes' && (
          likesReceived.length > 0 ? (
            likesReceived.map((item, idx) => (
              <Card key={idx}>
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                    <Heart className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="font-medium">
                      <Link href={`/user/${item.liker.id}`} className="font-bold hover:underline">{item.liker.name}</Link> liked your post
                    </p>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-1">"{item.post.content}"</p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : <p className="text-center text-gray-500 py-8">No likes received yet.</p>
        )}

        {activeTab === 'comments' && (
          commentsReceived.length > 0 ? (
            commentsReceived.map((item, idx) => (
              <Card key={idx}>
                <CardContent className="pt-6 flex items-start gap-4">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mt-1">
                    <MessageCircle className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-medium">
                      <Link href={`/user/${item.commenter.id}`} className="font-bold hover:underline">{item.commenter.name}</Link> commented on your post
                    </p>
                    <div className="mt-2 bg-gray-50 dark:bg-gray-900 p-3 rounded-md text-sm">
                      "{item.comment.content}"
                    </div>
                    <p className="text-xs text-gray-400 mt-2">On post: "{item.post.content}"</p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : <p className="text-center text-gray-500 py-8">No comments received yet.</p>
        )}

        {activeTab === 'mutuals' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mutuals.map((mutual) => (
              <Card key={mutual.id}>
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                    {mutual.profilePic ? (
                      <img
                        src={getMediaUrl(mutual.profilePic)}
                        alt={mutual.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <User className="w-6 h-6 text-gray-500" />
                    )}
                  </div>
                  <div>
                    <Link href={`/user/${mutual.id}`} className="font-bold hover:underline block text-lg">
                      {mutual.name}
                    </Link>
                    <p className="text-sm text-gray-500">Mutual Connection</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
