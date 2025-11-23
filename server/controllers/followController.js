const neo4j = require('../db/neo4j');

exports.createFollow = async (req, res) => {
  const { followerId, followeeId } = req.body;
  try {
    await neo4j.run(`
      MATCH (follower:User {id: $followerId}), (followee:User {id: $followeeId})
      MERGE (follower)-[:FOLLOWS]->(followee)
    `, { followerId, followeeId });
    res.status(201).json({ message: 'Follow created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getFollowers = async (req, res) => {
  const userId = req.params.userId;
  try {
    const result = await neo4j.run(`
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
    const result = await neo4j.run(`
      MATCH (user:User {id: $userId})-[:FOLLOWS]->(followee:User)
      RETURN followee
    `, { userId });
    const following = result.records.map(record => record.get('followee').properties);
    res.json(following);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
