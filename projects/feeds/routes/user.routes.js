const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');

// Create user
router.post('/', userController.newUser);

// Login user
router.post('/login', userController.loginUser);

// Get user by ID
router.get('/:id', userController.getUserByID);

// Update user
router.patch('/:id', userController.updateUser);
router.put('/:id', userController.updateUser);

// Delete user
router.delete('/:id', userController.deleteUser);

module.exports = router;