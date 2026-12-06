# Serves the static site on $PORT (default 8080). Nothing to build.
FROM python:3.12-alpine
WORKDIR /site
COPY index.html 404.html favicon.svg og.png robots.txt content.js _headers ./
COPY assets ./assets
ENV PORT=8080
EXPOSE 8080
USER nobody
CMD ["sh", "-c", "exec python3 -m http.server ${PORT} --bind 0.0.0.0"]
