import { Router } from 'express';
import { getEvents } from '../controllers/eventController.js';
import validateRequest from '../middleware/validateRequest.js';
import { listEventsValidator } from '../validators/eventValidator.js';

const router = Router();

router.get('/', validateRequest(listEventsValidator), getEvents);

export default router;
