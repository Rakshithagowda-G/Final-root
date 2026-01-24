import express from 'express';
import {
    startChat,
    getChats,
    getMessages,
    sendMessage,
    getChatUsers,
    deleteChat,
    clearChatMessages
} from '../controllers/chat.controller.js';
import { requireAnyAuth } from '../middlewares/requireAnyAuth.js';

const router = express.Router();

router.use(requireAnyAuth);

router.post('/start', startChat);
router.get('/', getChats);
router.get('/users', getChatUsers);
router.get('/available-users', getChatUsers);
router.get('/chat-users', getChatUsers);
router.get('/:chatId/messages', getMessages);
router.post('/:chatId/message', sendMessage);
router.delete('/:chatId', deleteChat);
router.delete('/:chatId/messages', clearChatMessages);

export default router;
