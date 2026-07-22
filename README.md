# Mini Order Management API

A simple backend API for a local online marketplace: a customer can create an order, and an admin can view all orders and update order status.

## Tech Stack

- Node.js + Express
- PostgreSQL
- Sequelize (ORM + migrations)

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your local Postgres credentials and an admin key:
   ```
   APP_PORT=8000

   DB_HOST=localhost
   DB_USER=postgres
   DB_PASSWORD=
   DB_NAME=mini_order_management
   DB_PORT=5432

   ADMIN_API_KEY=change_this_admin_key
   ```
3. Create the database (name must match `DB_NAME`), then run migrations:
   ```
   npx sequelize-cli db:migrate
   ```
4. Start the server:
   ```
   npm start
   ```
   Server runs on `http://localhost:8000` (or your `APP_PORT`).

## Database / Data Structure

A single `Orders` table. There is no separate User/Vendor/Product tables. Customer name, vendor name, and product name are stored directly on the order as plain fields alongside quantity, unit price, delivery address, computed total, and status, since the task stated a simple order management flow capturing that information per order, there is no mention of managing vendors/products/customers as their own entities and designing foreign keys or inter table relationships.

Assumption: The task specifies a simple order flow capturing this information per order, with no requirement to manage vendors, products, or customers as independent entities or introduce foreign key relationships across tables, so I kept the schema flat per the "do not overbuild" instruction.

| Column           | Type      | Notes                                                                 |
|------------------|-----------|------------------------------------------------------------------------|
| id               | INTEGER   | Primary key, auto-increment                                            |
| customerName     | STRING    | Required                                                                |
| vendorName       | STRING    | Required                                                                |
| productName      | STRING    | Required                                                                |
| quantity         | INTEGER   | Required, must be a positive integer                                    |
| unitPrice        | FLOAT     | Required, must be a positive number                                     |
| totalAmount      | FLOAT     | Calculated server-side as `quantity * unitPrice`                        |
| deliveryAddress  | STRING    | Required                                                                |
| status           | ENUM      | `Pending`, `Confirmed`, `Ready for Pickup`, `Delivered`, `Cancelled`. Defaults to `Pending` |
| createdAt/updatedAt | DATE   | Managed automatically by Sequelize                                     |

Status values are defined once in `constants/orderStatus.js` and shared by the model and the controller, so there's a single source of truth for valid statuses.

## API Endpoints

Base URL: `http://localhost:8000`

| Method | Endpoint              | Access | Description                          |
|--------|-----------------------|--------|---------------------------------------|
| GET    | `/health`             | Public | Health check                          |
| POST   | `/orders`             | Public (customer) | Create a new order              |
| GET    | `/orders`             | Admin  | List all orders                       |
| PATCH  | `/orders/:id/status`  | Admin  | Update an order's status              |

Admin routes require an `x-admin-key` header matching `ADMIN_API_KEY` in `.env`.

Assumption: The task didn't mention setting up a user login/session system, so I opted for a lightweight shared-secret gate, and not a full authentication/authrization flow.

### POST /orders

Request body:
```json
{
  "customerName": "Adedamola Olawale",
  "vendorName": "Afectro Solars",
  "productName": "50W Solar Panel",
  "quantity": 2,
  "unitPrice": 45000,
  "deliveryAddress": "12, Lakeside Lodge"
}
```

Response `201`:
```json
{
    "status": "Pending",
    "id": 4,
    "customerName": "Adedamola Olawale",
    "vendorName": "Afectro Solars",
    "productName": "50W Solar Panel",
    "quantity": 2,
    "unitPrice": 45000,
    "totalAmount": 90000,
    "deliveryAddress": "12, Lakeside Lodge",
    "updatedAt": "2026-07-22T13:59:06.796Z",
    "createdAt": "2026-07-22T13:59:06.796Z"
}
```

Validation errors return `400` with an `errors` array, e.g. missing required fields, non-positive/non-integer `quantity`, or zero/negative `unitPrice`.

### GET /orders

Headers: `x-admin-key: <ADMIN_API_KEY>`

Response `200`: array of all orders, most recent first. Returns `401` if the admin key is missing or incorrect.

Response `200`:

```json
[
    {
        "id": 4,
        "customerName": "Adedamola Olawale",
        "vendorName": "Afectro Solars",
        "productName": "50W Solar Panel",
        "quantity": 2,
        "unitPrice": 45000,
        "totalAmount": 90000,
        "deliveryAddress": "12, Lakeside Lodge",
        "status": "Pending",
        "createdAt": "2026-07-22T13:59:06.796Z",
        "updatedAt": "2026-07-22T13:59:06.796Z"
    },
    {
        "id": 3,
        "customerName": "Adewale Daniel",
        "vendorName": "Pleasure Arts",
        "productName": "Picture Frame",
        "quantity": 5,
        "unitPrice": 8000,
        "totalAmount": 40000,
        "deliveryAddress": "15 Peace Avenue Lodge",
        "status": "Confirmed",
        "createdAt": "2026-07-22T13:53:19.817Z",
        "updatedAt": "2026-07-22T14:01:43.687Z"
    },
    {
        "id": 2,
        "customerName": "Ade Ola",
        "vendorName": "Matty Declutter",
        "productName": "Window Curtains",
        "quantity": 3,
        "unitPrice": 6000,
        "totalAmount": 18000,
        "deliveryAddress": "15 Lakeside Lodge",
        "status": "Pending",
        "createdAt": "2026-07-22T13:46:20.884Z",
        "updatedAt": "2026-07-22T13:46:20.884Z"
    },
    {
        "id": 1,
        "customerName": "Sola Davids",
        "vendorName": "Dapson Gadgets",
        "productName": "Iphone 16 Pro Max",
        "quantity": 1,
        "unitPrice": 1150000,
        "totalAmount": 1150000,
        "deliveryAddress": "12 Sir Alade St",
        "status": "Confirmed",
        "createdAt": "2026-07-22T10:19:41.518Z",
        "updatedAt": "2026-07-22T10:19:53.639Z"
    }
]
```

### PATCH /orders/:id/status

Headers: `x-admin-key: <ADMIN_API_KEY>`

Request body:
```json
{ "status": "Confirmed" }
```

- `400` if `status` is missing or not one of the five allowed values.
- `404` if the order id doesn't exist.
- `200` with the updated order on success.

## Testing

I tested the following scenarios with Postman:

- Creating an order without a body of valid data, got a `400` error response code with descriptive error messages stating the required body values.
- Creating an order with valid data, got a `201` success response code, and confirming `totalAmount` is calculated correctly.
- Creating an order with invalid data (missing required fields, negative/zero quantity, zero or negative price) and confirming `400` with descriptive error messages.
- Fetching all orders without an `x-admin-key` header and confirming `401`.
- Fetching all orders with a valid `x-admin-key` and confirming the created order is returned.
- Updating an order's status with a valid status and confirming it persists.
- Updating an order's status with an invalid status value and confirming `400`.
- Updating a non-existent order id and confirming `404`.

## Screenshots

![Testing creating order without body of valid data](./screenshots/order-without-valid-data.png)

![Creating a successful order](./screenshots/create-order-success.png)

![Creating Order with missing required values](./screenshots/create-order-with-missing-required-values.png)

![Fetching all orders without admin header key](./screenshots/fetch-order-without-admin-header-key.png)

![Fetching all orders with valid admin header key](./screenshots/fetch-order-with-admin-header-key.png)

![Updating an order with a valid status](./screenshots/update-an-order-with-a-valid-status.png)

![Updating an order with an invalid status](./screenshots/update-an-order-with-an-invalid-status.png)

![Updating an ordrt with a non-existent order id](./screenshots/update-an-order-with-a-non-existent-order-id.png)