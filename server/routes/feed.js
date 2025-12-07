const express = require('express');
const router = express.Router();
const { runQuery } = require('../db/neo4j');

// GET /feed/global
router.get('/global', async (req, res) => {
  try {
    const result = await runQuery(
      `
      MATCH (user:User)-[:POSTED]->(post:Post)
      OPTIONAL MATCH (post)<-[:LIKED]-(l:User)
      OPTIONAL MATCH (post)<-[:ON]-(c:Comment)
      RETURN post, user, count(DISTINCT l) as likeCount, count(DISTINCT c) as commentCount
      ORDER BY post.date DESC
      `
    );

    const feedPosts = result.records.map(record => {
      const post = record.get('post').properties;
      const user = record.get('user').properties;
      const likeCount = record.get('likeCount').toNumber();
      const commentCount = record.get('commentCount').toNumber();
      
      return {
        id: post.id,
        content: post.content,
        imageUrl: post.imageUrl,
        date: new Date(post.date).toISOString(),
        authorId: user.id.toString(),
        authorName: user.name,
        likeCount,
        commentCount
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
      OPTIONAL MATCH (post)<-[:LIKED]-(l:User)
      OPTIONAL MATCH (post)<-[:ON]-(c:Comment)
      RETURN post, followed, count(DISTINCT l) as likeCount, count(DISTINCT c) as commentCount
      ORDER BY post.date DESC
      `,
      { userId }
    );

    const feedPosts = result.records.map(record => {
      const post = record.get('post').properties;
      const followed = record.get('followed').properties;
      const likeCount = record.get('likeCount').toNumber();
      const commentCount = record.get('commentCount').toNumber();

      return {
        id: post.id,
        content: post.content,
        imageUrl: post.imageUrl,
        date: new Date(post.date).toISOString(),
        authorId: followed.id.toString(),
        authorName: followed.name,
        likeCount,
        commentCount
      };
    });

    res.json(feedPosts);
  } catch (err) {
    console.error('User feed fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch user feed' });
  }
});

module.exports = router;
