# Ghar Ka Zaiqa (گھر کا ذائقہ) — Complete Architecture & Codebase Documentation

> **Hyper-local Campus Homemade Food Delivery System**  
> Serving Sukkur IBA University students & hostel residents with fresh, authentic, hygienic home-cooked meals delivered in insulated tiffins.

---

## 1. System Overview & Architecture

Ghar Ka Zaiqa is built as a modular multi-tier application separating customer-facing ordering from staff and administrative oversight. The architecture prevents session leakage by deploying isolated client frontends running on distinct Vite ports with scoped authentication cookies, served by a unified Express/MongoDB backend.

```mermaid
flowchart TD
    subgraph Clients["Frontend Layer (Vite + React)"]
        CP["Customer Portal\n(Port 5173)\nRoasted Saffron & Basil"]
        AP["Admin Portal\n(Port 5174)\nSlate Graphite"]
    end

    subgraph Security["Edge Security & Middleware"]
        CORS["CORS (Port 5173 & 5174 Isolated)"]
        SEC["Security Headers\n(Helmet Equivalent)"]
        RL["Sliding-Window Rate Limiters"]
        SAN["NoSQL Injection Sanitizer\n(stripDangerousKeys)"]
        AUTH["Dual-Cookie JWT Auth\n(gkz_customer_token / gkz_admin_token)"]
    end

    subgraph Server["Backend API Layer (Express - Port 5000)"]
        R_AUTH["/api/auth (Login, Register, OTP Reset, Me)"]
        R_MENU["/api/meals & /api/cooks (Daily Dishes & Chefs)"]
        R_ORDER["/api/orders (Checkout, 10m Cancel, Stepper)"]
        R_OFFER["/api/offers (Targeted Coupons & Validation)"]
        R_FEED["/api/feedback (Taste, Hygiene, Delivery)"]
        R_USER["/api/admin/users (RBAC User Management)"]
    end

    subgraph DB["Database Layer (MongoDB)"]
        M_USER[("Users\n(Token Version Revocation)")]
        M_MEAL[("Meals\n(Daily Active Rotation)")]
        M_COOK[("Cooks\n(Home Chefs & Hygiene)")]
        M_ORDER[("Orders\n(Live Delivery Status)")]
        M_OFFER[("Offers\n(Hostel/User Targeted Promo)")]
        M_FEED[("Feedback\n(Audit & Ratings)")]
    end

    CP -->|"Cookie: gkz_customer_token"| CORS
    AP -->|"Cookie: gkz_admin_token\nX-Portal: admin"| CORS

    CORS --> SEC --> RL --> SAN --> AUTH
    AUTH --> R_AUTH & R_MENU & R_ORDER & R_OFFER & R_FEED & R_USER

    R_AUTH --> M_USER
    R_MENU --> M_MEAL & M_COOK
    R_ORDER --> M_ORDER & M_MEAL
    R_OFFER --> M_OFFER
    R_FEED --> M_FEED
    R_USER --> M_USER
```

---

## 2. Technology Stack & Key Dependencies

### 2.1 Backend (`/server`)
| Package | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `>=18.0.0` | Runtime environment |
| **express** | `^4.18.2` | Core REST API framework, route handling |
| **mongoose** | `^7.6.3` | Object Data Modeling (ODM) for MongoDB schemas |
| **jsonwebtoken** | `^9.0.2` | Stateless cryptographic session tokens (1-day expiration) |
| **bcryptjs** | `^2.4.3` | Salted password hashing (12 rounds) |
| **cors** | `^2.8.5` | Origin whitelisting and credentials negotiation |
| **dotenv** | `^16.3.1` | Environment variable management |
| **crypto** | *(Built-in)* | HMAC-SHA256 password reset OTP hashing |

### 2.2 Frontend (`/client`)
| Package | Version | Purpose |
| :--- | :--- | :--- |
| **React** | `^18.2.0` | UI component library with Hooks and Context |
| **react-dom** | `^18.2.0` | DOM rendering and body portals |
| **react-router-dom** | `^6.16.0` | Client-side routing, route-level instant scroll resets |
| **vite** | `^4.4.5` | Fast dual-config bundler and dev server (`vite.config.js` & `vite.admin.config.js`) |
| **tailwindcss** | `^3.3.3` | Utility-first CSS framework with semantic color tokens |
| **lucide-react** | `^0.284.0` | Clean line-based SVG icon system |
| **axios** | `^1.5.0` | HTTP client configured with `withCredentials = true` |
| **postcss** / **autoprefixer** | `^8.4.31` / `^10.4.16` | CSS compilation and cross-browser vendor prefixing |

---

## 3. Directory & File Structure

```text
ghar-ka-zaiqa/
├── client/                               # React + Vite Frontend
│   ├── admin/                            # Dedicated Admin Portal Application
│   │   ├── index.html                    # Admin entry HTML
│   │   └── src/
│   │       ├── main.jsx                  # Admin React mount (sets X-Portal: admin)
│   │       └── AdminApp.jsx              # Admin management dashboard (5 tabs)
│   ├── src/                              # Customer Portal Application
│   │   ├── components/                   # Reusable UI & Motion Primitives
│   │   │   ├── BottomNav.jsx             # Mobile bottom nav with sliding indicator
│   │   │   ├── BrandMark.jsx             # SVG Brand Logo / Mark
│   │   │   ├── ConfirmationModal.jsx     # Accessible confirmation dialog
│   │   │   ├── FeedbackModal.jsx         # Star-rating modal for completed orders
│   │   │   ├── Footer.jsx                # Site footer with founder credits
│   │   │   ├── MealCard.jsx              # Product card with cart actions
│   │   │   ├── MotionPrimitives.jsx      # TiltCard3D, Reveal3D, useSlidingIndicator
│   │   │   ├── Navbar.jsx                # Desktop header with scroll progress hairline
│   │   │   ├── OrderProgress.jsx         # Live 4-step delivery stepper
│   │   │   ├── ProtectedRoute.jsx        # RBAC route guard
│   │   │   ├── SpecialOffers.jsx         # Active coupons and promo carousel
│   │   │   ├── TiffinStage3D.jsx         # 3D interactive tiffin stage (zero React re-render)
│   │   │   └── WhatsAppButton.jsx        # Direct WhatsApp order helpline widget
│   │   ├── context/                      # Global State Providers
│   │   │   ├── AuthContext.jsx           # User auth state, session verification
│   │   │   ├── CartContext.jsx           # Cart items, quantities, coupon persistence
│   │   │   └── ToastContext.jsx          # Non-blocking accessible notification toasts
│   │   ├── hooks/
│   │   │   └── useModalFocus.js          # Modal focus trap, ESC listener & restoration
│   │   ├── pages/                        # Route Views
│   │   │   ├── Cart.jsx                  # Cart review & order summary
│   │   │   ├── Checkout.jsx              # Hostel address selection & COD submission
│   │   │   ├── Cooks.jsx                 # Home chef profiles & hygiene audits
│   │   │   ├── ForgotPassword.jsx        # Secure 6-digit OTP reset flow
│   │   │   ├── Home.jsx                  # Hero, 3D tiffin, featured dishes, co-founders
│   │   │   ├── Login.jsx                 # Customer login view
│   │   │   ├── Menu.jsx                  # Daily menu with category gliding pill
│   │   │   ├── MyOrders.jsx              # Order tracker with 10m countdown
│   │   │   ├── NotFound.jsx              # 404 handler
│   │   │   └── Register.jsx              # Student account creation
│   │   ├── App.jsx                       # Top-level routes, ScrollToTop, portal router
│   │   ├── index.css                     # Design tokens, keyframes, paper grain classes
│   │   └── main.jsx                      # Customer portal entry point
│   ├── package.json                      # Client dependencies & scripts
│   ├── tailwind.config.js                # Custom color scales & typography configuration
│   ├── vite.config.js                    # Customer dev server (port 5173)
│   └── vite.admin.config.js              # Admin dev server (port 5174)
│
└── server/                               # Node.js + Express Backend
    ├── controllers/                      # Request Handlers & Business Logic
    │   ├── authController.js             # Auth, tokens, session cookies, OTP
    │   ├── feedbackController.js         # Order reviews & chef hygiene ratings
    │   ├── menuController.js             # Dishes (Meals) and Cook CRUD
    │   ├── offerController.js            # Targeted coupon validation & management
    │   ├── orderController.js            # Order placement, status machine, cancellation
    │   └── userController.js             # Administrative user management
    ├── middleware/
    │   ├── authMiddleware.js             # Token verification, tokenVersion, roles
    │   └── securityMiddleware.js         # Headers, cookie parser, NoSQL sanitize, rate limits
    ├── models/                           # Mongoose Schemas
    │   ├── Cook.js                       # Home chef model
    │   ├── Feedback.js                   # Customer feedback & rating model
    │   ├── Meal.js                       # Daily meal / dish model
    │   ├── Offer.js                      # Targeted discount coupon model
    │   ├── Order.js                      # Order record with delivery address & status
    │   └── User.js                       # User account with credentials & hostel data
    ├── routes/                           # API Route Definitions
    │   ├── authRoutes.js                 # /api/auth
    │   ├── feedbackRoutes.js             # /api/feedback
    │   ├── menuRoutes.js                 # /api/meals & /api/cooks
    │   ├── offerRoutes.js                # /api/offers
    │   ├── orderRoutes.js                # /api/orders
    │   └── userRoutes.js                 # /api/admin/users
    ├── createAdmin.js                    # CLI utility to bootstrap admin account
    ├── seeder.js                         # Database seeder for chefs and initial meals
    ├── server.js                         # Express initialization, MongoDB connection
    └── package.json                      # Server dependencies & scripts
```

---

## 4. Backend Architecture & API Specifications

### 4.1 Security Middlewares (`/server/middleware/securityMiddleware.js`)
1. **`securityHeaders`**:
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY` (anti-clickjacking)
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `Cross-Origin-Resource-Policy: same-site`
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (enabled in production)
   - Strips `X-Powered-By`.
2. **`parseCookies`**:
   - Zero-dependency parser converting raw `Cookie` header strings into `req.cookies` key-value pairs.
3. **`sanitizeNoSql` (`stripDangerousKeys`)**:
   - Recursively traverses `req.body`, `req.query`, and `req.params`.
   - Strips any key beginning with `$` (MongoDB operator injection defense) or containing `.` (dotted property path injection), along with prototype pollution vectors (`__proto__`, `constructor`, `prototype`).
4. **`createRateLimiter`**:
   - In-memory sliding-window limiter with automated memory cleanup.
   - Separate rate windows applied across the API:
     - General API: 300 requests / 15 min.
     - Auth Login/Register: 20 attempts / 15 min.
     - Password Reset: 10 requests / 15 min.
     - Order Submissions: 30 orders / 15 min.
     - Promo Code Validation: 45 queries / 15 min.
5. **`validateObjectIdParam`**:
   - Validates that parameters (such as `req.params.id`) strictly match valid MongoDB 24-character hexadecimal ObjectIds before passing control to route controllers.

### 4.2 Authentication & Session Isolation (`/server/middleware/authMiddleware.js`)
- **Dual-Cookie Protocol**:
  - Customer Portal requests read `gkz_customer_token`.
  - Admin Portal requests transmit header `X-Portal: admin` which directs the server to read `gkz_admin_token`.
  - Also accepts standard `Authorization: Bearer <token>` for API clients.
- **Token Invalidation (`tokenVersion`)**:
  - The JWT payload embeds `{ id, role, tv: tokenVersion }`.
  - Whenever a password is changed, an account suspended, or an admin revokes sessions, `user.tokenVersion` is incremented in MongoDB.
  - Active tokens with a mismatched `tv` are instantly rejected on the next API call, immediately invalidating compromised sessions.
- **Guards**:
  - `protect`: Enforces valid token, active user status, and matching `tokenVersion`.
  - `authorize(...roles)`: RBAC verification (e.g. `authorize('admin')`).
  - `optionalAuth`: Reads and validates token if present, attaching `req.user`, but continues cleanly for guest shoppers.

---

### 4.3 Database Schemas & Models

#### User (`/server/models/User.js`)
```javascript
{
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // bcrypt hash (12 rounds)
  phone: { type: String, required: true, trim: true, maxlength: 25 },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  isActive: { type: Boolean, default: true },
  tokenVersion: { type: Number, default: 0 },
  resetOtpHash: { type: String, select: false },
  resetOtpExpires: { type: Date, select: false },
  resetOtpAttempts: { type: Number, default: 0, select: false },
  hostelDetails: {
    hostelName: { type: String, trim: true, maxlength: 80 },
    roomNumber: { type: String, trim: true, maxlength: 30 }
  }
}
```

#### Meal (`/server/models/Meal.js`)
```javascript
{
  title: { type: String, required: true },
  description: { type: String, required: true },
  imageUrl: { type: String, required: true },
  price: { type: Number, default: 300 }, // Standard Rs. 300 student pricing
  cook: { type: mongoose.Schema.Types.ObjectId, ref: 'Cook', required: true },
  isAvailable: { type: Boolean, default: true } // Daily menu toggle
}
```

#### Cook (`/server/models/Cook.js`)
```javascript
{
  name: { type: String, required: true },
  specialty: { type: String, required: true },
  bio: { type: String, required: true },
  hygieneRating: { type: Number, default: 5 }, // 1 to 5 scale
  imageUrl: { type: String }
}
```

#### Order (`/server/models/Order.js`)
```javascript
{
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    meal: { type: mongoose.Schema.Types.ObjectId, ref: 'Meal', required: true },
    quantity: { type: Number, required: true, default: 1 }
  }],
  totalAmount: { type: Number, required: true },
  subtotal: { type: Number, default: 0 },
  discountCode: { type: String, default: null },
  discountAmount: { type: Number, default: 0 },
  deliveryAddress: {
    hostelName: { type: String, required: true },
    roomNumber: { type: String, required: true }
  },
  status: {
    type: String,
    enum: ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  paymentMethod: { type: String, default: 'COD' },
  isFeedbackGiven: { type: Boolean, default: false }
}
```

#### Offer (`/server/models/Offer.js`)
```javascript
{
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  discountType: { type: String, enum: ['flat', 'percentage'], default: 'flat' },
  discountValue: { type: Number, required: true, min: 1 },
  minOrderAmount: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: null },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
  timesUsed: { type: Number, default: 0 },
  maxUses: { type: Number, default: null },
  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  targetType: { type: String, enum: ['all', 'hostel', 'user'], default: 'all' },
  targetHostel: { type: String, default: '' },
  targetUserEmails: [{ type: String, lowercase: true }],
  targetUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}
```

#### Feedback (`/server/models/Feedback.js`)
```javascript
{
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tasteRating: { type: Number, required: true, min: 1, max: 5 },
  hygieneRating: { type: Number, required: true, min: 1, max: 5 },
  deliveryRating: { type: Number, required: true, min: 1, max: 5 },
  wouldOrderAgain: { type: Boolean, required: true },
  comments: { type: String }
}
```

---

### 4.4 Complete REST API Reference

#### Authentication Routes (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Create student account; returns safe user object & sets HttpOnly cookie |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Login; verifies password via bcrypt; sets scoped cookie |
| `POST` | `/api/auth/logout` | Public | Clears portal cookie |
| `GET` | `/api/auth/me` | Protected | Returns authenticated user profile |
| `POST` | `/api/auth/forgot-password/request` | Public (Rate-limited) | Issues 6-digit OTP (10 min expiry) stored as HMAC hash |
| `POST` | `/api/auth/forgot-password/reset` | Public (Rate-limited) | Verifies OTP; resets password; increments `tokenVersion` |

#### Daily Menu & Chef Routes (`/api`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/meals` | OptionalAuth | Returns active dishes (or all dishes if admin requests `?all=true`) |
| `POST` | `/api/meals` | Admin | Creates new dish with assigned cook |
| `PUT` | `/api/meals/:id` | Admin | Updates dish title, price, cook, image, availability |
| `DELETE` | `/api/meals/:id` | Admin | Deletes dish |
| `GET` | `/api/cooks` | Public | Returns home chefs and hygiene ratings |
| `POST` | `/api/cooks` | Admin | Registers new home chef |
| `PUT` | `/api/cooks/:id` | Admin | Updates chef bio, specialty, hygiene score |
| `DELETE` | `/api/cooks/:id` | Admin | Deletes chef |

#### Order Management Routes (`/api/orders`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Protected | Places COD meal order; validates pricing & applied coupons |
| `GET` | `/api/orders/myorders` | Protected | Returns order history for logged-in user |
| `GET` | `/api/orders` | Admin | Returns all customer orders |
| `GET` | `/api/orders/stats` | Admin | Returns total revenue, order count by status, today's volume |
| `PUT` | `/api/orders/:id/status` | Admin | Updates order state (`Pending` → `Preparing` → `Out for Delivery` → `Delivered`) |
| `PUT` | `/api/orders/:id/cancel` | Protected | Allows customer to cancel within 10 minutes of ordering |
| `DELETE` | `/api/orders/:id` | Protected | Cancels and removes order |

#### Promo Offers & Coupons (`/api/offers`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/offers` | OptionalAuth | Lists applicable public and targeted promotions |
| `POST` | `/api/offers/validate` | OptionalAuth | Validates promo code against order subtotal and user eligibility |
| `GET` | `/api/offers/all` | Admin | Returns all offers with redemption metrics |
| `POST` | `/api/offers` | Admin | Creates coupon (all, hostel-targeted, or user-targeted) |
| `PUT` | `/api/offers/:id` | Admin | Edits coupon parameters and active state |
| `DELETE` | `/api/offers/:id` | Admin | Deletes coupon |

#### Feedback Routes (`/api/feedback`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/feedback` | Protected | Submits taste, hygiene, delivery ratings for delivered order |
| `GET` | `/api/feedback/stats` | Admin | Aggregated average ratings and customer comments |

#### User Management Routes (`/api/admin/users`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/users` | Admin | Lists all registered accounts |
| `POST` | `/api/admin/users` | Admin | Creates new admin or customer account |
| `PUT` | `/api/admin/users/:id` | Admin | Updates profile, role, or toggles `isActive` suspension |
| `DELETE` | `/api/admin/users/:id` | Admin | Permanently removes user account |

---

## 5. Frontend Architecture & Design System

### 5.1 Dual-Portal Design System
The interface follows strict visual hierarchy rules, tactile affordances, and zero-slop layout principles.

#### Customer Portal Palette: **Roasted Saffron & Basil**
- **Paper Background**: `#FFFBF5` — Warm, unbleached handmade paper tone.
- **Paper Card**: `#FFFFFF` — Pure white card surface.
- **Paper Raised**: `#FFF3E6` — Warm tinted interactive hover surface.
- **Cocoa Ink**: `#1F140E` — Soft dark brown/black primary text.
- **Secondary Ink**: `#5C4B40` — Medium contrast muted text.
- **Muted Ink**: `#7A6557` — Subtle tertiary metadata text.
- **Saffron Primary**: `#C2410C` (`#9A3412` hover) — Rich food appetite accent.
- **Basil Hygiene/Trust**: `#15803D` (`#DCFCE7` soft) — 5-star hygiene badges and cash-on-delivery trust markers.
- **Haldi Gold**: `#FEF3C7` / `#92400E` / `#F59E0B` — Student promo highlights.

#### Admin Portal Palette: **Slate Graphite**
- **Slate Canvas**: `#F8FAFC` — High-clarity dashboard workspace.
- **Slate Card**: `#FFFFFF` with `#0F172A]/[0.08]` borders.
- **Slate Ink**: `#0F172A` — Crisp high-legibility dark ink.
- **Slate Raised**: `#F1F5F9` — Subtle interactive element backdrops.
- **Brand Saffron**: `#C2410C` — Unified action and primary status color.

---

### 5.2 Motion, 3D & Smoothness Engine

1. **Zero-Re-Render 3D Tiffin Stage (`TiffinStage3D.jsx`)**:
   - Replaced per-frame React state updates with direct DOM transforms using `requestAnimationFrame`.
   - Rotates the tiffin container on 3D axes (`rotateX`, `rotateY`) and glides an ambient light sheen without triggering React re-renders.
   - Dynamic `willChange: 'transform'` is attached on pointer enter and cleared on leave.
2. **GPU Compositor Curves (`index.css`)**:
   - Standardized on expo-out curves: `cubic-bezier(0.16, 1, 0.3, 1)`.
   - Page and drawer entrances use `translate3d` and `scale3d` resolving to `transform: none` with `backwards` animation fill. This ensures fixed positioning for floating elements (like floating discounts and mobile bars) remains intact.
3. **Gliding Active Indicators (`useSlidingIndicator`)**:
   - Measures target DOM bounding rects and positions a GPU-accelerated pill behind the active tab.
   - Powers desktop navigation links (`Navbar.jsx`), daily menu category filters (`Menu.jsx`), and administrative dashboard tabs (`AdminApp.jsx`).
4. **Mobile Bottom Navigation (`BottomNav.jsx`)**:
   - Fixed 5-column layout (`Home`, `Menu`, `Cart`, `Orders`, `Account`) featuring a gliding saffron hairline top indicator, tactile press transitions (`active:scale-[0.94]`), and an accessible slide-up profile drawer.
5. **Reduced Motion Compliance**:
   - Full `@media (prefers-reduced-motion: reduce)` rules disable rotations, scales, and transforms for users with motion sensitivity.

---

### 5.3 Global State Management

```mermaid
classDiagram
    class AuthContext {
        +User user
        +Boolean loading
        +login(email, password)
        +logout()
    }

    class CartContext {
        +Array cartItems
        +Object appliedCoupon
        +Number totalItems
        +Number totalPrice
        +Number finalPrice
        +Number discountAmount
        +addToCart(meal)
        +removeFromCart(mealId)
        +updateQuantity(mealId, qty)
        +clearCart()
        +applyCoupon(coupon)
        +removeCoupon()
    }

    class ToastContext {
        +Array toasts
        +showToast(message, type, duration, action)
        +removeToast(id)
    }

    AuthContext --> CartContext : User address autofill
    CartContext --> ToastContext : Cart feedback toasts
```

- **`AuthContext`**: Manages user session state with automatic server verification on mount via `/api/auth/me`. Caches safe user metadata in `localStorage.userInfo`.
- **`CartContext`**: Synchronizes meal quantities and active coupons with `localStorage.cartItems` and `localStorage.appliedCoupon`. Calculates subtotal, coupon deductions, and final payable amounts.
- **`ToastContext`**: Provides a non-blocking toast notification stack at the top-right of the viewport with status types (`success`, `error`, `warning`, `info`) and accessible ARIA live regions.

---

### 5.4 Customer Application Pages

1. **`Home.jsx`**:
   - Asymmetric hero header with student headline.
   - Interactive `TiffinStage3D` showcasing traditional insulated lunch boxes.
   - Special promo offer strip (`SpecialOffers.jsx`).
   - Daily featured meals rendered with `TiltCard3D` and `Reveal3D`.
   - 4-step ordering guide (Select Dish → Cooked Fresh → Hot Tiffin Delivery → Pay on Delivery).
   - Meet the Co-founders section honoring **Talha Qureshi**, **Nazakat Ali**, and **Irfan Ali**.
2. **`Menu.jsx`**:
   - Category filtering (All, Rice & Biryani, Curries & Gravy, Traditional) with gliding saffron pill.
   - Live availability checks (`isAvailable`).
   - Portaled floating discount trigger button and floating cart total bar.
3. **`Cooks.jsx`**:
   - Profiles of home chefs (e.g. Aunty Fatima, Chef Ahmed) displaying background bios, specialties, and 5-star hygiene audit ratings.
4. **`Cart.jsx`**:
   - Itemized meal breakdown with quantity steppers (`+` / `-`).
   - Promo coupon input field with instant server-side validation.
   - Free hostel delivery indicator and order summary breakdown.
5. **`Checkout.jsx`**:
   - Pre-fills student name, email, phone, and hostel details.
   - Validates Sukkur IBA University hostel name and room number.
   - Submits Cash On Delivery (COD) order and routes directly to `/myorders`.
6. **`MyOrders.jsx`**:
   - Live delivery status tracker with animated 4-step stepper (`Pending`, `Preparing`, `Out for Delivery`, `Delivered`).
   - **10-minute cancellation countdown timer**: displays remaining seconds and enables immediate self-cancellation before kitchen preparation begins.
   - Post-delivery feedback modal trigger.
7. **`Login.jsx` & `Register.jsx`**:
   - Student onboarding with clear validation error handling and accessible password visibility toggles.
8. **`ForgotPassword.jsx`**:
   - Two-step password recovery: Request 6-digit OTP → Enter OTP and new password.

---

### 5.5 Admin Management Console (`AdminApp.jsx`)

Runs as a standalone single-page application on **Port 5174**:
1. **Overview Tab**:
   - Metric cards: Total Revenue (PKR), Delivered Orders, Active Kitchen Orders, Total Registered Users, Active Menu Dishes.
   - Live Kitchen Feed: Real-time orders categorized into Pending, Preparing, and Out for Delivery.
   - Inline status progression buttons (`Accept & Cook`, `Mark Out for Delivery`, `Complete Delivery`, `Cancel Order`).
   - Detailed order drawer displaying customer phone, hostel address, items, and pricing breakdown.
2. **Daily Menu Tab**:
   - Add/edit meal modal (`MealModal`) with photo presets, price configuration, assigned chef selection, and one-click availability toggle.
3. **Offers & Coupons Tab**:
   - Create coupons with flat rupee or percentage discounts, minimum order constraints, usage limits, and expiration dates.
   - Audience targeting: Public (`all`), Hostel-specific (`hostel`, e.g. Hostel 30), or Individual user emails (`user`).
4. **User Management Tab**:
   - Searchable table of registered students and administrators.
   - Role management (promote to admin / revert to customer).
   - Account suspension (`isActive` toggle) which immediately revokes active JWT sessions via `tokenVersion`.
5. **Chefs Tab**:
   - Manage home cooks, bio descriptions, culinary specialties, and hygiene certifications.

---

## 6. Security, Integrity & Business Logic Rules

### 6.1 Session Isolation Between Portals
- **Problem**: In single-host deployments, logging in as an administrator can overwrite customer cookies, creating session leakage.
- **Solution**:
  - Customer Portal runs on `http://localhost:5173` and uses cookie `gkz_customer_token`.
  - Admin Portal runs on `http://localhost:5174`, transmits `X-Portal: admin`, and uses cookie `gkz_admin_token`.
  - Logging out of the admin portal leaves the customer shopping session untouched, and vice versa.

### 6.2 10-Minute Order Cancellation Window
- Once an order is created, students have a strict 10-minute window (`order.createdAt + 10 minutes`) to cancel.
- Handled defensively on both ends:
  - **Client (`MyOrders.jsx`)**: Calculates remaining milliseconds, counts down in real time, and hides the cancel button once elapsed.
  - **Server (`orderController.js - cancelOrder`)**: Calculates `Date.now() - order.createdAt.getTime()`. If greater than 600,000 ms, the request is rejected with `400 Bad Request ("Cancellation window (10 minutes) has expired")`.

### 6.3 Password Reset Cryptographic OTP
- OTPs are 6-digit random integers generated using `crypto.randomInt(100000, 999999)`.
- The plain OTP is never saved in the database. Instead, an HMAC-SHA256 hash (`crypto.createHmac('sha256', JWT_SECRET)`) is stored alongside an expiration timestamp (`Date.now() + 10 * 60 * 1000`).
- Prevents brute-force attacks via maximum attempt thresholds and dedicated rate limiters.

---

## 7. Operational & Deployment Guide

### 7.1 Environment Variables

#### Backend (`/server/.env`)
```ini
PORT=5000
MONGO_URI=mongodb://localhost:27017/ghar-ka-zaiqa
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
CLIENT_ORIGINS=http://localhost:5173,http://localhost:5174
NODE_ENV=development

# Optional default bootstrap admin
ADMIN_EMAIL=admin@gharkazaiqa.com
ADMIN_PASSWORD=SuperSecurePassword123!
ADMIN_PHONE=03001234567
SAMPLE_CUSTOMER_EMAIL=qtalha796@gmail.com
SAMPLE_CUSTOMER_PASSWORD=SuperSecurePassword123!
SAMPLE_CUSTOMER_PHONE=03001234568
```

#### Sample Login Accounts

| Portal | Email | Password |
|---|---|---|
| Admin | `admin@gharkazaiqa.com` | `SuperSecurePassword123!` |
| Customer | `qtalha796@gmail.com` | `SuperSecurePassword123!` |
| Customer | `aisha@example.com` | `Customer123!` |
| Customer | `hamza@example.com` | `Customer123!` |
| Customer | `sara@example.com` | `Customer123!` |

#### Frontend (`/client/.env`)
```ini
VITE_API_URL=http://localhost:5000
```

---

### 7.2 Local Development Commands

#### 1. Start MongoDB
Ensure a local MongoDB instance is active on port `27017`, or configure a remote MongoDB Atlas URI in `server/.env`.

#### 2. Seed Database & Create Admin
```bash
# Navigate to server directory
cd server
npm install

# Seed home chefs and sample dishes
node seeder.js

# Bootstrap the initial admin user account
node createAdmin.js
```

#### 3. Start Backend Server
```bash
cd server
npm run dev   # Runs with nodemon on http://localhost:5000
```

#### 4. Start Customer Portal
```bash
cd client
npm install
npm run dev   # Launches Customer Portal on http://localhost:5173
```

#### 5. Start Admin Portal
```bash
cd client
npx vite --config vite.admin.config.js   # Launches Admin Portal on http://localhost:5174
```

---

### 7.3 Production Build Verification

Both customer and admin frontends compile independently into production-ready static assets:

```bash
cd client

# Build Customer Portal -> client/dist
npm run build

# Build Admin Portal -> client/admin/dist
npx vite build --config vite.admin.config.js
```

---

## 8. Summary of Architectural Achievements
- **High Performance**: Native compositor animations, GPU-accelerated gliding indicators, and zero per-frame React re-renders in 3D canvas modules.
- **Enterprise-Grade Security**: Dual-token isolation, NoSQL injection sanitization, in-memory sliding rate limits, and instant session revocation via `tokenVersion`.
- **Intuitive UX**: Campus-first student workflows, mobile bottom bar navigation, transparent chef hygiene ratings, and live order stepper with self-cancellation.
