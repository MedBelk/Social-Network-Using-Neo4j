'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUsers, getFollowing, createFollow, User as UserType, getMediaUrl } from '../utils/api';
import { User, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { Button } from './ui/Button';

export default function SuggestedPeople() {
    const { user } = useAuth();
    const [suggestedUsers, setSuggestedUsers] = useState<UserType[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        const fetchData = async () => {
            try {
                const [usersRes, followingRes] = await Promise.all([
                    getUsers(),
                    getFollowing(user.id)
                ]);

                const allUsers = usersRes.data;
                const following = followingRes.data;
                const followingIds = new Set(following.map(u => u.id));

                const filtered = allUsers.filter(u =>
                    u.id !== user.id && !followingIds.has(u.id)
                ).slice(0, 3); // Take top 3

                setSuggestedUsers(filtered);
            } catch (err) {
                console.error('Failed to fetch suggested users:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const handleFollow = async (userId: number) => {
        if (!user) return;
        try {
            await createFollow({ followerId: user.id, followeeId: userId });
            // Remove from list
            setSuggestedUsers(prev => prev.filter(u => u.id !== userId));
        } catch (err) {
            console.error('Failed to follow user:', err);
        }
    };

    if (!user || loading || suggestedUsers.length === 0) return null;

    return (
        <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg p-4 mb-6">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-blue-500" />
                Suggested People
            </h2>

            <div className="space-y-4">
                {suggestedUsers.map((suggestedUser) => (
                    <div key={suggestedUser.id} className="flex items-center justify-between gap-3">
                        <Link
                            href={`/user/${suggestedUser.id}`}
                            className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity"
                        >
                            {suggestedUser.profilePic ? (
                                <img
                                    src={getMediaUrl(suggestedUser.profilePic)}
                                    alt={suggestedUser.name}
                                    className="w-10 h-10 rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                    <User className="w-5 h-5 text-gray-400" />
                                </div>
                            )}
                            <div className="truncate">
                                <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                    {suggestedUser.name}
                                </p>
                                {suggestedUser.city && (
                                    <p className="text-xs text-gray-500 truncate">
                                        {suggestedUser.city}
                                    </p>
                                )}
                            </div>
                        </Link>

                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleFollow(suggestedUser.id)}
                            className="h-8 px-3"
                        >
                            Follow
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}
