# Run ToolShare with Docker

The root `docker-compose.yml` starts MongoDB, the backend API, and the frontend together. Run these commands from the project root:

```sh
docker compose up --build
```

Open the frontend at `http://localhost:5173`. The API is available at `http://localhost:3001/api`, and MongoDB is published on port `27018` for local tools. MongoDB runs as a single-node replica set because the backend uses transactions.

Stop the services with `Ctrl+C`, or run `docker compose down`. The database volume remains in place. To remove it and its data, run `docker compose down --volumes`.

Ports can be changed with `FRONTEND_PORT`, `API_PORT`, and `MONGO_PORT` in the shell or a root `.env` file. Set `JWT_SECRET` in the root `.env` for a non-default development secret.
