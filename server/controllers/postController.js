const { runQuery } = require('../db/neo4j');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs').promises;

exports.createPost = async (req, res) => {
  const { userId, content } = req.body;
  let imageUrl = req.body.imageUrl;
  
  // If file is uploaded, convert to base64
  if (req.file) {
    try {
      const fileBuffer = await fs.readFile(req.file.path);
      const base64Image = fileBuffer.toString('base64');
      const mimeType = req.file.mimetype;
      imageUrl = `data:${mimeType};base64,${base64Image}`;
      
      // Delete the temporary file after converting to base64
      await fs.unlink(req.file.path);
    } catch (err) {
      console.error('Error processing image:', err);
      return res.status(500).json({ error: 'Failed to process image' });
    }
  }
  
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
      OPTIONAL MATCH (p)<-[:LIKED]-(l:User)
      OPTIONAL MATCH (p)<-[:ON]-(c:Comment)
      RETURN p, u, count(DISTINCT l) as likeCount, count(DISTINCT c) as commentCount
      ORDER BY p.date DESC
    `, { userId });
    
    const posts = result.records.map(record => {
      const post = record.get('p').properties;
      const user = record.get('u').properties;
      const likeCount = record.get('likeCount').toNumber();
      const commentCount = record.get('commentCount').toNumber();

      return {
        ...post,
        date: new Date(post.date).toISOString(),
        authorId: user.id,
        authorName: user.name,
        likeCount,
        commentCount
      };
    });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deletePost = async (req, res) => {
  const { postId } = req.params;
  const { userId } = req.body;
  
  try {
    // First verify that the user owns this post
    const ownerCheck = await runQuery(`
      MATCH (u:User {id: $userId})-[:POSTED]->(p:Post {id: $postId})
      RETURN p
    `, { userId, postId });
    
    if (ownerCheck.records.length === 0) {
      return res.status(403).json({ error: 'You can only delete your own posts' });
    }
    
    // Delete the post and all its relationships
    await runQuery(`
      MATCH (p:Post {id: $postId})
      OPTIONAL MATCH (p)<-[r]-()
      DELETE r, p
    `, { postId });
    
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
