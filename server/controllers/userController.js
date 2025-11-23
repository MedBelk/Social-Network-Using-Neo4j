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
