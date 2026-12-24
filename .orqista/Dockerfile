ARG ORQISTA_GRUPPE
FROM ${ORQISTA_GRUPPE}
USER root
ENV npm_config_cache=/opt/npm-cache
COPY package.json package-lock.json /tmp/lock/
RUN cd /tmp/lock && npm ci --no-audit --no-fund && chmod -R a+rwX /opt/npm-cache && rm -rf /tmp/lock
