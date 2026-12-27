FROM axllent/mailpit:v1.35.1@sha256:1f1a10999bb1ff72519f4d2693b1e08d878dd90f3beeb6abb5ecf1889f960721 AS smtp-source
FROM scratch AS smtp
COPY --from=smtp-source /mailpit /mailpit
USER 65532:65532
ENTRYPOINT ["/mailpit"]
HEALTHCHECK --interval=15s --start-period=10s CMD ["/mailpit","readyz"]

FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0 AS edge-source
FROM scratch AS edge
COPY --from=edge-source /usr/bin/caddy /usr/bin/caddy
ENV XDG_CONFIG_HOME=/config XDG_DATA_HOME=/data HOME=/root
ENTRYPOINT ["/usr/bin/caddy","run","--config","/etc/caddy/Caddyfile","--adapter","caddyfile"]
