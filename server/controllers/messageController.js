const { runQuery } = require('../db/neo4j');
const { v4: uuidv4 } = require('uuid');

// Send a message
exports.sendMessage = async (req, res) => {
  const { fromUserId, toUserId, content } = req.body;
  
  try {
    const messageId = uuidv4();
    const result = await runQuery(`
      MATCH (from:User {id: $fromUserId}), (to:User {id: $toUserId})
      CREATE (m:Message {
        id: $messageId,
        content: $content,
        createdAt: datetime(),
        read: false
      })
      CREATE (from)-[:SENT]->(m)-[:TO]->(to)
      RETURN m, from, to
    `, { fromUserId, toUserId, content, messageId });
    
    if (result.records.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const message = result.records[0].get('m').properties;
    const from = result.records[0].get('from').properties;
    const to = result.records[0].get('to').properties;
    
    const responseMessage = {
      ...message,
      createdAt: new Date(message.createdAt).toISOString(),
      fromUser: { id: from.id, name: from.name, profilePic: from.profilePic },
      toUser: { id: to.id, name: to.name, profilePic: to.profilePic }
    };

    // Emit socket event to both sender and recipient
    try {
      const socketHandler = require('../socket');
      const io = socketHandler.getIO();
      
      // Send to recipient
      const recipientSocketId = socketHandler.getUserSocket(toUserId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('new_message', responseMessage);
      }
      
      // Send to sender (so they see it in real-time too)
      const senderSocketId = socketHandler.getUserSocket(fromUserId);
      if (senderSocketId) {
        io.to(senderSocketId).emit('new_message', responseMessage);
      }
    } catch (socketErr) {
      console.error('Socket emission error:', socketErr);
    }

    res.status(201).json(responseMessage);
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get all conversations for a user
exports.getConversations = async (req, res) => {
  const { userId } = req.params;
  
  try {
    const result = await runQuery(`
      MATCH (user:User {id: $userId})
      OPTIONAL MATCH (user)-[:SENT|TO]-(m:Message)-[:SENT|TO]-(other:User)
      WHERE other.id <> $userId
      WITH user, other, m
      ORDER BY m.createdAt DESC
      WITH user, other, collect(m) as messages
      WHERE size(messages) > 0
      WITH user, other, messages[0] as lastMessage, messages
      WITH other, lastMessage, 
           size([msg IN messages WHERE msg.read = false AND exists((msg)-[:TO]->(user))]) as unreadCount
      RETURN other, lastMessage, unreadCount
      ORDER BY lastMessage.createdAt DESC
    `, { userId });
    
    const conversations = result.records.map(record => {
      const other = record.get('other').properties;
      const lastMessage = record.get('lastMessage').properties;
      const unreadCount = record.get('unreadCount');
      
      return {
        user: {
          id: other.id,
          name: other.name,
          profilePic: other.profilePic
        },
        lastMessage: {
          id: lastMessage.id,
          content: lastMessage.content,
          createdAt: new Date(lastMessage.createdAt).toISOString(),
          read: lastMessage.read
        },
        unreadCount: typeof unreadCount === 'number' ? unreadCount : (unreadCount?.toNumber ? unreadCount.toNumber() : 0)
      };
    });
    
    res.json(conversations);
  } catch (err) {
    console.error('Get conversations error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Get messages between two users
exports.getMessages = async (req, res) => {
  const { userId, otherUserId } = req.params;
  
  try {
    const result = await runQuery(`
      MATCH (sender:User)-[:SENT]->(m:Message)-[:TO]->(receiver:User)
      WHERE (sender.id = $userId AND receiver.id = $otherUserId) 
         OR (sender.id = $otherUserId AND receiver.id = $userId)
      RETURN m, sender, receiver
      ORDER BY m.createdAt ASC
    `, { userId, otherUserId });
    
    const messages = result.records.map(record => {
      const message = record.get('m').properties;
      const sender = record.get('sender').properties;
      const receiver = record.get('receiver').properties;
      
      return {
        id: message.id,
        content: message.content,
        createdAt: new Date(message.createdAt).toISOString(),
        read: message.read,
        fromUser: {
          id: sender.id,
          name: sender.name,
          profilePic: sender.profilePic
        },
        toUser: {
          id: receiver.id,
          name: receiver.name,
          profilePic: receiver.profilePic
        }
      };
    });
    
    res.json(messages);
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Mark message as read
exports.markAsRead = async (req, res) => {
  const { messageId } = req.params;
  
  try {
    await runQuery(`
      MATCH (m:Message {id: $messageId})
      SET m.read = true
      RETURN m
    `, { messageId });
    
    res.json({ message: 'Message marked as read' });
  } catch (err) {
    console.error('Mark as read error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Mark all messages in a conversation as read
exports.markConversationAsRead = async (req, res) => {
  const { userId, otherUserId } = req.params;
  
  try {
    await runQuery(`
      MATCH (other:User {id: $otherUserId})-[:SENT]->(m:Message)-[:TO]->(user:User {id: $userId})
      SET m.read = true
    `, { userId, otherUserId });
    
    res.json({ message: 'Conversation marked as read' });
  } catch (err) {
    console.error('Mark conversation as read error:', err);
    res.status(500).json({ error: err.message });
  }
};
