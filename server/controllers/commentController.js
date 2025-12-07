const { runQuery } = require('../db/neo4j');
const { v4: uuidv4 } = require('uuid');
const { createNotification } = require('./notificationController');

exports.createComment = async (req, res) => {
  const { userId, postId, content } = req.body;
  try {
    const commentId = uuidv4();
    
    // Get post author to send notification
    const postResult = await runQuery(`
      MATCH (post:Post {id: $postId})<-[:POSTED]-(author:User)
      RETURN author.id as authorId
    `, { postId });
    
    const result = await runQuery(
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
    
    // Create notification for post author (if not commenting on own post)
    if (postResult.records.length > 0) {
      const authorId = postResult.records[0].get('authorId');
      if (authorId !== userId) {
        await createNotification(authorId, 'comment', userId, postId);
      }
    }
    
    res.status(201).json({
      ...comment,
      authorId: user.id,
      authorName: user.name
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.replyToComment = async (req, res) => {
  const { userId, content } = req.body;
  const { commentId: parentId } = req.params;

  try {
    const replyId = uuidv4();

    // Find parent comment and the post it belongs to
    // We attach the reply to the same post so it can be fetched easily
    const result = await runQuery(`
      MATCH (u:User {id: $userId})
      MATCH (parent:Comment {id: $parentId})-[:ON]->(p:Post)
      MATCH (parent)<-[:COMMENTED]-(parentAuthor:User)
      CREATE (c:Comment {id: $replyId, content: $content, date: datetime()})
      CREATE (u)-[:COMMENTED]->(c)
      CREATE (c)-[:REPLY_TO]->(parent)
      CREATE (c)-[:ON]->(p)
      RETURN c, u, p, parentAuthor.id AS parentAuthorId
    `, { userId, parentId, content, replyId });

    if (result.records.length === 0) {
      return res.status(404).json({ error: "User or Parent Comment not found" });
    }

    const reply = result.records[0].get('c').properties;
    const user = result.records[0].get('u').properties;
    const post = result.records[0].get('p').properties;
    const parentAuthorId = result.records[0].get('parentAuthorId');

    // Notify parent comment author if different user
    if (parentAuthorId && parentAuthorId !== userId) {
         await createNotification(parentAuthorId, 'reply', userId, post.id);
    }
    
    res.status(201).json({
        ...reply,
        authorId: user.id,
        authorName: user.name,
        parentId: parentId
    });

  } catch(err) {
      res.status(500).json({ error: err.message });
  }
};

exports.getCommentsByPost = async (req, res) => {
  const postId = req.params.postId;
  try {
    const result = await runQuery(
      `
      MATCH (u:User)-[:COMMENTED]->(c:Comment)-[:ON]->(p:Post {id: $postId})
      OPTIONAL MATCH (c)-[:REPLY_TO]->(parent:Comment)
      RETURN c, u, parent.id AS parentId 
      ORDER BY c.date ASC
      `,
      { postId }
    );
    const comments = result.records.map(record => {
      const comment = record.get('c').properties;
      const user = record.get('u').properties;
      const parentId = record.get('parentId');
      return {
        ...comment,
        date: new Date(comment.date).toISOString(),
        authorId: user.id,
        authorName: user.name,
        parentId: parentId || null 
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
    const result = await runQuery(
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
