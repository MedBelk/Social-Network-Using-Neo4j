'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getActivityFeed, Activity, getMediaUrl } from '../utils/api';
import { User, Heart, MessageCircle, FileText } from 'lucide-react';
import Link from 'next/link';

export default function ActivityFeed() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    if (!user) return;

    const fetchActivities = () => {
      getActivityFeed(user.id)
        .then(res => setActivities(res.data))
        .catch(console.error);
    };

    fetchActivities();
    // Refresh every 60 seconds
    const interval = setInterval(fetchActivities, 60000);
    return () => clearInterval(interval);
  }, [user]);

  if (!user) return null;

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'posted':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'liked':
        return <Heart className="w-4 h-4 text-red-500" />;
      case 'commented':
        return <MessageCircle className="w-4 h-4 text-green-500" />;
      default:
        return null;
    }
  };

  const getActivityText = (activity: Activity) => {
    switch (activity.type) {
      case 'posted':
        return 'posted';
      case 'liked':
        return `liked ${activity.postAuthor}'s post`;
      case 'commented':
        return `commented on ${activity.postAuthor}'s post`;
      default:
        return '';
    }
  };

  const getTimeAgo = (timestamp: string) => {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffMs = now.getTime() - activityTime.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  return (
    <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg p-4 lg:sticky lg:top-20">
      <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
        <FileText className="w-5 h-5" />
        Recent Activity
      </h2>

      <div className="space-y-3">
        {activities.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">
            No recent activity from people you follow
          </p>
        ) : (
          activities.map((activity, idx) => (
            <Link
              key={idx}
              href={`/user/${activity.actorId}`}
              className="block p-3 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg transition-colors"
            >
              <div className="flex items-start gap-3">
                {activity.actorProfilePic ? (
                  <img
                    src={getMediaUrl(activity.actorProfilePic)}
                    alt={activity.actorName}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-400" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {getActivityIcon(activity.type)}
                    <p className="text-sm">
                      <span className="font-semibold">{activity.actorName}</span>{' '}
                      <span className="text-gray-600 dark:text-gray-400">
                        {getActivityText(activity)}
                      </span>
                    </p>
                  </div>

                  {activity.type === 'posted' && (
                    <p className="text-xs text-gray-500 truncate">
                      "{activity.postContent}"
                    </p>
                  )}

                  {activity.type === 'commented' && activity.commentContent && (
                    <p className="text-xs text-gray-500 truncate">
                      "{activity.commentContent}"
                    </p>
                  )}

                  <p className="text-xs text-gray-400 mt-1">
                    {getTimeAgo(activity.timestamp)}
                  </p>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
