const { runQuery } = require('../db/neo4j');
const fs = require('fs').promises;

exports.createUser = async (req, res) => {
  const { id, name, email, age, city } = req.body;
  try {
    const result = await runQuery(`
      CREATE (u:User {id: $id, name: $name, email: $email, age: $age, city: $city})
      RETURN u
    `, { id, name, email, age, city });
    res.status(201).json(result.records[0].get('u').properties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const result = await runQuery('MATCH (u:User) RETURN u LIMIT 20');
    const users = result.records.map(record => record.get('u').properties);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUser = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await runQuery('MATCH (u:User {id: $id}) RETURN u', { id });
    if (result.records.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = result.records[0].get('u').properties;
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const updates = { ...req.body };

  // Convert uploaded files to base64
  if (req.files) {
    try {
      if (req.files.profilePic) {
        const file = req.files.profilePic[0];
        const fileBuffer = await fs.readFile(file.path);
        const base64Image = fileBuffer.toString('base64');
        updates.profilePic = `data:${file.mimetype};base64,${base64Image}`;
        await fs.unlink(file.path); // Delete temp file
      }
      if (req.files.coverPhoto) {
        const file = req.files.coverPhoto[0];
        const fileBuffer = await fs.readFile(file.path);
        const base64Image = fileBuffer.toString('base64');
        updates.coverPhoto = `data:${file.mimetype};base64,${base64Image}`;
        await fs.unlink(file.path); // Delete temp file
      }
    } catch (err) {
      console.error('Error processing images:', err);
      return res.status(500).json({ error: 'Failed to process images' });
    }
  }
  
  try {
    const setClauses = Object.keys(updates)
      .map(key => `u.${key} = $${key}`)
      .join(', ');
    
    const result = await runQuery(
      `MATCH (u:User {id: $id}) SET ${setClauses} RETURN u`,
      { id, ...updates }
    );
    
    if (result.records.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result.records[0].get('u').properties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchUsers = async (req, res) => {
  const { query } = req.query;
  
  if (!query || query.trim().length === 0) {
    return res.json([]);
  }
  
  try {
    const result = await runQuery(`
      MATCH (u:User)
      WHERE toLower(u.name) CONTAINS toLower($query)
      RETURN u
      LIMIT 10
    `, { query: query.trim() });
    
    const users = result.records.map(record => {
      const user = record.get('u').properties;
      const { password: _, ...userInfo } = user;
      
      // Convert Neo4j integers to numbers
      if (userInfo.id && userInfo.id.low !== undefined) {
        userInfo.id = userInfo.id.toNumber();
      }
      if (userInfo.age && userInfo.age.low !== undefined) {
        userInfo.age = userInfo.age.toNumber();
      }
      
      return userInfo;
    });
    
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
