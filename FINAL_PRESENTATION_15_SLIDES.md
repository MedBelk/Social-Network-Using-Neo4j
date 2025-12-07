# Social Network Web App - Presentation Deck (15 Slides)

---

## Slide 1: Title Slide
# Social Graph Network
**A Modern, Real-Time Social Platform Powered by Graph Technology**

**Presented by:** [Your Name]
**Live Demo:** https://reliable-insight-production-3f1a.up.railway.app

---

## Slide 2: The Vision
### Rethinking Social Connections
**The Goal:** Build a scalable, real-time social network that prioritizes relationship data.

**Key Objectives:**
*   **Performance:** Fast relationship queries using graph theory.
*   **Interactivity:** Real-time updates without page refreshes.
*   **Scalability:** Microservices architecture ready for growth.
*   **User Experience:** Modern, responsive interface.

---

## Slide 3: Project Overview
### What We Built
A full-stack web application allowing users to connect, share, and interact instantly.

**Core Capabilities:**
*   📝 **Content Creation:** Post text and images.
*   🤝 **Social Graph:** Follow users and build a network.
*   💬 **Interaction:** Like, comment, and real-time chat.
*   🔔 **Awareness:** Instant notifications and online status.

---

## Slide 4: Technology Stack
### Modern M.E.R.N + Graph Stack

*   **Frontend:** **Next.js 16 (React)**
    *   Server-Side Rendering (SSR) for performance.
    *   Tailwind CSS for responsive design.
*   **Backend:** **Express.js (Node.js)**
    *   RESTful API architecture.
    *   Socket.IO for WebSocket communication.
*   **Database:** **Neo4j AuraDB**
    *   Cloud-managed Graph Database.
*   **Infrastructure:** **Docker & Railway**
    *   Containerized microservices.

---

## Slide 5: System Architecture
### Microservices Design

*(Insert Diagram 1 from DIAGRAMS.md here)*

*   **Client Service (Next.js):** Handles UI/UX and SSR. Connected via REST & WebSocket.
*   **Server Service (Express):** Business logic, Auth, and Socket events.
*   **Data Layer:** Neo4j stores Users, Posts, and Relationships efficiently.
*   **Security:** Enforced via CORS, Secure Cookies, and Sessions.

---

## Slide 6: Why Neo4j? (Graph vs. SQL)
### The Power of Relationships

**The Problem with SQL:**
*   "Friends of Friends" queries require expensive `JOIN` operations (O(n²)).
*   Performance degrades as data grows.

**The Neo4j Solution:**
*   Relationships are first-class citizens.
*   **Pointer Chasing:** Queries are O(1) proportional to the result size, not total data.
*   **Cypher Query:**
    ```cypher
    MATCH (me)-[:FOLLOWS]->(friend)-[:FOLLOWS]->(fof)
    RETURN fof
    ```
    *Simple, readable, and lightning fast.*

---

## Slide 7: Database Schema Design
### Nodes & Relationships

*(Insert Diagram 2 from DIAGRAMS.md here)*

**Nodes (Entities):**
*   `User`: Properties (ID, Username, Email, Bio, Avatar)
*   `Post`: Properties (Content, ImageURL, Timestamp)
*   `Comment`: Properties (Text, Timestamp)

**Relationships (The "Graph"):**
*   `(:User)-[:FOLLOWS]->(:User)`
*   `(:User)-[:POSTED]->(:Post)`
*   `(:User)-[:LIKED]->(:Post)`
*   `(:Comment)-[:ON]->(:Post)`

---

## Slide 8: The "Feed" Algorithm
### How We Show Content

Unlike SQL, we don't query a massive table. We "walk" the graph.

**Global Feed Logic:**
1.  Fetch most recent posts.
2.  Traverse `[:POSTED]` relationships backward to find authors.
3.  Attach `[:LIKED]` and `[:ON]` (Comment) counts dynamically.

**Personalized Feed (Ready for implementation):**
1.  Start at `Current User`.
2.  Traverse `[:FOLLOWS]` relationships to find friends.
3.  Collect `[:POSTED]` posts from *only* those friends.

---

## Slide 9: Real-Time Engine
### Socket.IO Implementation

*(Insert Diagram 3 from DIAGRAMS.md here)*

**Features:**
*   **Instant Messaging:** Messages appear without refreshing.
*   **Live Notifications:** "X liked your post" pops up instantly.
*   **Online Status:** See who is active right now.

**How it works:**
1.  Client connects via WebSocket.
2.  Server maps `UserId` → `SocketId`.
3.  Events (`new_message`, `user_status`) are pushed directly to specific clients.

---

## Slide 10: Security & Authentication
### Securing the App

**Authentication Flow:**
1.  **Registration/Login:** Passwords hashed with `bcrypt`.
2.  **Session:** Server creates a secure `express-session`.
3.  **Cookie:** `connect.sid` sent to client (HttpOnly, Secure).

**Production Challenges:**
*   **Cross-Domain:** Client and Server are on different Railway domains.
*   **Solution:** configured `Access-Control-Allow-Credentials: true`, `SameSite: None`, and `Trust Proxy`.

---

## Slide 11: Deployment Pipeline
### CI/CD with Railway

*(Insert Diagram 4 from DIAGRAMS.md here)*

**Workflow:**
1.  **Code:** Push to GitHub.
2.  **Build:** Railway triggers Docker build.
    *   *Client Dockerfile:* Multi-stage build, optimized standalone output.
    *   *Server Dockerfile:* Alpine Node image, production dependencies.
3.  **Deploy:** Services spin up automatically.
    *   `NEXT_PUBLIC_API_URL` injected at build time.
    *   Secrets (`NEO4J_URI`) injected at runtime.

---

## Slide 12: Technical Challenges Summary
### Obstacles & Solutions

| Challenge | Solution |
| :--- | :--- |
| **Docker Build Context** | Moved Dockerfiles to root, explicit `COPY` paths for Monorepo structure. |
| **Env Variables** | Used `ARG` in Dockerfile to bake `NEXT_PUBLIC_` vars into Next.js build. |
| **CORS Errors** | Configured Server to explicitly allow Client Origin + Credentials. |
| **Graph Complexity** | Designed schema first to ensure efficient Cypher traversals. |

---

## Slide 13: Live Demo
### Walkthrough of Key Features

*(Placeholder for Screenshots or Live Demo)*

1.  **Sign Up:** Creating a "Jane Doe" account.
2.  **Profile:** Uploading a custom avatar.
3.  **feed:** Viewing the global conversation.
4.  **Interaction:** Real-time chat with a secondary user.

---

## Slide 14: Future Roadmap
### What's Next?

1.  **Advanced Search:** Full-text search for users and content.
2.  **Multimedia:** Video posts and Stories.
3.  **Graph Analytics:** "Friend Recommendations" based on mutual connections/interests.
4.  **Mobile App:** React Native port reusing the existing API.

---

## Slide 15: Conclusion
### Summary

*   We successfully built a **scalable, full-stack social network**.
*   **Neo4j** proved superior for handling social data complexity.
*   **Real-time** features create an engaging user experience.
*   **Docker/Railway** ensures professional, automated deployment.

**Thank you!**
*Questions?*
