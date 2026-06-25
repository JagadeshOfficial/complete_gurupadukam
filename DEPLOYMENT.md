# Gurupadukam E-Commerce Platform - Hostinger Production Deployment Guide

This document provides a highly secure, step-by-step production blueprint to deploy the full-stack **Gurupadukam** platform on **Hostinger**. It covers DNS mapping, SFTP upload, SQLite file-lock persistence, environment variables configuration, and Nginx reverse proxying.

---

## 1. Domain & DNS Configuration (Preparation)

Before uploading code, point your domain (`gurupadukam.com`) to your Hostinger server:
1. Log in to your domain registrar (e.g., Hostinger DNS, GoDaddy, Namecheap).
2. Go to **DNS Zone Editor** and configure the following records:
   - **A Record**: Host `@` pointing to your Hostinger VPS IP address (e.g., `109.106.x.x`). Set TTL to `3600`.
   - **CNAME Record**: Host `www` pointing to `gurupadukam.com`.
3. Allow 15-30 minutes for DNS propagation worldwide.

---

## 2. Option A: Deploying on Hostinger KVM VPS (Recommended)

A KVM VPS runs standard Linux (Ubuntu/Debian) where both Vite (Frontend static assets) and Express (Backend server) are hosted securely together.

### Step 1: Secure Server Initial Access
1. Open your terminal or powershell and log in as root via SSH:
   ```bash
   ssh root@your_vps_ip
   ```
2. Instantly update the operating system packages:
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```
3. Install Node.js (v20 LTS recommended):
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs build-essential curl git unzip
   ```

### Step 2: Upload Codebase & Extract
1. On your local machine, zip the entire project (exclude `node_modules` and `.git` folders to keep it lightweight).
2. In your Hostinger hPanel under **VPS Management**, click **File Manager** (or use an SFTP tool like FileZilla/Cyberduck).
3. Upload `gurupadukam.zip` to `/var/www/`.
4. In your SSH terminal, unzip it:
   ```bash
   sudo apt install unzip -y
   cd /var/www/
   unzip gurupadukam.zip -d gurupadukam
   cd gurupadukam
   ```

### Step 3: Install Dependencies & Compile Frontend
1. Install root and backend dependencies:
   ```bash
   npm install
   cd backend && npm install
   cd ..
   ```
2. Build the production static frontend files:
   ```bash
   npm run build --prefix frontend
   ```
   This generates a compiled static web folder at `frontend/dist`.

### Step 4: Configure Production Environment Variables (.env.local)
Create a secure, local configuration file for the Node backend. **Never** upload this file to public git repositories:
```bash
nano backend/.env.local
```
Paste and fill out the production credentials exactly:
```env
# Server Network Parameters
API_BACKEND_PORT=5000
API_BACKEND_HOST=127.0.0.1
API_PAYLOAD_MAX_SIZE=5mb

# JWT Authentication Secret Key (Generate a random, long cryptographed string)
JWT_SECRET=gp_sec_prod_994973_xyz_random_hash_keys

# Razorpay Production API Credentials (Integrate under shop settings)
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=yyyyyyyyyyyyyyyyyyyyyyyy

# Shiprocket Real-Time API Logistics Credentials
SHIPROCKET_EMAIL=care.gurupadukam@gmail.com
SHIPROCKET_PASSWORD=your_shiprocket_secure_password
```
Save and close by pressing `Ctrl + O`, `Enter`, then `Ctrl + X`.

### Step 5: Keep Backend Alive Continuously using PM2
PM2 is a production process manager that keeps your Node.js application running in the background and auto-restarts it if the server reboots:
```bash
sudo npm install -g pm2
cd /var/www/gurupadukam/backend
pm2 start server.js --name "gurupadukam-api"
pm2 save
pm2 startup
```
*(Copy and execute the output command from `pm2 startup` to configure systemd boot).*

### Step 6: Configure Nginx as Secure Reverse Proxy & Static Server
Nginx serves the compiled frontend static files instantly and reverse-proxies API requests (`/api/*`) to our Node server on port 5000.
1. Install Nginx:
   ```bash
   sudo apt install nginx -y
   ```
2. Create site configuration:
   ```bash
   sudo nano /etc/nginx/sites-available/gurupadukam
   ```
3. Paste the following configuration:
   ```nginx
   server {
       listen 80;
       server_name gurupadukam.com www.gurupadukam.com;

       root /var/www/gurupadukam/frontend/dist;
       index index.html;

       # Serve static assets instantly
       location / {
           try_files $uri $uri/ /index.html;
       }

       # Proxy API requests to Node Backend
       location /api/ {
           proxy_pass http://127.0.0.1:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
4. Enable the configuration and test:
   ```bash
   sudo ln -s /etc/nginx/sites-available/gurupadukam /etc/nginx/sites-enabled/
   sudo rm -f /etc/nginx/sites-enabled/default
   sudo nginx -t
   sudo systemctl restart nginx
   ```

### Step 7: Secure the Server with Free SSL (HTTPS)
Install Let's Encrypt SSL certificates to ensure all user data and transaction streams are fully encrypted:
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d gurupadukam.com -d www.gurupadukam.com
```
Select option `2` to automatically redirect all HTTP traffic to HTTPS.

---

## 3. Option B: Deploying on Hostinger Shared Hosting (hPanel Node.js Selector)

If you are using Hostinger Shared Business or Cloud Hosting, you can use the graphical hPanel Node.js selector.

### Step 1: Compile Frontend Locally
1. Compile your frontend locally inside your IDE:
   ```bash
   npm run build --prefix frontend
   ```
   This generates a `frontend/dist` directory.
2. In Hostinger hPanel, go to **File Manager** under your domain and upload all files inside `frontend/dist` directly into the `/public_html` root folder. This hosts your storefront instantly.

### Step 2: Set up Backend Application
1. In hPanel, search for **Node.js** in the search bar (under Advanced).
2. Click **Create Application** and configure:
   - **Node Version**: Select Node 20 or Node 22.
   - **Application Directory**: `/gurupadukam-api`
   - **Application URL**: `gurupadukam.com/api` (this maps your backend under `/api`).
   - **Application Startup File**: `backend/server.js`
3. Upload the backend folders (`backend/server.js`, `backend/database.js`, `backend/auth.js`, `backend/razorpay.js`, `backend/shiprocket.js`, and `backend/package.json`) into `/gurupadukam-api` via File Manager.
4. Under Environment Variables in the Hostinger Node interface, add:
   - `JWT_SECRET`: (Your secret)
   - `RAZORPAY_KEY_ID`: (Your Razorpay Live Key)
   - `RAZORPAY_KEY_SECRET`: (Your Razorpay Live Secret)
   - `SHIPROCKET_EMAIL`: (Your Shiprocket account email)
   - `SHIPROCKET_PASSWORD`: (Your Shiprocket account password)
5. Click **NPM Install** in the Node selector interface to resolve packages.
6. Click **Start / Restart** application.

---

## 4. Deep Security & SQLite Maintenance Blueprint

Since SQLite is a self-contained database, it resides in `backend/gurupadukam.db`. Follow these rules to keep the database locked, healthy, and highly secure:

### Rule 1: Set Correct SQLite File Permissions
Ensure that the web server can read and write to the database, but external users cannot download it:
```bash
chmod 660 /var/www/gurupadukam/backend/gurupadukam.db
chmod 700 /var/www/gurupadukam/backend
```

### Rule 2: Setup Automated Backups via Cron Job
Because there is no external database server, backup is simple—you just copy the `.db` file!
1. Set up a secure backup directory:
   ```bash
   mkdir -p /root/gurupadukam-backups
   ```
2. Open crontab config:
   ```bash
   crontab -e
   ```
3. Paste the following line to take a compressed snapshot every night at midnight:
   ```cron
   0 0 * * * cp /var/www/gurupadukam/backend/gurupadukam.db /root/gurupadukam-backups/gurupadukam_$(date +\%F).db
   ```

### Rule 3: Secure Razorpay Webhooks
When configuring Razorpay Webhook in your Razorpay Dashboard, set the URL to `https://gurupadukam.com/api/orders/webhook` and specify a Webhook Secret. Ensure that webhook verification is active in the backend to prevent malicious invoice spoofing.
