# GitHub Backup & Repository Setup Guide

Follow this guide to initialize a Git repository and upload the entire **Gurupadukam** codebase to a fresh, secure repository on GitHub as a backup.

---

## Step 1: Create a Fresh GitHub Repository
1. Open your browser and go to [GitHub](https://github.com/) (log in or create an account if needed).
2. Click the **`+`** icon in the top-right corner and select **New repository**.
3. Set the repository name (e.g., `gurupadukam-backup`).
4. **Important**: Select **Private** to ensure your custom credentials, client tokens, and database files are kept strictly secure and private.
5. Do **NOT** initialize the repository with a README, `.gitignore`, or License (we already have these in the codebase).
6. Click **Create repository**.
7. Copy the remote URL displayed under "Quick setup" (it looks like `https://github.com/YOUR_USERNAME/gurupadukam-backup.git`).

---

## Step 2: Configure Git Ignore Rules
We have already pre-configured a `.gitignore` file in your root folder. This ensures that large files like `node_modules` and sensitive secrets like `.env.local` are **never** uploaded to GitHub.

Double-check that your root `.gitignore` contains:
```text
node_modules/
dist/
.env.local
.env.development.local
.env.test.local
.env.production.local
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.DS_Store
*.db
```

---

## Step 3: Run Git Initialization Commands
Open your terminal (PowerShell or Git Bash) inside the project root folder `C:\Users\DELL\.gemini\antigravity\scratch\Gurupadukam` and run the following commands sequentially:

```bash
# 1. Initialize Git in the project directory
git init

# 2. Add all project files to staging (excluding ignored ones)
git add .

# 3. Create the first commit
git commit -m "Initial backup commit - Gurupadukam production ready"

# 4. Set the default branch name to main
git branch -M main

# 5. Link your local project to the GitHub remote repository
# (Replace the URL below with your actual copied GitHub repository URL)
git remote add origin https://github.com/YOUR_USERNAME/gurupadukam-backup.git

# 6. Push your codebase to GitHub
git push -u origin main
```

---

## Troubleshooting & Updates
If you make changes to the code later and want to backup those changes, simply run:
```bash
git add .
git commit -m "Updated features and layout changes"
git push
```
This will sync all new commits securely with your private GitHub repository!
