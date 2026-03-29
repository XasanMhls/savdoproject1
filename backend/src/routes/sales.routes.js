import { Router } from 'express';
import { createSale, deleteSale, getSales } from '../controllers/sales.controller.js';

const router = Router();

router.get('/', getSales);
router.post('/', createSale);
router.delete('/:id', deleteSale);

export default router;
