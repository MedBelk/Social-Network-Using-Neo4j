const neo4j = require('neo4j-driver');

const driver = neo4j.driver(
  process.env.NEO4J_URI || "neo4j+s://f91f87b7.databases.neo4j.io",
  neo4j.auth.basic(
    process.env.NEO4J_USERNAME || "neo4j", 
    process.env.NEO4J_PASSWORD || "lTqnab7sQx1ejwIPPFshlNm4vDa2f6IwcwjG9GigwdA"
  )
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
