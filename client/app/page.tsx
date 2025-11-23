'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getUsers, User } from './utils/api';

function getUserId(id: any): number | string {
  if (typeof id === 'object' && id !== null && 'low' in id) {
    return id.low;
  }
  return id;
}

export default function Home() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    getUsers()
      .then(res => setUsers(res.data))
      .catch(console.error);
  }, []);

  return (
    <div>
      <h2>Users</h2>
      <ul>
        {users.map(user => {
          const userId = getUserId(user.id);
          return (
            <li key={userId}>
              <Link href={`/user/${userId}`}>
                {user.name} ({user.email})
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
