# Gurupadukam Production Security & Hostinger Deployment Guide

This guide details the steps to deploy the **Gurupadukam** platform on **Hostinger Shared Hosting** (or KVM VPS) securely, focusing on fixing the login/signup connection issues and securing the SQLite database file from public download exposure.

---

## 1. Why Did Login/Signup Fail on Hostinger?

If you uploaded the project folder directly to Hostinger's `/public_html` and found that navigating pages or submitting the login/signup forms resulted in a `Connection to server failed` error or `404 Not Found` upon page refresh, it is due to two critical issues:

1. **Missing SPA Rewriting (.htaccess)**:
   Vite is a Single Page Application (SPA). When you navigate to `/login` or `/signup`, the browser tries to request those folders from Hostinger's Apache server directly, which returns a `404 Not Found` because those folders do not exist physically. You must instruct Apache to route all requests back to `/index.html` via `.htaccess`.
2. **Missing Node.js Daemon Process**:
   Unlike simple static HTML/PHP sites, a React frontend requires the Express Node.js API server (`backend/server.js`) to be actively running in the background on port `5000`. If you just upload files without starting the Node daemon, the frontend cannot establish a connection to `/api/auth` or `/api/queries`, resulting in the `⚠️ Connection to server failed` alert.

---

## 2. Storefront SPA Routing & Security Control (`.htaccess`)

To resolve single-page routing errors and protect critical backend assets from unauthorized public downloading, create an `.htaccess` file inside your Hostinger **`/public_html`** directory and paste the following configuration:

```apache
# ----------------------------------------------------------------------
# 1. Enable Rewrite Engine for Single Page Application (SPA) Routing
# ----------------------------------------------------------------------
RewriteEngine On
RewriteBase /

# If the requested file or directory exists physically, serve it directly
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d

# Otherwise, redirect all traffic to index.html so React Router takes over
RewriteRule . /index.html [L]

# ----------------------------------------------------------------------
# 2. Prevent Direct Downloads of Databases, Environments, and Secrets
# ----------------------------------------------------------------------
<FilesMatch "\.(db|sqlite|env.*|local|config|json|log|sh|yml)$">
    Order allow,deny
    Deny from all
    Satisfy All
</FilesMatch>

# ----------------------------------------------------------------------
# 3. Disable Directory Browsing for Enhanced Privacy
# ----------------------------------------------------------------------
Options -Indexes
```

> [!IMPORTANT]
> - Ensure you upload this `.htaccess` file directly inside the **`/public_html`** directory.
> - This blocks external browsers from directly requesting files like `gurupadukam.db` or `.env.local` while still allowing the Node.js backend to read and write to them locally.

---

## 3. High-Security Directory Architecture

While the `.htaccess` rule successfully denies direct web downloads, placing sensitive folders inside `/public_html` is a security risk. If there is a server configuration error or an Apache override, the database could become exposed.

### Recommended Production Folder Structure:

Move your database and server directory **outside** of the public-facing `public_html` folder.

```
/home/u123456789/                   <-- Your Hostinger User Root
│
├── gurupadukam-api/                 <-- SECURE LOCATION (Outside public_html)
│   ├── server.js
│   ├── database.js
│   ├── auth.js
│   ├── package.json
│   ├── .env.local
│   └── gurupadukam.db               <-- Database is 100% immune to HTTP requests!
│
└── public_html/                     <-- PUBLIC FRONTEND LOCATION
    ├── index.html
    ├── assets/
    │   ├── index.js
    │   └── index.css
    └── .htaccess                    <-- Contains Vite rewrite rules
```

### Mapping the API under `/api` in Hostinger hPanel:
1. Log in to Hostinger hPanel and navigate to **Websites > Node.js**.
2. Click **Create Application**.
3. Point the **Application Directory** to `/gurupadukam-api`.
4. Point the **Application URL** to `gurupadukam.com/api` (this automatically proxies all traffic from `/api` to your Node.js application process).
5. Specify the **Startup File** as `server.js`.
6. Click **NPM Install** to install backend libraries, then click **Start Application**.

---

## 4. Environment Variables Setup (`.env.local`)

Inside the Hostinger Node.js Application dashboard, or in your secure `gurupadukam-api/.env.local` file, make sure the following variables are configured for live operation:

```env
# Server Config
API_BACKEND_PORT=5000
API_BACKEND_HOST=127.0.0.1
API_PAYLOAD_MAX_SIZE=7mb

# Security Secret (Make this a highly secure random string)
JWT_SECRET=your_super_secret_production_hash_key_108_times

# Twilio SMS API Gateway
TWILIO_ACCOUNT_SID=your_actual_twilio_sid
TWILIO_AUTH_TOKEN=your_actual_twilio_auth_token
TWILIO_PHONE_NUMBER=your_purchased_twilio_phone_number

# SendGrid Email API Gateway
SENDGRID_API_KEY=your_actual_sendgrid_api_key
SENDGRID_SENDER_EMAIL=verified_sender_email@gurupadukam.com

# Payment Gateway (Razorpay)
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=yyyyyyyyyyyyyyyyyyyyyyyy

# Shipping Logistics (Shiprocket)
SHIPROCKET_EMAIL=care.gurupadukam@gmail.com
SHIPROCKET_PASSWORD=your_shiprocket_secure_password
```

---

## 5. Maintenance & Database Safety Checklist

### Regular Backups
Because SQLite uses a single file, backup is simple. You can configure a daily cron job inside Hostinger hPanel:
```bash
cp /home/u123456789/gurupadukam-api/gurupadukam.db /home/u123456789/backups/gurupadukam_backup_$(date +%F).db
```

### File Ownership
Ensure that the database file has the correct write permissions so the Node app can read and record data:
- Directory `/gurupadukam-api` should be `755` permissions.
- Database file `gurupadukam.db` should be `644` permissions.
