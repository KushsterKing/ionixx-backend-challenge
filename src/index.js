"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Middleware to instrument response times in milliseconds
app.use((req, res, next) => {
    const start = process.hrtime();
    res.on('finish', () => {
        const diff = process.hrtime(start);
        const timeInMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(3);
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} - Response Time: ${timeInMs} ms`);
    });
    next();
});
const historicOrders = [];
// Helper to get next trading day (Monday through Friday)
function getNextTradingDay(fromDate = new Date()) {
    const date = new Date(fromDate);
    const day = date.getDay();
    if (day === 0) {
        date.setDate(date.getDate() + 1); // Sunday -> Monday
    }
    else if (day === 6) {
        date.setDate(date.getDate() + 2); // Saturday -> Monday
    }
    return date.toISOString().split('T')[0];
}
/**
 * POST /api/orders/split
 */
app.post('/api/orders/split', (req, res) => {
    try {
        const { partnerUserId, orderType, totalAmount, decimalPlaces = 2, modelPortfolio } = req.body;
        if (!partnerUserId) {
            return res.status(400).json({ error: 'partnerUserId is required' });
        }
        if (!orderType || !['BUY', 'SELL'].includes(orderType)) {
            return res.status(400).json({ error: 'orderType must be either "BUY" or "SELL"' });
        }
        if (typeof totalAmount !== 'number' || totalAmount <= 0) {
            return res.status(400).json({ error: 'totalAmount must be a positive number' });
        }
        if (!Array.isArray(modelPortfolio) || modelPortfolio.length === 0) {
            return res.status(400).json({ error: 'modelPortfolio must be a non-empty array' });
        }
        const totalWeight = modelPortfolio.reduce((sum, item) => sum + (item.weightPercentage || 0), 0);
        if (Math.abs(totalWeight - 100) > 0.01) {
            return res.status(400).json({ error: `Model portfolio weights must sum to 100%. Current sum: ${totalWeight}%` });
        }
        const decimals = typeof decimalPlaces === 'number' && decimalPlaces >= 0 ? decimalPlaces : 2;
        const executionDate = getNextTradingDay();
        const items = modelPortfolio.map((item) => {
            const { stock, weightPercentage, price } = item;
            if (!stock || typeof weightPercentage !== 'number') {
                throw new Error('Each portfolio item must have stock symbol and weightPercentage');
            }
            // Requirement: Fixed price of $100 unless partner passes market price
            const pricePerShare = typeof price === 'number' && price > 0 ? price : 100;
            const allocatedAmount = Number(((totalAmount * weightPercentage) / 100).toFixed(2));
            const rawShares = allocatedAmount / pricePerShare;
            const shares = Number(rawShares.toFixed(decimals));
            return {
                stock,
                weightPercentage,
                allocatedAmount,
                shares,
                pricePerShare
            };
        });
        const orderId = `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const orderRecord = {
            orderId,
            partnerUserId,
            orderType,
            totalAmount,
            decimalPlaces: decimals,
            executionDate,
            items,
            createdAt: new Date().toISOString()
        };
        historicOrders.push(orderRecord);
        return res.status(201).json({
            message: 'Order split successfully',
            order: orderRecord
        });
    }
    catch (err) {
        return res.status(400).json({ error: err.message || 'Invalid request payload' });
    }
});
/**
 * GET /api/orders
 */
app.get('/api/orders', (req, res) => {
    const { partnerUserId } = req.query;
    let orders = historicOrders;
    if (partnerUserId) {
        orders = historicOrders.filter(o => o.partnerUserId === partnerUserId);
    }
    return res.status(200).json({
        count: orders.length,
        orders
    });
});
/**
 * GET /api/orders/:orderId
 */
app.get('/api/orders/:orderId', (req, res) => {
    const { orderId } = req.params;
    const order = historicOrders.find(o => o.orderId === orderId);
    if (!order) {
        return res.status(404).json({ error: 'Order not found' });
    }
    return res.status(200).json({ order });
});
// Health check endpoint
app.get('/health', (req, res) => {
    return res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});
// Only listen if run directly
if (process.env.NODE_ENV !== 'test') {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Ionixx Backend Challenge API running on port ${PORT}`);
    });
}
exports.default = app;
