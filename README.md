# Goodstock | JIT Inventory & POS

A retail inventory and point-of-sale starter built around one operational loop: record sales, reduce on-hand stock with an audit movement, estimate demand from sale history, and calculate replenishment suggestions using supplier lead times, safety days, minimum quantities, and pack sizes.

## Current implementation

- React + TypeScript dashboard with responsive layout, light/dark preference, inventory filters, alerts, POS cart, payment method selection, and JIT recommendations.
- POS checkout is transactional in the API: it locks inventory rows, rejects insufficient available stock, creates the sale, sale lines and payment record, decrements stock, and writes `SALE` movements in one transaction.
- Purchase orders can be created from a supplier/product selection and received through a transactional endpoint that updates inventory and records `PURCHASE_RECEIPT` movements.
- JIT API derives average demand from sale lines over a configurable 7–90 day window and uses each product's supplier lead time, safety days, MOQ, and pack size.
- Flyway migrations create the relational schema and seed eight categories, five suppliers, 30 products across several stock-health states, and 100 historical demo sales.
- When the API is not reachable, the frontend runs in local demo mode and persists stock changes in browser local storage. A rejected API checkout never changes local stock.

This is a functional first project slice, not yet a production-ready fulfillment system. Login/JWT, role enforcement, complete product/supplier/purchase-order CRUD, payment-provider integration, report exports, and database-backed customer management remain to be implemented. Several secondary dashboard figures are sample presentation data. Do not deploy this starter with real customer or payment data.

## Requirements

- Java 21 or newer (the project targets Java 21)
- Maven 3.9+
- MySQL 8+
- Node.js 20.19+ or 22.12+ and npm
- MySQL 8+

## Install tools on Windows

Install a Java 21 JDK, Maven 3.9+, Node.js LTS, and MySQL 8+ using the official installers:

- Java: [Microsoft Build of OpenJDK](https://learn.microsoft.com/java/openjdk/download)
- Maven: [Apache Maven installation](https://maven.apache.org/install.html)
- Node.js and npm: [Node.js downloads](https://nodejs.org/en/download)
- MySQL: [MySQL Community Server](https://dev.mysql.com/downloads/mysql/)

Open a new terminal after installation and verify with `java -version`, `mvn -version`, `node --version`, and `npm --version`.

## Database setup

Create a database and a restricted application user in MySQL, or let the configured MySQL URL create the local database for development:

```sql
CREATE DATABASE jit_inventory CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'jit_app'@'localhost' IDENTIFIED BY 'change-this-password';
GRANT ALL PRIVILEGES ON jit_inventory.* TO 'jit_app'@'localhost';
```

Flyway runs migrations automatically when the API starts. Seed migrations are intended for an empty development database.

## Environment

The backend reads these environment variables; defaults are for a local MySQL development setup:

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/jit_inventory?...` | JDBC URL |
| `DB_USERNAME` | `root` | MySQL user |
| `DB_PASSWORD` | empty | MySQL password |
| `SERVER_PORT` | `8080` | API port |

Set them in PowerShell before starting the API, for example:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/jit_inventory?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = 'jit_app'
$env:DB_PASSWORD = 'change-this-password'
```

## Run

Start the API from the `backend` directory:

```powershell
mvn spring-boot:run
```

The Vite dev server proxies `/api` requests to `http://localhost:8080`. In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

## API slice

- `GET /api/health`
- `GET /api/products`
- `GET /api/jit/recommendations?windowDays=30`
- `POST /api/pos/sales`
- `POST /api/purchases`
- `POST /api/purchases/{id}/receive`

Example checkout body:

```json
{
  "cashierName": "Alex Morgan",
  "customerName": "Walk-in customer",
  "paymentMethod": "CARD",
  "discountAmount": 0,
  "items": [{ "productId": 1, "quantity": 2 }]
}
```

The accepted methods are `CASH`, `CARD`, and `UPI`. The API returns a receipt with an invoice number; database errors and business-rule violations use a consistent JSON error body.

The reorder point uses lead-time demand **plus** safety stock. This is the conventional inventory-control formula: the safety stock is a buffer and raises the point at which a replenishment should be triggered.

## Demo

The seeded database includes sample products and 100 historical sales. There is no authentication or demo password in this first slice; the displayed manager name is presentation-only. Browser-only mode uses local storage and is not shared with the database.

## Tests

Run backend tests from `backend`:

```powershell
mvn test
```

The focused JIT calculator tests cover lead-time and safety-stock coverage, pack-size rounding, demand changes, stock status, and nonnegative order quantities.
