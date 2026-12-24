import { Router } from 'express';
import notificationService from './notification.service.js';
import { authentication } from '../../common/middleware/auth.middleware.js';
import { validation } from '../../common/middleware/validation.middleware.js';
import { idParamsSchema } from '../posts/post.validation.js';
import { notificationQuerySchema } from './notification.validation.js';
import { paginationQuerySchema } from '../posts/post.validation.js';

const router = Router();

router.use(authentication);

router.get('/', validation({ query: notificationQuerySchema }), notificationService.getMyNotifications);
router.get('/trash', validation({ query: paginationQuerySchema }), notificationService.getTrash);
router.patch('/seen-all', notificationService.markAllAsSeen);
router.patch('/:id/seen', validation({ params: idParamsSchema }), notificationService.markAsSeen);
router.delete('/:id', validation({ params: idParamsSchema }), notificationService.deleteNotification);
router.patch('/:id/restore', validation({ params: idParamsSchema }), notificationService.restoreNotification);

export default router;
