FROM  node:22-alpine AS builder

WORKDIR  /FrontEnd

COPY package*.json ./

RUN npm install

COPY  . .

RUN npm run build

FROM nginx:alpine

ENV NGINX_ENVSUBST_FILTER="^API_KEY$"

RUN apk add --no-cache openssl

RUN mkdir -p /etc/nginx/ssl

RUN openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/key.pem \
    -out /etc/nginx/ssl/cert.pem \
    -subj "/C=MA/ST=Rabat/L=Rabat/O=1337/CN=moouhida.42.fr"

COPY  ./nginx.conf /etc/nginx/templates/default.conf.template

COPY  --from=builder  /FrontEnd/dist /usr/share/nginx/html

EXPOSE   80 443

CMD ["nginx", "-g", "daemon off;"]
