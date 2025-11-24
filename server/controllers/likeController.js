const { runQuery } = require('../db/neo4j');
const { createNotification } = require('./notificationController');

exports.createLike = async (req, res) => {
  const { userId, postId } = req.body;
  try {
    // Get post author to send notification
    const postResult = await runQuery(`
      MATCH (post:Post {id: $postId})<-[:POSTED]-(author:User)
      RETURN author.id as authorId
    `, { postId });
    
    await runQuery(`
      MATCH (user:User {id: $userId}), (post:Post {id: $postId})
      MERGE (user)-[:LIKED]->(post)
    `, { userId, postId });
    
    // Create notification for post author (if not liking own post)
    if (postResult.records.length > 0) {
      const authorId = postResult.records[0].get('authorId');
      if (authorId !== userId) {
        await createNotification(authorId, 'like', userId, postId);
      }
    }
    
    res.status(201).json({ message: 'Post liked successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getLikesOnPost = async (req, res) => {
  const postId = req.params.postId;
  try {
    const result = await runQuery(`
      MATCH (user:User)-[:LIKED]->(post:Post {id: $postId})
      RETURN user
    `, { postId });
    const usersWhoLiked = result.records.map(record => record.get('user').properties);
    res.json(usersWhoLiked);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getLikesReceivedByUser = async (req, res) => {
  const userId = req.params.userId;
  try {
    const result = await runQuery(`
      MATCH (liker:User)-[:LIKED]->(post:Post)<-[:POSTED]-(user:User {id: $userId})
      RETURN liker, post
      ORDER BY post.date DESC
    `, { userId });
    
    const likes = result.records.map(record => ({
      liker: record.get('liker').properties,
      post: record.get('post').properties
    }));
    res.json(likes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.unlikePost = async (req, res) => {
  const { userId, postId } = req.body;
  try {
    await runQuery(`
      MATCH (user:User {id: $userId})-[r:LIKED]->(post:Post {id: $postId})
      DELETE r
    `, { userId, postId });
    res.json({ message: 'Post unliked successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
