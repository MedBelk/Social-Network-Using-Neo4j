const express = require('express');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const { runQuery } = require('../db/neo4j');
const router = express.Router();

const { v4: uuidv4 } = require('uuid');

// Session middleware is now global in index.js

router.post('/register', async (req, res) => {
  const { name, email, password, age, city, profilePic, coverPhoto, bio } = req.body;
  try {
    // Check if user already exists
    const existing = await runQuery(
      `MATCH (u:User {email: $email}) RETURN u`,
      { email }
    );
    
    if (existing.records.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = uuidv4();
    
    await runQuery(
      `CREATE (u:User {
        id: $id, 
        name: $name, 
        email: $email, 
        password: $password, 
        age: $age, 
        city: $city,
        profilePic: $profilePic,
        coverPhoto: $coverPhoto,
        bio: $bio
      }) RETURN u`,
      { 
        id, 
        name, 
        email, 
        password: hashedPassword, 
        age, 
        city,
        profilePic: profilePic || null,
        coverPhoto: coverPhoto || null,
        bio: bio || null
      }
    );
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await runQuery(
      `MATCH (u:User {email: $email}) RETURN u`,
      { email }
    );
    if (result.records.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const user = result.records[0].get('u').properties;
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    // Save user ID in session
    req.session.userId = user.id;
    console.log('Login: Session ID:', req.sessionID);
    console.log('Login: User ID set to:', user.id);
    
    // Return user info (excluding password)
    const { password: _, ...userInfo } = user;
    res.json({ message: 'Login successful', user: userInfo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  
  try {
    const result = await runQuery(
      `MATCH (u:User {id: $userId}) RETURN u`,
      { userId: req.session.userId }
    );
    
    if (result.records.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = result.records[0].get('u').properties;
    const { password: _, ...userInfo } = user;
    res.json(userInfo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: err.message });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

module.exports = router;
