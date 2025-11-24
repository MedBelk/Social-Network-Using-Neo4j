const neo4j = require('../db/neo4j');

exports.createUser = async (req, res) => {
  const { id, name, email, age, city } = req.body;
  try {
    const result = await neo4j.run(`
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
    const result = await neo4j.run('MATCH (u:User) RETURN u LIMIT 20');
    const users = result.records.map(record => record.get('u').properties);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUserProfile = async (req, res) => {
  const { userId } = req.params;
  const { name, city, age, profilePic, coverPhoto, bio } = req.body;
  
  // Ensure user can only update their own profile (check session)
  // For now, assuming authMiddleware protects this route and checks session vs userId if needed,
  // or we trust the caller if it's an internal API. 
  // Ideally: if (req.session.userId !== userId) return res.status(403)...
  
  try {
    const result = await neo4j.run(`
      MATCH (u:User {id: $userId})
      SET u.name = COALESCE($name, u.name),
          u.city = COALESCE($city, u.city),
          u.age = COALESCE($age, u.age),
          u.profilePic = COALESCE($profilePic, u.profilePic),
          u.coverPhoto = COALESCE($coverPhoto, u.coverPhoto),
          u.bio = COALESCE($bio, u.bio)
      RETURN u
    `, { userId, name, city, age, profilePic, coverPhoto, bio });
    
    if (result.records.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const user = result.records[0].get('u').properties;
    const { password: _, ...userInfo } = user;
    res.json(userInfo);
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
    const result = await neo4j.run(`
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
