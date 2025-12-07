const { runQuery } = require('../db/neo4j');
const { v4: uuidv4 } = require('uuid');

// Get all notifications for a user
exports.getNotifications = async (req, res) => {
  const { userId } = req.params;
  
  try {
    const result = await runQuery(`
      MATCH (u:User {id: $userId})-[:RECEIVED]->(n:Notification)
      OPTIONAL MATCH (n)-[:FROM_USER]->(fromUser:User)
      OPTIONAL MATCH (n)-[:ABOUT_POST]->(post:Post)
      RETURN n, fromUser, post
      ORDER BY n.createdAt DESC
      LIMIT 50
    `, { userId });
    
    const notifications = result.records.map(record => {
      const notification = record.get('n').properties;
      const fromUser = record.get('fromUser') ? record.get('fromUser').properties : null;
      const post = record.get('post') ? record.get('post').properties : null;
      
      return {
        ...notification,
        createdAt: new Date(notification.createdAt).toISOString(),
        fromUser: fromUser ? { id: fromUser.id, name: fromUser.name, profilePic: fromUser.profilePic } : null,
        post: post ? { id: post.id, content: post.content } : null
      };
    });
    
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  const { notificationId } = req.params;
  
  try {
    const result = await runQuery(`
      MATCH (n:Notification {id: $notificationId})
      SET n.read = true
      RETURN n
    `, { notificationId });
    
    if (result.records.length === 0) {
      return res.status(404).json({ error: 'Notification not found' });
    }
    
    res.json({ message: 'Notification marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Mark all notifications as read for a user
exports.markAllAsRead = async (req, res) => {
  const { userId } = req.params;
  
  try {
    const result = await runQuery(`
      MATCH (u:User {id: $userId})-[:RECEIVED]->(n:Notification)
      WHERE n.read = false
      SET n.read = true
      RETURN count(n) as updatedCount
    `, { userId });
    
    res.json({ 
      message: 'All notifications marked as read', 
      updatedCount: result.records[0].get('updatedCount').toNumber() 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Helper function to create a notification
exports.createNotification = async (userId, type, fromUserId, postId = null) => {
  const id = uuidv4();
  
  let message = '';
  switch (type) {
    case 'like':
      message = 'liked your post';
      break;
    case 'comment':
      message = 'commented on your post';
      break;
    case 'follow':
      message = 'started following you';
      break;
  }
  
  try {
    let query = `
      MATCH (u:User {id: $userId}), (fromUser:User {id: $fromUserId})
      CREATE (n:Notification {
        id: $id,
        type: $type,
        message: $message,
        read: false,
        createdAt: datetime()
      })
      CREATE (u)-[:RECEIVED]->(n)
      CREATE (n)-[:FROM_USER]->(fromUser)
    `;
    
    const params = { userId, fromUserId, id, type, message };
    
    if (postId) {
      query += `
        WITH n
        MATCH (post:Post {id: $postId})
        CREATE (n)-[:ABOUT_POST]->(post)
      `;
      params.postId = postId;
    }
    
    query += ' RETURN n';
    
    await runQuery(query, params);
    
    // Emit socket event
    try {
      const socketHandler = require('../socket');
      const io = socketHandler.getIO();
      const socketId = socketHandler.getUserSocket(userId);
      
      if (socketId) {
        io.to(socketId).emit('new_notification', {
          id,
          type,
          message,
          read: false,
          createdAt: new Date().toISOString(),
          fromUser: { id: fromUserId }, // Simplified for real-time update
          post: postId ? { id: postId } : null
        });
      }
    } catch (socketErr) {
      console.error('Socket emission error:', socketErr);
    }
  } catch (err) {
    console.error('Error creating notification:', err);
  }
};
