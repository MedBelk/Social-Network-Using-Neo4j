const { runQuery } = require('../db/neo4j');

const { v4: uuidv4 } = require('uuid');

exports.createPost = async (req, res) => {
  const { userId, content, imageUrl } = req.body;
  try {
    const id = uuidv4();
    const result = await runQuery(`
      MATCH (u:User {id: $userId})
      CREATE (u)-[:POSTED]->(p:Post {id: $id, content: $content, date: datetime(), imageUrl: $imageUrl})
      RETURN p, u
    `, { userId, content, id, imageUrl: imageUrl || null });
    
    const post = result.records[0].get('p').properties;
    const user = result.records[0].get('u').properties;
    
    res.status(201).json({
      ...post,
      date: new Date(post.date).toISOString(),
      authorId: user.id,
      authorName: user.name
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserPosts = async (req, res) => {
  const userId = req.params.userId;
  try {
    const result = await runQuery(`
      MATCH (u:User {id: $userId})-[:POSTED]->(p:Post)
      RETURN p, u ORDER BY p.date DESC
    `, { userId });
    
    const posts = result.records.map(record => {
      const post = record.get('p').properties;
      const user = record.get('u').properties;
      return {
        ...post,
        date: new Date(post.date).toISOString(),
        authorId: user.id,
        authorName: user.name
      };
    });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
