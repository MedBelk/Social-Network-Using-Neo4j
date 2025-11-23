const neo4j = require('../db/neo4j');

exports.createPost = async (req, res) => {
  const { userId, content } = req.body;
  try {
    const result = await neo4j.run(`
      MATCH (u:User {id: $userId})
      CREATE (u)-[:POSTED]->(p:Post {id: randomUUID(), content: $content, date: date()})
      RETURN p
    `, { userId, content });
    res.status(201).json(result.records[0].get('p').properties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserPosts = async (req, res) => {
  const userId = req.params.userId;
  try {
    const result = await neo4j.run(`
      MATCH (:User {id: $userId})-[:POSTED]->(p:Post)
      RETURN p ORDER BY p.date DESC
    `, { userId });
    const posts = result.records.map(record => record.get('p').properties);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
