const neo4j = require('../db/neo4j');

exports.createLike = async (req, res) => {
  const { userId, postId } = req.body;
  try {
    await neo4j.run(`
      MATCH (user:User {id: $userId}), (post:Post {id: $postId})
      MERGE (user)-[:LIKED]->(post)
    `, { userId, postId });
    res.status(201).json({ message: 'Post liked successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getLikesOnPost = async (req, res) => {
  const postId = req.params.postId;
  try {
    const result = await neo4j.run(`
      MATCH (user:User)-[:LIKED]->(post:Post {id: $postId})
      RETURN user
    `, { postId });
    const usersWhoLiked = result.records.map(record => record.get('user').properties);
    res.json(usersWhoLiked);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
