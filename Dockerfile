FROM node:20-bookworm-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ENV NEXT_PUBLIC_API_URL=/api
RUN npm run build

FROM python:3.12-slim-bookworm
COPY --from=frontend /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend/ backend/
COPY --from=frontend /app/frontend/ frontend/
COPY image*.png ./
COPY start.sh ./
RUN chmod +x start.sh
ENV BACKEND_INTERNAL_URL=http://127.0.0.1:8000
EXPOSE 10000
CMD ["./start.sh"]
