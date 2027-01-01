---
sidebar_position: 2
slug: /install-in-a-fresh-server
---

# Install on a fresh server

A complete, copy-and-paste install of EHM and its services on a new server. It was written and tested on this server:

```txt
Provider: Contabo
Description: Cloud VPS 40 NVMe (no setup)
Disk Space: 250 GB
CPU cores: 12
RAM: 48 GB
OS: Ubuntu 24.04.4 LTS
```

#### 1. Log into SSH terminal

```bash
ssh root@<server-ip>
```

#### 2. Enable user quota

This script is for Contabo's Ubuntu 24.04 images. On other providers, follow [System setup](../ehm/system-setup) instead.

```bash
curl -fsSL https://raw.githubusercontent.com/EpicLabs23/ecp-ehm-free/refs/heads/main/data/ehm/enable_user_quota_contabo_ubuntu_24.sh | bash
```

#### 3. Install NodeJS

Install NVM

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

```bash
source ~/.bashrc
```

```bash
nvm install v24.13.0
```

Close and reopen your terminal to start using nvm.

#### 4. Install PM2

```bash
npm install -g pm2
```

```bash
pm2 startup
```

#### 5. Install static web server

```bash
npm install -g serve
```

#### 6. Nginx installation

```bash
apt update
```

```bash
apt install nginx -y
```

Include configuration directory of EHM accounts' server blocks

Add following line in `/etc/nginx/nginx.conf` file. This should be very last line of `http` block.

```bash
vim /etc/nginx/nginx.conf
```

```bash
.......
.......
http{
    ##
    # Virtual Host Configs
    ##
    ................
    ................
    include /etc/nginx/epiclabs23/*/sites_enabled/*.conf;
}
```

Keep the stock `include /etc/nginx/conf.d/*.conf;` line in the same `http` block. EHM writes its own http-level settings there, including `eh-hash-sizes.conf`:

```nginx
variables_hash_max_size 2048;
variables_hash_bucket_size 128;
server_names_hash_max_size 4096;
server_names_hash_bucket_size 128;
```

nginx's defaults are too small for a server with many accounts. Once the tables fill up, `nginx -t` fails for the whole server and new accounts can't be created (see [Troubleshooting](../reference/troubleshooting.md#account-provisioning-fails-with-nginx--t-failed)). EHM only writes the directives you haven't set yourself. If you'd rather set them in `nginx.conf`, add the four lines above to its `http` block; EHM then leaves them alone. Setting one in both places makes `nginx -t` fail.

Now Restart the nginx service

```bash
service nginx restart
```

Generate self signed certificates to use as default certificate for ECP

Refference Guide: https://www.digitalocean.com/community/tutorials/how-to-create-a-self-signed-ssl-certificate-for-nginx-in-ubuntu

Creating TLS Certificate:

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
            -keyout /etc/ssl/private/nginx-selfsigned.key \
            -out /etc/ssl/certs/nginx-selfsigned.crt \
            -subj "/C=BD/ST=Dhaka/L=Dhaka/O=EpicLabs23/OU=EpicLabs"
```

Create a strong Diffie-Hellman (DH):

```bash
openssl dhparam -out /etc/nginx/dhparam.pem 2048
```

Creating a Configuration Snippet with Strong Encryption Settings

```bash
vim /etc/nginx/snippets/ssl-params.conf
```

File content:

```conf
ssl_protocols TLSv1.3;
ssl_prefer_server_ciphers on;
ssl_dhparam /etc/nginx/dhparam.pem;
ssl_ciphers EECDH+AESGCM:EDH+AESGCM;
ssl_ecdh_curve secp384r1;
ssl_session_timeout  10m;
ssl_session_cache shared:SSL:10m;
ssl_session_tickets off;
ssl_stapling on;
ssl_stapling_verify on;
resolver 8.8.8.8 8.8.4.4 valid=300s;
resolver_timeout 5s;
# Disable strict transport security for now. You can uncomment the following
# line if you understand the implications.
#add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header X-XSS-Protection "1; mode=block";
```

#### 7. Install certbot

```bash
snap install --classic certbot
```

```bash
ln -s /snap/bin/certbot /usr/bin/certbot
```

#### 8. Docker Installation

```bash
apt install apt-transport-https ca-certificates curl software-properties-common
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null
apt update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl status docker
```

Add user to docker group

```bash
usermod -aG docker ${USER}
su - ${USER}
```

#### 9. Install EH Services

Download source codes

```bash
git clone https://github.com/EpicLabs23/eh-services.git /epiclabs23/eh/eh-services
```

Create Docker network

```bash
docker network create eh_network --subnet=172.1.0.0/16
```

Isolate account containers from each other

Every hosting account's container lives on `eh_network`, and a plain Docker bridge network lets any container on it reach any other by IP. Without this, one compromised account's container could reach every sibling account's container directly. These rules go in the `DOCKER-USER` chain — the hook Docker itself provides for operator-added firewall rules, evaluated before Docker's own rules and not wiped out when Docker restarts. `172.1.0.0/27` (`.0`-`.31`) is reserved for shared infrastructure (MariaDB, MongoDB, Postgres, MSSQL, phpMyAdmin, plus headroom); EHM never gives an account an IP inside that block. Traffic between the host (nginx `proxy_pass`, container callbacks to EHM) and a container never passes through this chain, so nothing here needs an exception for that — only container-to-container traffic is affected.

```bash
# Let return traffic through for connections already permitted
iptables -A DOCKER-USER -m state --state ESTABLISHED,RELATED -j ACCEPT

# Allow anything on eh_network to reach the reserved infra block
iptables -A DOCKER-USER -s 172.1.0.0/16 -d 172.1.0.0/27 -j ACCEPT

# Block every other new connection between two addresses on eh_network
# (i.e. sibling account containers reaching each other)
iptables -A DOCKER-USER -s 172.1.0.0/16 -d 172.1.0.0/16 -j DROP
```

Persist these across reboots (Ubuntu has no iptables-persistence installed by default):

```bash
apt-get install -y iptables-persistent   # prompts to save current rules on install
netfilter-persistent save
```

Verify before moving on — from the host, `curl` an account's `local_ip` to confirm nginx can still reach it; from inside one account's container, confirm it can still reach `172.1.0.6` (MariaDB) but a `curl` to a sibling account's `local_ip:2324` now times out. If anything unexpected breaks, `iptables -F DOCKER-USER && netfilter-persistent save` reverts to allow-everything.

#### 10. Install MariaDB

```bash
cd /epiclabs23/eh/eh-services/mariadb
```

Create .env file

```bash
cp .env.sample .env
```

Set Mariadb root password in .env

```bash
vim .env
```

Run the container

```bash
docker compose up -d
```

#### 11. Install PhpMyAdmin

```bash
cd /epiclabs23/eh/eh-services/phpmyadmin
```

Create .env file

```bash
cp .env.sample .env
```

And make changes if required

```bash
vim .env
```

Run the container

```bash
docker compose up -d
```

#### 12. Install Redis

```bash
cd /epiclabs23/eh/eh-services/redis
```

Enable memory overcommit

```bash
sysctl vm.overcommit_memory=1 && echo "vm.overcommit_memory = 1" | tee -a /etc/sysctl.conf && sysctl vm.overcommit_memory
```

Create .env file and set a password. Redis is bound to `127.0.0.1` only (not reachable from outside this server), but `requirepass` is required regardless — the container won't start without it.

```bash
cp .env.sample .env
```

```bash
sed -i "s/^REDIS_PASSWORD=.*/REDIS_PASSWORD=$(openssl rand -hex 32)/" .env
```

Run the container

```bash
docker compose up -d
```

**Important**: `eh-manager install-ehm` (step 17) does not set this for you the way it does the MariaDB root password and Influx token — after that step, manually copy the same value into EHM API's own `.env` (`/epiclabs23/eh/ehm/<version>/ehm-api/.env`, `REDIS_PASSWORD=`) and restart EHM API, or logins/refresh tokens/rate limiting will fail with 500s since EHM won't be able to authenticate to Redis.

```bash
cat /epiclabs23/eh/eh-services/redis/.env  # copy this value
vim /epiclabs23/eh/ehm/<version>/ehm-api/.env  # paste it into REDIS_PASSWORD=
cd /epiclabs23/eh/ehm/<version>/ehm-api
pm2 restart ecosystem.config.js
```

#### 13. Install InfluxDB

InfluxDB stores container CPU/memory/network history for EHM's charts. This step is optional — EHM works without it, but historical metrics graphs and time-series queries require it. The container must be named `influxdb` — `eh-manager install-ehm`/`update-ehm` (step 17) exec into it by that name to create the admin token.

```bash
cd /epiclabs23/eh/eh-services/influxdb
```

The image runs as a non-root user (`influxdb3`, uid `1500`), but Docker creates bind-mounted host directories as `root` on first run. Fix ownership before starting the container, or it crash-loops with `PermissionDenied` trying to write its catalog:

```bash
sudo mkdir -p data plugins
sudo chown -R 1500:1500 data plugins
```

Run the container

```bash
docker compose up -d
```

That's it for this step — leave the database/token creation to `eh-manager`. When you get to step 17 (`eh-manager install-ehm`), it will prompt **"Enable InfluxDB metrics history?"**; answer yes (or pass `--influx true`) and it creates the admin token and writes `INFLUX_METRICS_ENABLED=true` + `INFLUXDB_TOKEN` into EHM API's `.env` for you. The `ecp_metrics` database itself is created automatically on first write, so it does not need to be created up front. If you skip this step entirely, just answer no (or omit `--influx`) at that prompt and EHM runs without Influx.

#### 14. Install EH-Manager

```bash
git clone https://github.com/EpicLabs23/eh-manager.git /epiclabs23/eh/eh-manager
```

```bash
cd /epiclabs23/eh/eh-manager
```

```bash
npm install
```

```bash
npm link
```

Replace nginx's "Welcome to nginx!" page for domains that point here but have no site yet (and stop HTTPS showing another site's content). See [Default page for unconfigured domains](../ehm/default-page).

```bash
eh-manager nginx-default-page
```

#### 15. Prepare domains

- Decide the domain name you want use to access EHM.
- Point the domain to this server IP.

#### 16. Optional services

Install any of these now if you plan to offer them. Each page ends with the `.env` values to copy into EHM API after step 17.

- [PostgreSQL](../eh-services/install-postgresql) and [pgAdmin](../eh-services/install-pgadmin)
- [MSSQL](../eh-services/install-mssql)
- [MongoDB](../eh-services/install-mongodb)

For backups through storage.bd, install a verified `restic` binary now: [Install restic](../ehm/host-backup.md#install-restic).

#### 17. Install EHM

```bash
eh-manager install-ehm
```

#### 18. Enable https for ehm url

Replace `<your-ehm-domain>` below with the domain you pointed at this server in step 15.

Make sure the domain points to this server.

Create a bare server block for the domain first — certbot's nginx plugin needs an existing `server_name` match on port 80 to insert the ACME challenge into:

```bash
vim /etc/nginx/conf.d/<your-ehm-domain>.conf
```

```conf
server {
    listen 80;
    server_name <your-ehm-domain>;
}
```

```bash
nginx -t && service nginx reload
```

Request the certificate

```bash
certbot certonly --nginx -m <your-email> --agree-tos --no-eff-email -d <your-ehm-domain>
```

This issues the certificate to `/etc/letsencrypt/live/<your-ehm-domain>/{fullchain.pem,privkey.pem}`. Now replace the file's contents with the final config: redirect `80` to `443`, and terminate SSL for both the UI (`2325`) and the API/websocket (`2326`) behind a single domain, using the `/api` path prefix for API traffic:

```bash
vim /etc/nginx/conf.d/<your-ehm-domain>.conf
```

```conf
server {
    listen 80;
    server_name <your-ehm-domain>;

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl;
    server_name <your-ehm-domain>;

    ssl_certificate /etc/letsencrypt/live/<your-ehm-domain>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/<your-ehm-domain>/privkey.pem;
    include /etc/nginx/snippets/ssl-params.conf;

    client_max_body_size 1024M;

    # EHM API websocket (events gateway)
    location /socket.io/ {
        proxy_pass http://127.0.0.1:2326;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # EHM API
    location /api/ {
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_pass http://127.0.0.1:2326/;
    }

    # EHM UI
    location / {
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_pass http://127.0.0.1:2325;
    }
}
```

```bash
nginx -t && service nginx reload
```

Now point EHM at its public URL. Set `EHM_API_PUBLIC_URL=https://<your-ehm-domain>/api` in `/epiclabs23/eh/ehm/<version>/ehm-api/.env`, then:

```bash
cd /epiclabs23/eh/ehm/<version>/ehm-api
pm2 restart ecosystem.config.js
```

Why this matters: [Enable HTTPS for EHM](../ehm/enable-https#update-ehm_api_public_url).

#### 19. Create first Admin user

```bash
node /epiclabs23/eh/ehm/<version>/ehm-api/prisma/create-admin.mjs
```

#### 20. Configure EHM admin panel

Sign in at `https://<your-ehm-domain>`, then:

1. **System > Config > General Settings**: set the server's **Public IP**.
2. **System > Config > Epic DNS Settings**: enter the **Epic DNS Server**, **Client ID**, **Client Secret**, **Nameserver 1** and **Nameserver 2**. Required: without them, creating an account or adding a domain fails. [Ask Epic Labs 23](https://ehm23.com/contact) if you don't have them.
3. **System > Config > Email Settings**: SMTP details, so EHM can send account and alert emails.
4. **System > Config > Docker Images**: check that images are listed. EHM loads them by itself when it first starts (2.1.3 and later). If the list is empty, click **Load Image List**: accounts can't be created without it.
5. **Package > Create Package**: create at least one package.
6. Optional: [storage.bd backups](../ehm/storage-bd-setup), [Git integrations](../ehm/git-integrations-setup), [resource monitoring](../ehm/resource-monitoring).

#### 21. Host Benchmark dependencies (optional)

Powers the on-demand host benchmark under Resource Monitor -> Benchmark in EHM (CPU, memory, and disk I/O tests used to detect an oversold/noisy-neighbor host). Can be installed anytime, including skipped entirely — those specific tests just show as "not installed" and the rest of EHM is unaffected.

```bash
apt update
apt install -y sysbench fio
```

#### 22. Deny host shell access for hosting accounts

See [Deny host shell access](../ehm/deny-host-shell-access) for why this is needed.

```bash
cp -a /etc/ssh/sshd_config /etc/ssh/sshd_config.bak.$(date +%Y%m%d%H%M%S)
echo "DenyGroups ecp-accounts" | tee -a /etc/ssh/sshd_config
sshd -t && { systemctl reload sshd || systemctl reload ssh; }
```
