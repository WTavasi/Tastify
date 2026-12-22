# Use SQLite for the catalogue

Version one is a small, read-only catalogue of about 60 dishes with no accounts, and the priority is fast loading with little to run. We will use SQLite: it is a single file read by the server itself, so there is no separate database server to host or wait on, while still giving us relational links between dishes, variations, recipes and origins.

## Considered Options

- **PostgreSQL**: also a good fit for the data, but adds a separate service and network round trips that a small read-only catalogue does not need.
- **JSON files**: lightest of all, but filtering and linking would have to be written by hand.

## Consequences

Accounts, uploads and voting would add visitor data that must survive redeploys. Before building them, we need hosting with persistent storage or a move to PostgreSQL.
