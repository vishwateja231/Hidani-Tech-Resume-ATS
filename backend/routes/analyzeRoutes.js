import { Router } from 'express';
import multer from 'multer';
import { analyzeResumeAndJob, getHistory, getHistoryById, deleteMatch } from '../controllers/analyzeController.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/analyze', upload.single('resume'), analyzeResumeAndJob);
router.get('/history', getHistory);
router.get('/history/:id', getHistoryById);
router.delete('/history/:id', deleteMatch);

export default router;
