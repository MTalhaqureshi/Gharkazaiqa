# Ghar Ka Zaiqa (گھر کا ذائقہ) — Production Deployment Manual

> **Option A: Zero-Cost Managed Cloud Architecture**  
> **MongoDB Atlas** (Database) + **Render.com** (Express Backend API) + **Vercel** (Dual-Portal Static Edge)

A printable, publication-grade PDF version of this guide is generated at:
**[Ghar_Ka_Zaiqa_Deployment_Guide_Option_A.pdf](./Ghar_Ka_Zaiqa_Deployment_Guide_Option_A.pdf)**

---

## 1. Target Architecture & Component Matrix

```mermaid
flowchart TD
    subgraph DataTier["Data Tier"]
        Atlas[("MongoDB Atlas\nM0 Free Cluster\n(Bahrain / Mumbai)")]
    end

    subgraph APITier["Backend API Tier"]
        Render["Render.com Web Service\nNode.js + Express\nhttps://ghar-ka-zaiqa-api.onrender.com"]
    end

    subgraph ClientTier["Frontend Portals (Vercel Edge)"]
        VercelCust["Customer Portal (PWA)\nhttps://gharkazaiqa.vercel.app\n(Theme: Roasted Saffron)"]
        VercelAdmin["Admin Portal (Subdomain)\nhttps://admin-gharkazaiqa.vercel.app\n(Theme: Slate Graphite)"]
    end

    Atlas <-->|"MONGO_URI (TLS Encrypted)"| Render
    Render <-->|"Dual Cookies & JSON API"| VercelCust
    Render <-->|"X-Portal: admin & gkz_admin_token"| VercelAdmin
```

| Component | Cloud Host & Tier | Environment & Config | Domain / URL |
| :--- | :--- | :--- | :--- |
| **Database** | MongoDB Atlas (M0 Free) | 512MB RAM, Automated Backups, TLS | `cluster0.xxxxx.mongodb.net` |
| **Backend API** | Render.com (Web Service Free) | Node.js 18+, Auto Git Deploy | `https://ghar-ka-zaiqa-api.onrender.com` |
| **Customer Portal** | Vercel (Hobby Tier) | Vite React, PWA Manifest, Service Worker | `https://gharkazaiqa.vercel.app` |
| **Admin Portal** | Vercel (Isolated Project) | Vite React (`vite.admin.config.js`) | `https://admin-gharkazaiqa.vercel.app` |

---

## 2. Phase 1 — Database Deployment on MongoDB Atlas

1. **Sign Up / Log In**: Navigate to [cloud.mongodb.com](https://cloud.mongodb.com).
2. **Create Database Deployment**:
   - Choose **M0 Free** (Shared Cluster).
   - Provider: **AWS**.
   - Region: Select **Bahrain (me-south-1)** or **Mumbai (ap-south-1)** for lowest latency to Pakistan.
   - Cluster Name: `ghar-ka-zaiqa-cluster`.
3. **Database Access (Credentials)**:
   - Go to **Security &rarr; Database Access &rarr; Add New Database User**.
   - Authentication Method: **Password**.
   - Set Username (e.g. `gkz_prod_user`) and a secure password.
   - Built-in Role: **Read and write to any database**.
4. **Network Access (IP Whitelist)**:
   - Go to **Security &rarr; Network Access &rarr; Add IP Address**.
   - Choose **Allow Access from Anywhere (`0.0.0.0/0`)** because Render assigns dynamic outgoing IPs. Authentication is safeguarded by your credentials and SSL encryption.
5. **Retrieve Connection String**:
   - Click **Connect &rarr; Drivers &rarr; Node.js (version 5.5 or later)**.
   - Copy the URI:
     ```text
     mongodb+srv://gkz_prod_user:<password>@cluster0.xxxxx.mongodb.net/ghar-ka-zaiqa?retryWrites=true&w=majority
     ```

---

## 3. Phase 2 — Backend API Deployment on Render.com

1. **Push Source Code to GitHub**:
   - Ensure all recent changes are committed to your GitHub repository (e.g., `https://github.com/your-username/ghar-ka-zaiqa`).
2. **Create New Web Service**:
   - Go to [dashboard.render.com](https://dashboard.render.com).
   - Click **New + &rarr; Web Service** &rarr; Connect your repository.
3. **Configure Service Settings**:
   - **Name**: `ghar-ka-zaiqa-api`
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Region**: Frankfurt or Singapore
   - **Branch**: `main`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Instance Type**: `Free`
4. **Environment Variables**:
   Under the **Environment** tab on Render, add:

   | Key | Recommended Value | Purpose |
   | :--- | :--- | :--- |
   | `NODE_ENV` | `production` | Enables production security & optimizations |
   | `PORT` | `5000` | Express server port |
   | `MONGO_URI` | `mongodb+srv://...` | Connection URI from Phase 1 |
   | `JWT_SECRET` | *(64-character random string)* | Cryptographic JWT signing key (min 32 chars) |
   | `CLIENT_ORIGINS` | `https://gharkazaiqa.vercel.app,https://admin-gharkazaiqa.vercel.app` | Whitelisted frontend origins for CORS & cookies |
   | `ADMIN_EMAIL` | `admin@gharkazaiqa.com` | Initial admin account email |
   | `ADMIN_PASSWORD` | `YourStrongPassword123!` | Initial admin account password (min 8 chars) |
   | `ADMIN_PHONE` | `03001234567` | Staff contact number |

5. **Seed Database**:
   Once the service deploys and shows **Live**, open the **Shell** tab on Render and execute:
   ```bash
   node seeder.js       # Seeds default home chefs (Aunty Fatima, Chef Ahmed) and dishes
   node createAdmin.js   # Bootstraps the primary administrator account
   ```
6. **Health Check Verification**:
   Open `https://ghar-ka-zaiqa-api.onrender.com/api/health` in your browser. It should return:
   ```json
   { "message": "API is running!" }
   ```

---

## 4. Phase 3 — Customer Portal Deployment on Vercel (PWA)

1. **Verify SPA Rewrite**:
   Verify that `client/vercel.json` exists with the rewrite rule:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```
2. **Import Project on Vercel**:
   - Log in to [vercel.com](https://vercel.com).
   - Click **Add New &rarr; Project** &rarr; Import your GitHub repository.
3. **Configure Project**:
   - **Project Name**: `gharkazaiqa` (or your preferred subdomain)
   - **Framework Preset**: `Vite`
   - **Root Directory**: Select `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   - `VITE_API_URL`: `https://ghar-ka-zaiqa-api.onrender.com` (your Render backend URL without trailing slash)
5. **Deploy**:
   - Click **Deploy**. Vercel will compile the 1400+ modules and publish to a global CDN with free SSL.
6. **Mobile PWA Verification**:
   - Open your Vercel URL on mobile Chrome or Safari.
   - The Saffron install prompt dialog box will trigger automatically after 1.5 seconds, allowing students to install the app with 1 tap.

---

## 5. Phase 4 — Admin Portal Deployment on Vercel (Isolated Subdomain)

To prevent admin staff and customer cookies from colliding, deploy the admin portal as its own project:

1. **Import Project Again on Vercel**:
   - In Vercel, click **Add New &rarr; Project** &rarr; Import the same repository.
2. **Configure Admin Build**:
   - **Project Name**: `admin-gharkazaiqa`
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npx vite build --config vite.admin.config.js`
   - **Output Directory**: `dist` (or `admin/dist`)
3. **Environment Variables**:
   - `VITE_API_URL`: `https://ghar-ka-zaiqa-api.onrender.com`
4. **Deploy**:
   - Click **Deploy**.
   - Update `CLIENT_ORIGINS` in your Render backend settings so this new admin URL is included in the CORS whitelist.

---

## 6. Pre-Launch Verification Checklist

- [ ] **API Health**: `https://<api-url>/api/health` responds with HTTP 200.
- [ ] **CORS Negotiation**: Logging into the customer portal sends cookies with `SameSite=Lax; Secure; HttpOnly`.
- [ ] **Dual-Cookie Isolation**: Admin login sets `gkz_admin_token` without overwriting `gkz_customer_token`.
- [ ] **Mobile Installation (PWA)**:
  - On Android: Native "Add to Home Screen" bar/dialog pops up.
  - On iOS: 2-step Safari "Share &rarr; Add to Home Screen" guidance appears.
- [ ] **10-Minute Order Cancellation**: Place an order from the customer portal; verify it shows up on the Admin Overview live kitchen feed with the countdown timer ticking.
- [ ] **WhatsApp Helpline**: Click the WhatsApp button to verify it launches a chat to the hostel coordinator.
