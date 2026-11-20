const Product = require("../models/Product");

// CREATE PRODUCT
exports.createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// GET ALL PRODUCTS WITH FILTERING, SORTING AND PAGINATION
exports.getAllProducts = async (req, res, next) => {
    try {
        const {
            category,
            minPrice,
            maxPrice,
            search,
            sort = "-createdAt",
            page = 1,
            limit = 10
        } = req.query;

        // Filtering
        const filter = {};

        if (category) {
            filter.category = new RegExp(`^${category}$`, "i");
        }

        if (search) {
            filter.name = { $regex: search, $options: "i" };
        }

        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};

            if (minPrice !== undefined) {
                filter.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.price.$lte = Number(maxPrice);
            }
        }

        // Validate price filters
        if (
            (minPrice !== undefined && (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||
            (maxPrice !== undefined && (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)) ||
            (minPrice !== undefined && maxPrice !== undefined && Number(minPrice) > Number(maxPrice))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price range"
            });
        }

        // Sorting
        const allowedSortFields = ["name", "price", "quantity", "createdAt"];
        const sortFields = sort.split(",");

        const sortOptions = {};

        for (const field of sortFields) {
            const cleanField = field.startsWith("-")
                ? field.substring(1)
                : field;

            if (!allowedSortFields.includes(cleanField)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid sort field"
                });
            }

            sortOptions[cleanField] = field.startsWith("-") ? -1 : 1;
        }

        // Pagination
        const currentPage = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isInteger(currentPage) ||
            !Number.isInteger(pageLimit) ||
            currentPage < 1 ||
            pageLimit < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Page and limit must be positive integers"
            });
        }

        const skip = (currentPage - 1) * pageLimit;

        const total = await Product.countDocuments(filter);

        const products = await Product.find(filter)
            .sort(sortOptions)
            .skip(skip)
            .limit(pageLimit);

        res.status(200).json({
            success: true,
            total,
            page: currentPage,
            totalPages: Math.ceil(total / pageLimit),
            count: products.length,
            products
        });

    } catch (error) {
        next(error);
    }
};

// GET SINGLE PRODUCT
exports.getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE PRODUCT
exports.updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// DELETE PRODUCT
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

// RESTOCK AND SALE
exports.adjustStock = async (req, res, next) => {
    try {
        const { action, quantity } = req.body;

        if (!["restock", "sale"].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Action must be restock or sale"
            });
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive integer"
            });
        }

        const update = action === "restock"
            ? { $inc: { quantity: quantity } }
            : { $inc: { quantity: -quantity } };

        const filter = { _id: req.params.id };

        if (action === "sale") {
            filter.quantity = { $gte: quantity };
        }

        const product = await Product.findOneAndUpdate(
            filter,
            update,
            { new: true, runValidators: true }
        );

        if (!product) {
            const existing = await Product.findById(req.params.id);

            return res.status(existing ? 400 : 404).json({
                success: false,
                message: existing ? "Insufficient stock" : "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: action === "restock"
                ? "Stock restocked successfully"
                : "Sale completed successfully",
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// LOW STOCK REPORT
exports.getLowStockProducts = async (req, res, next) => {
    try {
        const products = await Product.aggregate([
            {
                $match: {
                    $expr: {
                        $lte: ["$quantity", "$reorderLevel"]
                    }
                }
            },
            {
                $project: {
                    name: 1,
                    sku: 1,
                    category: 1,
                    quantity: 1,
                    reorderLevel: 1,
                    supplier: 1,
                    price: 1,
                    stockValue: {
                        $multiply: ["$price", "$quantity"]
                    }
                }
            },
            {
                $sort: { quantity: 1 }
            }
        ]);

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });

    } catch (error) {
        next(error);
    }
};

// CATEGORY-WISE INVENTORY SUMMARY
exports.getCategorySummary = async (req, res, next) => {
    try {
        const summary = await Product.aggregate([
            {
                $group: {
                    _id: "$category",
                    totalProducts: { $sum: 1 },
                    totalQuantity: { $sum: "$quantity" },
                    totalInventoryValue: {
                        $sum: { $multiply: ["$price", "$quantity"] }
                    },
                    averagePrice: { $avg: "$price" }
                }
            },
            {
                $project: {
                    _id: 0,
                    category: "$_id",
                    totalProducts: 1,
                    totalQuantity: 1,
                    totalInventoryValue: 1,
                    averagePrice: 1
                }
            },
            {
                $sort: { category: 1 }
            }
        ]);

        res.status(200).json({
            success: true,
            count: summary.length,
            data: summary
        });

    } catch (error) {
        next(error);
    }
};
