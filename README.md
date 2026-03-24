# Goods Manager

E-commerce goods management app with authentication, filterable/sortable product table, and local goods storage.

## Tech Stack

| Layer       | Technology                        |
| ----------- | --------------------------------- |
| Framework   | React 19 + TypeScript 5.9        |
| Build       | Vite 8                           |
| Routing     | React Router DOM 7               |
| Validation  | Zod 4                            |
| Styling     | SCSS (sass-embedded)             |
| Linting     | ESLint 9 + typescript-eslint     |
| API         | [DummyJSON](https://dummyjson.com) |

## Getting Started

```bash
# install
npm install

# create env (required)
echo "VITE_API_URL=https://dummyjson.com" > .env

# dev server
npm run dev

# type-check + production build
npm run build

# preview production build
npm run preview
```

## Project Structure

```
src/
├── App.tsx                          # Router setup
├── main.tsx                         # Entry point
├── LoginForm.tsx                    # Login page
├── LoginForm.scss
├── index.css                        # Global styles
│
├── pages/
│   ├── mainPage/
│   │   └── MainPage.tsx             # "/" — auth gate (login or redirect)
│   └── goodsPage/
│       ├── GoodsPage.tsx            # "/goods" — protected product table
│       └── GoodsPage.scss
│
├── components/
│   ├── ErrorBoundary.tsx            # React error boundary
│   ├── ProtectedRoute.tsx           # Token-based route guard
│   ├── Input/                       # Reusable input with icons & validation
│   ├── AddGoodModal/                # Modal form for adding goods
│   ├── Toast/                       # Auto-dismiss notification
│   └── LinkToGoods/                 # Authorized user redirect link
│
├── hooks/
│   └── useLocalStorage.ts           # Generic localStorage ↔ state sync
│
├── lib/
│   ├── auth.ts                      # Token get/set/remove (localStorage + sessionStorage)
│   ├── api.ts                       # API endpoints + Zod response schemas
│   ├── loginSchema.ts               # Login form validation
│   ├── addGoodSchema.ts             # Add-good form validation
│   ├── goodsHelpers.ts              # Sort, format, pagination, local storage utils
│   └── goodsHandlers.ts            # Pure handler functions (toggle, filter, logout)
│
├── types/
│   └── goods.ts                     # Product, SortKey, SortState interfaces
│
├── icons/                           # Memoized SVG icon components
│   ├── index.ts                     # Barrel export
│   ├── IconUser.tsx                 # Login form icons
│   ├── IconLock.tsx
│   ├── IconX.tsx
│   ├── IconEye.tsx
│   ├── IconWave.tsx
│   ├── IcoSearch.tsx                # Goods page icons
│   ├── IcoRefresh.tsx
│   ├── IcoPlus.tsx
│   ├── IcoMore.tsx
│   ├── IcoChevron.tsx
│   └── IcoSort.tsx
│
└── assets/
    └── hero.png, react.svg, vite.svg
```

## Features

### Authentication

- Login form with Zod field-level validation (on blur after first submit)
- Token stored in **localStorage** (remember me) or **sessionStorage** (clears on tab close)
- Protected routes redirect unauthorized users to `/`
- 401 API responses trigger automatic logout

### Goods Table

- **Pagination** — 20 items per page, server-side via `limit`/`skip`
- **Search** — 400ms debounced, filters both API and locally-added goods by title, brand, SKU
- **Sorting** — click column headers to cycle: none → asc → desc → none; persisted in localStorage
- **Selection** — per-row checkboxes with select-all (indeterminate state)
- **Empty state** — shown when no products match the search query
- **Refresh** — resets search, pagination, and sort to initial state

### Add Good (Modal)

- 4 fields: title, price, brand, SKU — validated with Zod
- Saved to **sessionStorage** (persists for the session, cleared on tab close)
- Appended at the end of the product list
- Success toast notification (3s auto-dismiss)

### Error Handling

| Scenario                | Behavior                              |
| ----------------------- | ------------------------------------- |
| Network failure         | Error message displayed in UI         |
| 401 Unauthorized        | Token cleared, redirect to login      |
| Zod parse failure       | "Сервер вернул неожиданный ответ"     |
| React render error      | ErrorBoundary with retry button       |
| Missing `VITE_API_URL`  | Build-time error                      |

### Accessibility

- `aria-label` on all icon buttons, checkboxes, and inputs
- `aria-invalid` + `aria-describedby` on form fields with errors
- `role="dialog"` + `aria-modal="true"` on modal
- `role="alert"` + `aria-live="polite"` on toast notifications
- `aria-current="page"` on active pagination button
- `htmlFor` / `id` linking on modal form labels

### Performance

- **AbortController** — cancels in-flight API requests on page/query change
- **Debounced search** — 400ms delay prevents request spam
- **`useMemo`** — memoized product list (filter + sort)
- **`useCallback`** — stable handler references for child components
- **`React.memo`** — all 11 icon components memoized with `displayName`
- **`createPortal`** — modal rendered outside component tree

## Routes

| Path     | Component        | Auth Required |
| -------- | ---------------- | ------------- |
| `/`      | MainPage         | No            |
| `/goods` | GoodsPage        | Yes           |
| `/*`     | Redirect to `/`  | —             |

## Environment Variables

| Variable       | Required | Description           |
| -------------- | -------- | --------------------- |
| `VITE_API_URL` | Yes      | DummyJSON base URL    |

## API Endpoints Used

| Method | Endpoint                             | Purpose                |
| ------ | ------------------------------------ | ---------------------- |
| POST   | `/auth/login`                        | Authenticate user      |
| GET    | `/auth/products?limit=20&skip=N`     | Fetch paginated goods  |
| GET    | `/auth/products/search?q=X&limit=20` | Search goods           |

## Test Credentials

DummyJSON provides test users. Example:

```
Username: emilys
Password: emilyspass
```

See [dummyjson.com/users](https://dummyjson.com/users) for more.
