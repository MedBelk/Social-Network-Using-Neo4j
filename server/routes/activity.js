const express = require('express');
const router = express.Router();
const { runQuery } = require('../db/neo4j');

// GET /activity/:userId - Get recent activities from followed users
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  
  try {
    // Get recent posts from followed users
    const postsResult = await runQuery(`
      MATCH (user:User {id: $userId})-[:FOLLOWS]->(followed:User)-[:POSTED]->(post:Post)
      RETURN 'posted' as type, followed.id as actorId, followed.name as actorName, 
             followed.profilePic as actorProfilePic, post.id as postId, 
             post.content as postContent, post.date as timestamp
      ORDER BY post.date DESC
      LIMIT 10
    `, { userId });
    
    // Get recent likes from followed users
    const likesResult = await runQuery(`
      MATCH (user:User {id: $userId})-[:FOLLOWS]->(followed:User)-[:LIKED]->(post:Post)
      MATCH (post)<-[:POSTED]-(author:User)
      RETURN 'liked' as type, followed.id as actorId, followed.name as actorName,
             followed.profilePic as actorProfilePic, post.id as postId,
             post.content as postContent, author.name as postAuthor,
             post.date as timestamp
      ORDER BY post.date DESC
      LIMIT 10
    `, { userId });
    
    // Get recent comments from followed users
    const commentsResult = await runQuery(`
      MATCH (user:User {id: $userId})-[:FOLLOWS]->(followed:User)-[:COMMENTED]->(comment:Comment)-[:ON]->(post:Post)
      MATCH (post)<-[:POSTED]-(author:User)
      RETURN 'commented' as type, followed.id as actorId, followed.name as actorName,
             followed.profilePic as actorProfilePic, comment.content as commentContent,
             post.id as postId, post.content as postContent, author.name as postAuthor,
             comment.date as timestamp
      ORDER BY comment.date DESC
      LIMIT 10
    `, { userId });
    
    // Combine and sort all activities
    const activities = [];
    
    postsResult.records.forEach(record => {
      activities.push({
        type: record.get('type'),
        actorId: record.get('actorId'),
        actorName: record.get('actorName'),
        actorProfilePic: record.get('actorProfilePic'),
        postId: record.get('postId'),
        postContent: record.get('postContent'),
        timestamp: new Date(record.get('timestamp')).toISOString()
      });
    });
    
    likesResult.records.forEach(record => {
      activities.push({
        type: record.get('type'),
        actorId: record.get('actorId'),
        actorName: record.get('actorName'),
        actorProfilePic: record.get('actorProfilePic'),
        postId: record.get('postId'),
        postContent: record.get('postContent'),
        postAuthor: record.get('postAuthor'),
        timestamp: new Date(record.get('timestamp')).toISOString()
      });
    });
    
    commentsResult.records.forEach(record => {
      activities.push({
        type: record.get('type'),
        actorId: record.get('actorId'),
        actorName: record.get('actorName'),
        actorProfilePic: record.get('actorProfilePic'),
        commentContent: record.get('commentContent'),
        postId: record.get('postId'),
        postContent: record.get('postContent'),
        postAuthor: record.get('postAuthor'),
        timestamp: new Date(record.get('timestamp')).toISOString()
      });
    });
    
    // Sort by timestamp descending and limit to 20
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    const limitedActivities = activities.slice(0, 20);
    
    res.json(limitedActivities);
  } catch (err) {
    console.error('Activity feed error:', err);
    res.status(500).json({ error: 'Failed to fetch activity feed' });
  }
});

module.exports = router;
