# syntax=docker/dockerfile:1

# Next 16 and @oacore/core-ui need Node >= 24.14
FROM node:24-alpine

RUN corepack enable && corepack prepare pnpm@10.14.0 --activate
# No git in the image: skip husky's hook install during `pnpm install`
ENV HUSKY=0

ARG BUILD_TARGET=azure
ARG SENTRY_DSN
ARG NODE_ENV=production
ARG NPM_TOKEN
ARG GA_TRACKING_CODE

ENV SENTRY_DSN=$SENTRY_DSN \
    GA_TRACKING_CODE=$GA_TRACKING_CODE \
    BUILD_TARGET=$BUILD_TARGET

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# @oacore/core-ui comes from GitHub Packages: NPM_TOKEN goes into a temporary .npmrc only
RUN set -eu; \
    test -n "$NPM_TOKEN" || { echo "error: build arg NPM_TOKEN is required for @oacore (GitHub Packages)" >&2; exit 1; }; \
    printf '%s\n' '@oacore:registry=https://npm.pkg.github.com' "//npm.pkg.github.com/:_authToken=${NPM_TOKEN}" > .npmrc; \
    NODE_ENV=development pnpm install --frozen-lockfile; \
    rm -f .npmrc

COPY . .

RUN NODE_ENV=$NODE_ENV pnpm run build

ENV NODE_ENV=$NODE_ENV
EXPOSE 8080
CMD ["node_modules/next/dist/bin/next", "start", "-p", "8080"]
