const neo4j = require('../db/neo4j');
const { v4: uuidv4 } = require('uuid');

exports.createComment = async (req, res) => {
  const { userId, postId, content } = req.body;
  try {
    const commentId = uuidv4();
    const result = await neo4j.run(
      `
      MATCH (u:User {id: $userId}), (p:Post {id: $postId})
      CREATE (c:Comment {id: $commentId, content: $content, date: datetime()})
      CREATE (u)-[:COMMENTED]->(c)
      CREATE (c)-[:ON]->(p)
      RETURN c, u
      `,
      { userId, postId, content, commentId }
    );
    if (result.records.length === 0) {
      return res.status(404).json({ error: "User or Post not found" });
    }
    
    const comment = result.records[0].get('c').properties;
    const user = result.records[0].get('u').properties;
    
    res.status(201).json({
      ...comment,
      authorId: user.id,
      authorName: user.name
    });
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
    const comments = result.records.map(record => {
      const comment = record.get('c').properties;
      const user = record.get('u').properties;
      return {
        ...comment,
        date: new Date(comment.date).toISOString(),
        authorId: user.id,
        authorName: user.name
      };
    });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCommentsReceivedByUser = async (req, res) => {
  const userId = req.params.userId;
  try {
    const result = await neo4j.run(
      `
      MATCH (commenter:User)-[:COMMENTED]->(c:Comment)-[:ON]->(p:Post)<-[:POSTED]-(user:User {id: $userId})
      RETURN commenter, c, p
      ORDER BY c.date DESC
      `,
      { userId }
    );
    const comments = result.records.map(record => ({
      commenter: record.get('commenter').properties,
      comment: record.get('c').properties,
      post: record.get('p').properties
    }));
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
