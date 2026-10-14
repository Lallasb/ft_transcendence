FROM  node:18-alpine AS builder

WORKDIR /IT

COPY  package*.json ./

RUN  npm  install

COPY . .

RUN  npm run  build 

FROM  nginx:alpine

RUN  apk update && apk add  --n-cashe openssl

RUN  mkdir -p /etc/nginx/ssl

RUN  openssl req  -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/key.pem \
    -out /etc/nginx/ssl/cert.pem \
    -subj "/C=MA/ST=Rabat/L=Rabat/O=1337/CN=localhost"

COPY    ./nginx.conf  /etc/nginx/conf.d/default.conf

COPY   ./nginx/ssl/     /etc/nginx/ssl/

COPY   --from=builder  /app/dist /usr/share/nginx/html

EXPOSE  443

CMD ["nginx","-g","deamon off;"]