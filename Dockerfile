# One image per app: docker build --build-arg APP=host|remote-vue|remote-react .
FROM node:24-alpine AS build
ARG APP
ARG REMOTE_VUE_URL
ARG REMOTE_REACT_URL
RUN corepack enable
WORKDIR /repo
COPY . .
# --ignore-scripts skips `lefthook install`, which needs a git checkout.
RUN pnpm install --frozen-lockfile --ignore-scripts
RUN pnpm --filter "$APP" build

FROM nginx:stable-alpine
ARG APP
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/$APP/dist /usr/share/nginx/html
