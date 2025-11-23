const express = require('express');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const neo4j = require('../db/neo4j');
const router = express.Router();

router.use(session({
  secret: 'your-secret',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // change to true in production with HTTPS
}));

router.post('/register', async (req, res) => {
  const { name, email, password, age, city } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await neo4j.run(
      `CREATE (u:User {id: randomUUID(), name: $name, email: $email, password: $password, age: $age, city: $city}) RETURN u`,
      { name, email, password: hashedPassword, age, city }
    );
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await neo4j.run(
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
    res.json({ message: 'Login successful', userId: user.id, name: user.name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Logged out' });
  });
});

module.exports = router;
