# Inventory and Data Management System

## 1. Project Overview

The Inventory and Data Management System is a RESTful API developed using Node.js, Express.js, MongoDB, and Mongoose.

It allows users to manage product records, track stock quantities, search and filter products, and generate inventory reports.

## 2. Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- dotenv
- Postman

## 3. Project Features

- Create new products
- Retrieve all products
- Retrieve a single product by ID
- Update product details
- Delete products
- Restock products
- Record product sales
- Filter products by category and price
- Search products by name
- Sort products
- Paginate product results
- Generate low-stock reports
- Generate category-wise inventory summaries
- Validate product information
- Centralized error handling

## 4. Project Folder Structure

InventorySystem/
|
|-- config/
|   |-- db.js
|
|-- controllers/
|   |-- productController.js
|
|-- middleware/
|   |-- errorMiddleware.js
|
|-- models/
|   |-- Product.js
|
|-- routes/
|   |-- productRoutes.js
|
|-- .env
|-- .gitignore
|-- package.json
|-- server.js
|-- README.md

## 5. Installation and Setup

### Step 1: Install dependencies

Run:

npm install

### Step 2: Configure environment variables

Create a .env file in the root directory:

PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/inventory_db

### Step 3: Start MongoDB

Make sure the MongoDB service is running on your computer.

### Step 4: Start the development server

npm run dev

The API will run at:

http://localhost:5000

## 6. API Documentation

Base URL:

http://localhost:5000/api/products

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/products | Create a product |
| GET | /api/products | Get all products |
| GET | /api/products/:id | Get product by ID |
| PUT | /api/products/:id | Update product |
| PATCH | /api/products/:id/stock | Restock or record a sale |
| DELETE | /api/products/:id | Delete product |
| GET | /api/products/low-stock | Get low-stock products |
| GET | /api/products/summary | Get category-wise inventory summary |

## 7. Filtering, Sorting and Pagination

The GET /api/products endpoint supports the following query parameters:

| Parameter | Description | Example |
|-----------|-------------|---------|
| category | Filter by category | ?category=Electronics |
| minPrice | Minimum product price | ?minPrice=1000 |
| maxPrice | Maximum product price | ?maxPrice=5000 |
| search | Search by product name | ?search=mouse |
| sort | Sort products | ?sort=price |
| page | Page number | ?page=1 |
| limit | Products per page | ?limit=10 |

Example:

GET /api/products?category=Electronics&minPrice=500&sort=-price&page=1&limit=5

## 8. Product Creation Example

POST /api/products

Request body:

{
    "name": "Wireless Mouse",
    "sku": "MOUSE101",
    "category": "Electronics",
    "price": 1500,
    "quantity": 10,
    "reorderLevel": 5,
    "supplier": "ABC Electronics"
}

## 9. Stock Adjustment Example

PATCH /api/products/:id/stock

Restock request:

{
    "action": "restock",
    "quantity": 5
}

Sale request:

{
    "action": "sale",
    "quantity": 2
}

The API prevents sales when sufficient stock is unavailable.

## 10. Inventory Reports

### Low-Stock Report

GET /api/products/low-stock

Returns products whose available quantity is less than or equal to their reorder level.

### Category-wise Summary

GET /api/products/summary

Returns category-wise information including:

- Total products
- Total quantity
- Total inventory value
- Average product price

## 11. Validation and Error Handling

The application uses Mongoose validation and centralized Express error-handling middleware.

It handles:

- Missing required fields
- Negative prices
- Negative quantities
- Duplicate SKU values
- Invalid MongoDB IDs
- Invalid routes
- Unexpected server errors

## 12. Testing

All API endpoints can be tested using Postman.

The application was tested for product creation, retrieval, updating, deletion, stock adjustment, filtering, sorting, pagination, inventory reports, and error handling.

## 13. Conclusion

The Inventory and Data Management System provides a structured REST API for managing inventory operations.

It demonstrates backend development concepts including RESTful routing, database integration, Mongoose schemas, CRUD operations, aggregation pipelines, query handling, validation, and centralized error handling.
