const express = require('express');
const router = express.Router();
const driver = require('../db/neo4j'); // renamed for clarity

// GET /feed/global
router.get('/global', async (req, res) => {
  const session = driver.session();

  try {
    const result = await session.run(
      `
      MATCH (user:User)-[:POSTED]->(post:Post)
      RETURN post, user
      ORDER BY post.date DESC
      `
    );

    await session.close();

    const feedPosts = result.records.map(record => {
      const post = record.get('post').properties;
      const user = record.get('user').properties;
      return {
        id: post.id,
        content: post.content,
        imageUrl: post.imageUrl,
        date: new Date(post.date).toISOString(), // Convert Neo4j date to ISO string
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
  const session = driver.session(); // Create session from driver

  try {
    const userId = req.params.userId;

    const result = await session.run(
      `
      MATCH (user:User {id: $userId})-[:FOLLOWS]->(followed:User)-[:POSTED]->(post:Post)
      RETURN post, followed
      ORDER BY post.date DESC
      `,
      { userId }
    );

    // close session before mapping
    await session.close();

    const feedPosts = result.records.map(record => {
      const post = record.get('post').properties;
      const followed = record.get('followed').properties;
      return {
        id: post.id,
        content: post.content,
        imageUrl: post.imageUrl,
        date: new Date(post.date).toISOString(), // Convert Neo4j date to ISO string
        authorId: followed.id.toString(),
        authorName: followed.name,
      };
    });

    res.json(feedPosts);
  } catch (err) {
    console.error('Feed fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch feed' });
  }
});

module.exports = router;
