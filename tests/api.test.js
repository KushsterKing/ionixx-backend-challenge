"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const index_1 = __importDefault(require("../src/index"));
describe('Ionixx Backend Developer Technical Challenge API', () => {
    it('should return health status', async () => {
        const res = await (0, supertest_1.default)(index_1.default).get('/health');
        expect(res.status).toEqual(200);
        expect(res.body.status).toEqual('OK');
    });
    it('should split order successfully with default stock price $100', async () => {
        const payload = {
            partnerUserId: 'test_user_1',
            orderType: 'BUY',
            totalAmount: 100,
            decimalPlaces: 2,
            modelPortfolio: [
                { stock: 'AAPL', weightPercentage: 60 },
                { stock: 'TSLA', weightPercentage: 40 }
            ]
        };
        const res = await (0, supertest_1.default)(index_1.default).post('/api/orders/split').send(payload);
        expect(res.status).toEqual(201);
        expect(res.body.order).toBeDefined();
        expect(res.body.order.items.length).toEqual(2);
        expect(res.body.order.items[0].stock).toEqual('AAPL');
        expect(res.body.order.items[0].allocatedAmount).toEqual(60);
        expect(res.body.order.items[0].shares).toEqual(0.6);
        expect(res.body.order.items[1].stock).toEqual('TSLA');
        expect(res.body.order.items[1].allocatedAmount).toEqual(40);
        expect(res.body.order.items[1].shares).toEqual(0.4);
        expect(res.body.order.executionDate).toBeDefined();
    });
    it('should take custom stock price priority over default $100', async () => {
        const payload = {
            partnerUserId: 'test_user_2',
            orderType: 'BUY',
            totalAmount: 1000,
            decimalPlaces: 3,
            modelPortfolio: [
                { stock: 'AAPL', weightPercentage: 50, price: 200 },
                { stock: 'GOOGL', weightPercentage: 50, price: 100 }
            ]
        };
        const res = await (0, supertest_1.default)(index_1.default).post('/api/orders/split').send(payload);
        expect(res.status).toEqual(201);
        expect(res.body.order.items[0].pricePerShare).toEqual(200);
        expect(res.body.order.items[0].shares).toEqual(2.5); // 500 / 200 = 2.5
        expect(res.body.order.items[1].pricePerShare).toEqual(100);
        expect(res.body.order.items[1].shares).toEqual(5.0); // 500 / 100 = 5.0
    });
    it('should reject model portfolio weights not summing to 100%', async () => {
        const payload = {
            partnerUserId: 'test_user_3',
            orderType: 'BUY',
            totalAmount: 100,
            modelPortfolio: [
                { stock: 'AAPL', weightPercentage: 50 },
                { stock: 'TSLA', weightPercentage: 40 }
            ]
        };
        const res = await (0, supertest_1.default)(index_1.default).post('/api/orders/split').send(payload);
        expect(res.status).toEqual(400);
        expect(res.body.error).toBeDefined();
    });
    it('should retrieve historic orders', async () => {
        const res = await (0, supertest_1.default)(index_1.default).get('/api/orders');
        expect(res.status).toEqual(200);
        expect(res.body.count).toBeGreaterThan(0);
        expect(Array.isArray(res.body.orders)).toBeTruthy();
    });
});
