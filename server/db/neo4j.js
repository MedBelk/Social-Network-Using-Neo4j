const neo4j = require('neo4j-driver');

const driver = neo4j.driver(
  'bolt://localhost:7687',
  neo4j.auth.basic('neo4j', 'bdaminiprojet')
);

// Helper to run queries easily without manually managing sessions in every controller
driver.run = async (query, params) => {
  const session = driver.session();
  try {
    const result = await session.run(query, params);
    return result;
  } finally {
    await session.close();
  }
};

module.exports = driver;
