const express = require("express");
const router = express.Router();

const {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    adjustStock,
    getLowStockProducts,
    getCategorySummary
} = require("../controllers/productController");

router.post("/", createProduct);
router.get("/", getAllProducts);

// Report routes - keep before /:id
router.get("/low-stock", getLowStockProducts);
router.get("/summary", getCategorySummary);

router.put("/:id", updateProduct);
router.patch("/:id/stock", adjustStock);
router.delete("/:id", deleteProduct);
router.get("/:id", getProductById);

module.exports = router;
