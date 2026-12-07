# Ghar Ka Zaiqa (گھر کا ذائقہ)

> Authentic, hygienic, home-cooked meal delivery platform for Sukkur IBA University students and hostel residents.

## Quick Links
- **[Full System & Architecture Documentation](./DOCUMENTATION.md)**: Exhaustive documentation covering system architecture, REST API references, database schemas, security models, design system tokens, and motion engines.
- **Customer Portal**: `http://localhost:5173`
- **Admin Portal**: `http://localhost:5174`
- **Backend API**: `http://localhost:5000`

---

## Getting Started

### 1. Server Setup
```bash
cd server
npm install
node seeder.js       # Seeds default chefs and meals
node createAdmin.js   # Creates default admin account
npm run dev          # Starts Express server on port 5000
```

### 2. Client Portals Setup
```bash
cd client
npm install

# Run Customer Portal (Port 5173)
npm run dev

# Run Admin Portal (Port 5174)
npx vite --config vite.admin.config.js
```

### 3. Production Build
```bash
cd client
npm run build                            # Builds customer portal
npx vite build --config vite.admin.config.js  # Builds admin portal
```

For complete technical specifications, see **[DOCUMENTATION.md](./DOCUMENTATION.md)**.
