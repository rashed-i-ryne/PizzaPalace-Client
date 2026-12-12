# PizzaPalace — Frontend

Frontend web application for **PizzaPalace**, an online artisan pizza ordering and kitchen management platform. Customers can browse the menu, customize quantities in a persistent cart, and check out with Stripe or Cash on Delivery, while vendors and admins manage menu items, kitchen order statuses, and user permissions.

- **Live Site:** https://pizzapalace-chi.vercel.app
- **Backend API:** https://pizzapalace-server.onrender.com
- **Server Repository:** https://github.com/rashed-i-ryne/pizzapalace-server

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Styling:** Tailwind CSS
- **Authentication:** Better Auth (`better-auth/react`) with Email/Password and Google OAuth
- **Image Hosting:** ImgBB REST API (for user profile avatars and pizza photos)
- **Payments:** Stripe Checkout redirect flow + Cash on Delivery
- **Icons & Notifications:** Lucide React, Sonner

---

## Key Features & Role Access

- **Public & Customers:**
  - Filter pizzas by category (`Classic`, `Meat Lovers`, `Veggie`, `Specialty`) or search by name.
  - View individual pizza details, sizes, and topping lists.
  - Persistent local cart powered by React's `useSyncExternalStore` that stays synced across browser tabs.
  - Checkout via Stripe Card or Cash on Delivery and track real-time order status (`pending`, `preparing`, `out-for-delivery`, `delivered`).
- **Vendors:**
  - Publish new pizzas with direct ImgBB photo uploads.
  - Edit pricing, sizes, toppings, or replace images for existing menu items.
  - Advance incoming customer orders through the kitchen board.
- **Admins:**
  - View platform metrics (total users, blocked accounts, menu count, total orders, and gross revenue).
  - Promote or demote users (`customer`, `vendor`, `admin`) and block or unblock accounts.

---

## Application Routes

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `/` | Public | Landing page with hero banner, kitchen highlights, and featured pizzas |
| `/menu` | Public | Searchable and category-filterable pizza catalog |
| `/menu/[id]` | Public | Detailed pizza view with toppings and add-to-cart action |
| `/sign-in` | Public | Email/password login and Google OAuth sign-in |
| `/sign-up` | Public | Account registration with role selection and optional ImgBB avatar |
| `/cart` | Public / Auth | Cart item management, delivery details, Stripe & COD checkout |
| `/orders` | Authenticated | Customer order history, Stripe payment verification, and live status |
| `/dashboard` | Authenticated | Role-based dashboard with quick links and Admin KPI cards |
| `/add-pizza` | Vendor / Admin | Form to upload a pizza photo to ImgBB and publish to the menu |
| `/manage-menu` | Vendor / Admin | Table with modal editor and delete controls for menu items |
| `/manage-orders` | Vendor / Admin | Kitchen order board to update preparation and delivery stages |
| `/manage-users` | Admin | User directory to switch roles and block or unblock accounts |

---

## Project Structure

```text
app-client/
├── src/
│   ├── app/
│   │   ├── add-pizza/page.jsx
│   │   ├── cart/page.jsx
│   │   ├── dashboard/page.jsx
│   │   ├── manage-menu/page.jsx
│   │   ├── manage-orders/page.jsx
│   │   ├── manage-users/page.jsx
│   │   ├── menu/
│   │   │   ├── [id]/page.jsx
│   │   │   └── page.jsx
│   │   ├── orders/page.jsx
│   │   ├── sign-in/page.jsx
│   │   ├── sign-up/page.jsx
│   │   ├── globals.css
│   │   ├── layout.jsx
│   │   └── page.jsx
│   ├── components/
│   │   ├── auth/
│   │   │   └── SocialAuthButton.jsx
│   │   └── shared/
│   │       ├── Footer.jsx
│   │       └── Navbar.jsx
│   ├── context/
│   │   └── CartContext.jsx
│   └── lib/
│       ├── adminApi.js
│       ├── auth-client.js
│       ├── orderApi.js
│       ├── pizzaApi.js
│       └── uploadImage.js
├── next.config.mjs
└── package.json
```

---

## Running Locally

1. **Clone the repository and install dependencies:**
   ```bash
   git clone [https://github.com/rashed-i-ryne/pizzapalace-client.git](https://github.com/rashed-i-ryne/pizzapalace-client.git)
   cd pizzapalace-client
   npm install
   ```

2. **Create a `.env.local` file in the root directory:**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:8000
   NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The app will be running at `http://localhost:3000`.

---

## Deployment

Deployed on **Vercel**. Make sure `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`, and `NEXT_PUBLIC_IMGBB_API_KEY` are configured in your Vercel Project Environment Variables before building, as Next.js embeds `NEXT_PUBLIC_*` variables at build time.

---

## Author

**Md. Rashedul Islam** — [@rashed-i-ryne](https://github.com/rashed-i-ryne)