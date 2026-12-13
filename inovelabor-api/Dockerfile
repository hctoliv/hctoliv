FROM node:24-alpine
WORKDIR /app
COPY src ./src
ENV NODE_ENV=production NODE_NO_WARNINGS=1
USER node
EXPOSE 3100
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:3100/saude || exit 1
CMD ["node", "src/server.js"]
