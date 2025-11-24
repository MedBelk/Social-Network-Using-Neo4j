const neo4j = require('neo4j-driver');

const driver = neo4j.driver(
  "neo4j+s://f91f87b7.databases.neo4j.io",
  neo4j.auth.basic("neo4j", "lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA")  // Aura password
);

// Safe helper function
async function runQuery(query, params = {}) {
  const session = driver.session();
  try {
    return await session.run(query, params);
  } finally {
    await session.close();
  }
}

module.exports = { driver, runQuery };
