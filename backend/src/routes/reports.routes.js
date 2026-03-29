import { Router } from 'express';
import { dailyReport, monthlyReport, productReport } from '../controllers/reports.controller.js';

const router = Router();

router.get('/daily', dailyReport);
router.get('/monthly', monthlyReport);
router.get('/products', productReport);

export default router;
