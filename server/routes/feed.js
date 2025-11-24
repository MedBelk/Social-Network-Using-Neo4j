const express = require('express');
const router = express.Router();
const { runQuery } = require('../db/neo4j');

// GET /feed/global
router.get('/global', async (req, res) => {
  try {
    const result = await runQuery(
      `
      MATCH (user:User)-[:POSTED]->(post:Post)
      RETURN post, user
      ORDER BY post.date DESC
      `
    );

    const feedPosts = result.records.map(record => {
      const post = record.get('post').properties;
      const user = record.get('user').properties;
      return {
        id: post.id,
        content: post.content,
        imageUrl: post.imageUrl,
        date: new Date(post.date).toISOString(),
        authorId: user.id.toString(),
        authorName: user.name,
      };
    });

    res.json(feedPosts);
  } catch (err) {
    console.error('Global feed fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch global feed' });
  }
});

// GET /feed/:userId
router.get('/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    const result = await runQuery(
      `
      MATCH (user:User {id: $userId})-[:FOLLOWS]->(followed:User)-[:POSTED]->(post:Post)
      RETURN post, followed
      ORDER BY post.date DESC
      `,
      { userId }
    );

    const feedPosts = result.records.map(record => {
      const post = record.get('post').properties;
      const followed = record.get('followed').properties;
      return {
        id: post.id,
        content: post.content,
        imageUrl: post.imageUrl,
        date: new Date(post.date).toISOString(),
        authorId: followed.id.toString(),
        authorName: followed.name,
      };
    });

    res.json(feedPosts);
  } catch (err) {
    console.error('User feed fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch user feed' });
  }
});

module.exports = router;
