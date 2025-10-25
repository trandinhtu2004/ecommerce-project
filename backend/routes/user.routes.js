// routes/user.routes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');

// POST /api/users/register
router.post('/register', userController.registerUser);

// POST /api/users/login (TÍNH NĂNG MỚI)
router.post('/login', userController.loginUser);

module.exports = router;