

```mermaid

flowchart LR
    %% Direction: Left -> Right
    subgraph Clients
      app[App]
      mobile[Mobile App]
    end

    api[[API]]
    db[(Database)]

    app -->|HTTPS / JSON| api
    mobile -->|HTTPS / JSON| api
    api -->|SQL (Stored Procedures)| db

    %% Optional styling
    classDef apiNode fill:#eef7ff,stroke:#3b82f6,stroke-width:1.5px;
    classDef dbNode fill:#e6ffe6,stroke:#16a34a,stroke-width:1.5px;
    class api apiNode;
    class db dbNode;
```