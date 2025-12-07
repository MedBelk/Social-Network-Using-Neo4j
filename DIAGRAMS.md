# Diagrams for Presentation

You can render these diagrams using [Mermaid Live Editor](https://mermaid.live/) or any Markdown viewer that supports Mermaid.

## 1. Architecture Diagram (Slide 4)

```mermaid
graph TD
    subgraph Client_Side [Client Side]
        Client[Next.js Application]
        style Client fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    end

    subgraph Server_Side [Server Side]
        Server[Express.js Server]
        style Server fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
    end

    subgraph Database [Database]
        Neo4j[(Neo4j AuraDB)]
        style Neo4j fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    end

    Client -- HTTPS / REST API --> Server
    Client -- WebSocket / Socket.IO --> Server
    Server -- Bolt Protocol --> Neo4j

    linkStyle 0 stroke:#01579b,stroke-width:2px
    linkStyle 1 stroke:#01579b,stroke-width:2px
    linkStyle 2 stroke:#2e7d32,stroke-width:2px
```

## 2. Graph Database Schema (Slide 7/8)

```mermaid
graph LR
    User((User))
    Post[Post]
    Comment[Comment]

    User -- FOLLOWS --> User
    User -- POSTED --> Post
    User -- LIKED --> Post
    User -- COMMENTED --> Post
    Comment -- ON --> Post

    style User fill:#bbdefb,stroke:#1976d2,stroke-width:2px,shape:circle
    style Post fill:#c8e6c9,stroke:#388e3c,stroke-width:2px,shape:rect
    style Comment fill:#ffccbc,stroke:#d84315,stroke-width:2px,shape:rect
```

## 3. Real-Time Flow (Slide 10)

```mermaid
sequenceDiagram
    participant UserA as User A (Client)
    participant Server
    participant UserB as User B (Client)

    Note over UserA, UserB: Real-Time Messaging Flow

    UserA->>Server: socket.emit('send_message', "Hello!")
    activate Server
    Server->>Server: Process Message & Saveto DB
    Server-->>UserB: socket.emit('new_message', "Hello!")
    deactivate Server
    
    UserB->>Server: socket.emit('read_receipt')
    Server-->>UserA: socket.emit('message_read')
```

## 4. Deployment Pipeline (Slide 11)

```mermaid
flowchart LR
    Dev[Developer] -->|Git Push| Repo[GitHub Repo]
    Repo -->|Trigger| Railway[Railway.app]
    
    subgraph Build_Process
        Railway -->|Build| DockerClient[Docker Build (Client)]
        Railway -->|Build| DockerServer[Docker Build (Server)]
    end
    
    subgraph Deploy
        DockerClient -->|Deploy| ServiceClient[Client Service]
        DockerServer -->|Deploy| ServiceServer[Server Service]
    end
    
    ServiceServer -.->|Connect| Neo4j[(Neo4j Aura)]
    ServiceClient -.->|API Call| ServiceServer

    style Dev fill:#f5f5f5,stroke:#333
    style Railway fill:#f3e5f5,stroke:#7b1fa2
    style ServiceClient fill:#e3f2fd,stroke:#1565c0
    style ServiceServer fill:#e8f5e9,stroke:#2e7d32
```
