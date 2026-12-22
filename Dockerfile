# Klient og server bygges i GitHub Actions. Se .github/workflows/deploy-dev.yaml.
FROM cgr.dev/chainguard/static:latest

WORKDIR /app

ARG GIT_COMMIT
ENV TZ="Europe/Oslo"
ENV GIT_COMMIT=$GIT_COMMIT
EXPOSE 3000

COPY client/dist ./dist
COPY server/hotsak-frontend-server .

CMD ["./hotsak-frontend-server"]
