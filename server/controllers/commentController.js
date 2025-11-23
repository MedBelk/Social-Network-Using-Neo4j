const neo4j = require('../db/neo4j');
const { v4: uuidv4 } = require('uuid');

exports.createComment = async (req, res) => {
  const { userId, postId, content } = req.body;
  try {
    const commentId = uuidv4();
    const result = await neo4j.run(
      `
      MATCH (u:User {id: $userId}), (p:Post {id: $postId})
      CREATE (c:Comment {id: $commentId, content: $content, date: date()})
      CREATE (u)-[:COMMENTED]->(c)
      CREATE (c)-[:ON]->(p)
      RETURN c
      `,
      { userId, postId, content, commentId }
    );
    if (result.records.length === 0) {
  return res.status(404).json({ error: "User or Post not found" });
}
    res.status(201).json(result.records[0].get('c').properties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCommentsByPost = async (req, res) => {
  const postId = req.params.postId;
  try {
    const result = await neo4j.run(
      `
      MATCH (c:Comment)-[:ON]->(p:Post {id: $postId})<-[:COMMENTED]-(u:User)
      RETURN c, u ORDER BY c.date ASC
      `,
      { postId }
    );
    const comments = result.records.map(record => ({
      comment: record.get('c').properties,
      user: record.get('u').properties
    }));
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
