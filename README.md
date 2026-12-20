# KICKLAB — Sneaker store (Quickeee assignment)
React + Vite + Tailwind + React Router. State: Context + useReducer, persisted to localStorage.
## Run
npm install
npm run dev
## Structure
- `src/context/CartContext.jsx` cart, coupon and order state
- `src/utils/calculations.js` all pricing, coupon and delivery logic
- `src/pages/` Products, Bag, Coupons, Checkout, Success
## Rules
Free delivery above ₹999 (else ₹49) on the post-product-discount subtotal. Coupon minimums use the same subtotal. COD only below ₹5,000 payable. Payments are mocked; card data is never stored.
Coupons to try: WELCOME200, KICK10, SPRINT15, FLAT750 (NEWYEAR25 and MONSOON12 are expired).
