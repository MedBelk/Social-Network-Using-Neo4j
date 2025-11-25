# Messaging System Documentation

## Overview
The messaging system for your social network app is now **fully functional**! This implements Phase 4 of your roadmap: Real-Time & Messaging.

## Features Implemented ✅

### 1. **Direct Messaging (1-on-1 Chat)**
- Private conversations between users
- Real-time message delivery using Socket.IO
- Message history persistence in Neo4j database

### 2. **Real-Time Updates**
- Instant message delivery via WebSockets
- Live online/offline status indicators
- Real-time conversation updates
- Unread message counters

### 3. **Online Status**
- Green dot indicator for online users
- "Online/Offline" status in chat header
- Real-time status updates when users connect/disconnect

### 4. **Conversation Management**
- List of all conversations sorted by most recent
- Unread message badges
- Last message preview
- Automatic conversation creation when messaging new users

## Architecture

### Backend (Neo4j + Socket.IO)

#### Database Schema
```cypher
// Message Node
(:Message {
  id: string,
  content: string,
  createdAt: datetime,
  read: boolean
})

// Relationships
(:User)-[:SENT]->(:Message)-[:TO]->(:User)
```

#### API Endpoints
- `POST /messages` - Send a new message
- `GET /messages/conversations/:userId` - Get all conversations for a user
- `GET /messages/:userId/:otherUserId` - Get messages between two users
- `PUT /messages/conversation/:userId/:otherUserId/read` - Mark conversation as read

#### Socket Events
- `join` - User connects and registers their socket
- `user_status` - Broadcast when user goes online/offline
- `new_message` - Emitted when a new message is sent

### Frontend (Next.js + Socket.IO Client)

#### Key Components
1. **SocketContext** - Manages WebSocket connection and online users
2. **Messages Page** - Main chat interface with conversation list and chat area
3. **Navbar** - Shows unread message count with badge

#### Real-Time Features
- Auto-scroll to latest message
- Optimistic UI updates
- Automatic read receipts
- Live typing indicators (can be added)

## How to Use

### Starting a Conversation

**Method 1: From User Profile**
1. Navigate to any user's profile
2. Click the "Message" button next to the Follow button
3. You'll be redirected to the messages page with that conversation selected

**Method 2: From Messages Page**
1. Click the Messages icon (💬) in the navbar
2. Select an existing conversation from the list
3. Start typing and send messages

### Sending Messages
1. Type your message in the input field at the bottom
2. Press Enter or click the Send button (✈️)
3. Message appears instantly in the chat
4. Recipient receives it in real-time if online

### Reading Messages
- When you open a conversation, all unread messages are automatically marked as read
- The unread badge in the navbar updates in real-time
- Conversations with unread messages appear bold in the list

## Technical Details

### Port Configuration
- **HTTP Server**: Port 5000
- **Socket.IO Server**: Port 5000 (same server)
- **Client**: Port 3000

### Socket Connection Flow
```
1. User logs in
2. SocketContext establishes connection to ws://localhost:5000
3. Client emits 'join' event with userId
4. Server maps userId to socketId
5. Server broadcasts 'user_status' to all clients
6. Client updates online users list
```

### Message Flow
```
1. User types message and clicks send
2. Client calls sendMessage API
3. Server creates Message node in Neo4j
4. Server emits 'new_message' to recipient's socket
5. Both sender and recipient see message instantly
6. Conversation list updates with latest message
```

## Files Modified

### Client
- ✅ `client/app/context/SocketContext.tsx` - Fixed port from 4000 to 5000
- ✅ `client/app/messages/page.tsx` - Already implemented
- ✅ `client/app/utils/api.ts` - Already has message APIs
- ✅ `client/app/components/Navbar.tsx` - Already has message icon with badge

### Server
- ✅ `server/socket/index.js` - Already implemented
- ✅ `server/controllers/messageController.js` - Fixed message format
- ✅ `server/routes/messages.js` - Already implemented
- ✅ `server/index.js` - Already has Socket.IO setup

## Testing the System

### Prerequisites
Both servers must be running:
```bash
# Terminal 1 - Backend
cd server
node index.js

# Terminal 2 - Frontend
cd client
npm run dev
```

### Test Scenario
1. **Open two browser windows** (or use incognito for second user)
2. **Window 1**: Login as User A
3. **Window 2**: Login as User B
4. **Window 1**: Go to User B's profile and click "Message"
5. **Window 1**: Send a message to User B
6. **Window 2**: Should see notification badge update in navbar
7. **Window 2**: Click Messages icon to see the new message
8. **Window 2**: Reply to User A
9. **Window 1**: Should see the reply instantly
10. **Verify**: Online status indicators show green dots

## Known Features

### What Works ✅
- Real-time messaging
- Online/offline status
- Unread message counts
- Message persistence
- Conversation sorting by most recent
- Read receipts
- Auto-scroll to latest message
- Profile integration (Message button)

### Future Enhancements (Optional)
- Typing indicators ("User is typing...")
- Message reactions (emoji)
- Image/file sharing in messages
- Group chats
- Message search
- Delete messages
- Edit messages
- Voice/video calls

## Troubleshooting

### Messages not appearing in real-time
- Check that both servers are running
- Verify Socket.IO connection in browser console
- Ensure user is logged in

### "User offline" when they should be online
- Refresh the page
- Check Socket.IO connection
- Verify the user actually logged in

### Unread count not updating
- Check that socket listeners are set up in Navbar
- Verify the 'new_message' event is being emitted
- Check browser console for errors

## Database Queries

### View all messages in Neo4j
```cypher
MATCH (m:Message)
RETURN m
ORDER BY m.createdAt DESC
```

### View messages between two users
```cypher
MATCH (u1:User {id: "user1Id"})-[:SENT|TO]-(m:Message)-[:SENT|TO]-(u2:User {id: "user2Id"})
RETURN u1.name, m.content, m.createdAt, u2.name
ORDER BY m.createdAt ASC
```

### Count unread messages for a user
```cypher
MATCH (sender:User)-[:SENT]->(m:Message)-[:TO]->(receiver:User {id: "userId"})
WHERE m.read = false
RETURN count(m) as unreadCount
```

## Conclusion

Your messaging system is **fully operational**! You've successfully completed Phase 4 of your roadmap. The system provides:

- ✅ Direct Messaging (Chat)
- ✅ Real-time Updates
- ✅ Online Status

Next phases you can work on:
- **Phase 2**: Profile Pictures, Cover Photos, Rich Media Posts
- **Phase 3**: Enhanced Discovery & Engagement features
- **Phase 5**: Groups, Events, Saved Posts

The foundation is solid and ready for production use! 🚀
