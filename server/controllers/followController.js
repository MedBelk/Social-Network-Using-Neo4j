const { runQuery } = require('../db/neo4j');
const { createNotification } = require('./notificationController');

exports.createFollow = async (req, res) => {
  const { followerId, followeeId } = req.body;
  try {
    await runQuery(`
      MATCH (follower:User {id: $followerId}), (followee:User {id: $followeeId})
      MERGE (follower)-[:FOLLOWS]->(followee)
    `, { followerId, followeeId });
    
    // Create notification for the followed user
    await createNotification(followeeId, 'follow', followerId);
    
    res.status(201).json({ message: 'Follow created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFollowers = async (req, res) => {
  const userId = req.params.userId;
  try {
    const result = await runQuery(`
      MATCH (follower:User)-[:FOLLOWS]->(user:User {id: $userId})
      RETURN follower
    `, { userId });
    const followers = result.records.map(record => record.get('follower').properties);
    res.json(followers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFollowing = async (req, res) => {
  const userId = req.params.userId;
  try {
    const result = await runQuery(`
      MATCH (user:User {id: $userId})-[:FOLLOWS]->(followee:User)
      RETURN followee
    `, { userId });
    const following = result.records.map(record => record.get('followee').properties);
    res.json(following);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.unfollowUser = async (req, res) => {
  const { followerId, followeeId } = req.body;
  try {
    await runQuery(`
      MATCH (follower:User {id: $followerId})-[r:FOLLOWS]->(followee:User {id: $followeeId})
      DELETE r
    `, { followerId, followeeId });
    res.json({ message: 'Unfollowed successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMutualFollows = async (req, res) => {
  const { userId, targetId } = req.params;
  try {
    // Users that BOTH userId AND targetId follow (Mutual Connections / Friends in common context)
    // Or users that follow BOTH? Usually "mutual friends" means "I follow them, they follow me" OR "We both follow X".
    // User asked for "friends in common". In a directed graph (Twitter style), this usually means "We both follow these people".
    // Let's implement "We both follow X".
    const result = await runQuery(`
      MATCH (user:User {id: $userId})-[:FOLLOWS]->(mutual:User)<-[:FOLLOWS]-(target:User {id: $targetId})
      RETURN mutual
    `, { userId, targetId });
    const mutuals = result.records.map(record => record.get('mutual').properties);
    res.json(mutuals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
