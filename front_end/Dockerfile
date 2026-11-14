FROM  node:22-alpine AS builder

WORKDIR  /FrontEnd

COPY package*.json ./

RUN npm install

COPY  . .

RUN npm run buid

FROM nginx:alpine

RUN apk update && apk add  --no-cashe openssl

RUN mkdir -p /etc/nginx/ssl

RUN  openssl req -x509 -nodes -days 365 -bewkey rsa:2048 \
    -keyout /etc/nginx/ssl/key.pem \
    -out /etc/nginx/ssl/cert.pem \
    -subj "/C=MA/ST=Rabat/L=Rabat/O=1337/CN=localhost"

COPY  ./nginx.conf /etc/nginx/conf.d/default.conf

COPY  --from=builder  /FrontEnd/dist /usr/share/nginx/html

EXPOSE   80 443

CMD [ "nginx" , "-g", "daemon off; "]
