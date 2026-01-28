const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserModel = require('../models/user.model');

/* =========================================================
   CREATE USER
   ========================================================= */
const newUser = async (req, res) => {
    const formData = { ...req.body };

    try {
        if (!formData.UserPassword || !formData.UserReEnter) {
            return res.status(400).json({
                success: false,
                message: 'Password is required.',
            });
        }

        if (formData.UserPassword !== formData.UserReEnter) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match.',
            });
        }

        const existing = await UserModel.findOne({ UserName: formData.UserName }).lean();
        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'Username already exists',
            });
        }

        if (formData.UserEmail) {
            const existingEmail = await UserModel.findOne({ UserEmail: formData.UserEmail }).lean();
            if (existingEmail) {
                return res.status(409).json({
                    success: false,
                    message: 'Email already exists',
                });
            }
        }

        const salt = await bcrypt.genSalt(10);
        formData.UserPassword = await bcrypt.hash(formData.UserPassword, salt);
        formData.UserReEnter = formData.UserPassword;

        const newUserDoc = new UserModel({
            UserName: req.body.UserName,
            UserEmail: req.body.UserEmail,
            UserPassword: formData.UserPassword,
            UserSubscriptionTier: 0
        });
        await newUserDoc.save();

        const userObj = newUserDoc.toObject();
        userObj.ID = userObj._id;
        delete userObj._id;
        delete userObj.UserPassword;
        delete userObj.UserReEnter;

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            user: userObj,
        });
    } catch (error) {
        console.error('Error saving user:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating user',
        });
    }
};

/* =========================================================
   LOGIN USER
   ========================================================= */
const loginUser = async (req, res) => {
    const { UserName, UserPassword } = req.body;

    try {
        if (!UserName || !UserPassword) {
            return res.status(400).json({
                success: false,
                code: 'MISSING_CREDENTIALS',
                message: 'Missing credentials',
            });
        }

        const user = await UserModel.findOne({ UserName });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        const isMatch = await bcrypt.compare(UserPassword, user.UserPassword);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                code: 'INVALID_CREDENTIALS',
                message: 'Invalid username or password',
            });
        }

        const userData = user.toObject();
        userData.ID = userData._id;
        delete userData._id;
        delete userData.UserPassword;
        delete userData.UserReEnter;

        return res.status(200).json({ success: true, user: userData });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

/* =========================================================
   GET USER BY ID
   ========================================================= */
const getUserByID = async (req, res) => {
    try {
        const user = await UserModel.findById(req.params.id).lean();
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Remove sensitive data
        delete user.UserPassword;
        delete user.UserReEnter;

        res.status(200).json(user);
    } catch (err) {
        console.error('Failed to get user by ID:', err);
        res.status(500).json({ message: 'Internal server error' });
    }
};

/* =========================================================
   UPDATE USER
   ========================================================= */
const updateUser = async (req, res) => {
    const { id } = req.params;
    const updateData = { ...req.body };

    try {
        // Password update
        if (updateData.UserPassword || updateData.UserReEnter) {
            if (updateData.UserPassword !== updateData.UserReEnter) {
                return res.status(400).json({
                    success: false,
                    message: 'Passwords do not match.',
                });
            }

            const salt = await bcrypt.genSalt(10);
            updateData.UserPassword = await bcrypt.hash(updateData.UserPassword, salt);
            updateData.UserReEnter = updateData.UserPassword;
        } else {
            delete updateData.UserPassword;
            delete updateData.UserReEnter;
        }

        const user = await UserModel.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        Object.entries(updateData).forEach(([key, value]) => {
            user[key] = value;
        });

        await user.save();

        const userObj = user.toObject();
        userObj.ID = userObj._id;
        delete userObj._id;
        delete userObj.UserPassword;
        delete userObj.UserReEnter;

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            user: userObj,
        });
    } catch (error) {
        console.error('Update error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating user',
        });
    }
};

/* =========================================================
   DELETE USER
   ========================================================= */
const deleteUser = async (req, res) => {
    const { id } = req.params;

    try {
        const deleted = await UserModel.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (err) {
        console.error('Delete failed:', err);
        res.status(500).json({
            success: false,
            message: 'Failed to delete user'
        });
    }
};

module.exports = {
    newUser,
    loginUser,
    getUserByID,
    updateUser,
    deleteUser,
};