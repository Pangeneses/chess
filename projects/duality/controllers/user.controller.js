const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const UserModel = require('../models/user.model');
const sanitizers = require('../services/sanitizer.service');
const addressService = require('../services/address.service');

/* =========================================================
   SCAN USERS (unchanged logic)
   ========================================================= */
const scanUsers = async (request, reply) => {
  try {
    const { regex = '', cursor = '', dir = 'down', limit = 10 } = request.query;
    const flags = 'u';
    const query = {};

    query.Username = sanitizers.tryCreateRegex(regex || '.*', flags);

    if (cursor) {
      try {
        const objectId = new mongoose.Types.ObjectId(cursor);
        query._id = dir === 'down' ? { $gt: objectId } : { $lt: objectId };
      } catch {
        return reply.status(400).send({ error: 'Invalid cursor ID' });
      }
    }

    const sortDirection = dir === 'down' ? 1 : -1;

    const users = await UserModel.find(query, { _id: 1, Username: 1 })
      .sort({ _id: sortDirection })
      .limit(parseInt(limit, 10))
      .lean();

    const result = dir === 'up' ? users.reverse() : users;

    reply.send(result.map((u) => ({ ID: u._id, Username: u.Username })));
  } catch (err) {
    console.error('Error scanning users:', err);
    reply.status(500).send({ error: 'Failed to scan users' });
  }
};

/* =========================================================
   LOGIN USER (unchanged, correct)
   ========================================================= */
const loginUser = async (request, reply) => {
  const { Username, Password } = request.body;

  try {
    if (!Username || !Password) {
      return reply.status(400).send({
        success: false,
        code: 'MISSING_CREDENTIALS',
        message: 'Missing credentials',
      });
    }

    const user = await UserModel.findOne({ Username });

    if (!user) {
      return reply.status(404).send({
        success: false,
        message: 'User not found',
      });
    }

    const isMatch = await bcrypt.compare(Password, user.Password);
    if (!isMatch) {
      return reply.status(401).send({
        success: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid username or password',
      });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        username: user.Username,
        role: user.Role,
      },
      process.env.JWT_SECRET,
      { expiresIn: '8h' },
    );

    const userData = user.toObject();
    userData.ID = userData._id;
    delete userData._id;
    delete userData.Password;
    delete userData.ReEnter;

    return reply.status(200).send({
      success: true,
      token,
      user: userData,
    });
  } catch (error) {
    console.error('Login error:', error);
    return reply.status(500).send({ success: false, message: 'Server error' });
  }
};

/* =========================================================
   CREATE USER 
   ========================================================= */
const createUser = async (request, reply) => {
  const formData = { ...request.body };

  try {
    if (!formData.Password || !formData.ReEnter) {
      return reply.status(400).send({
        success: false,
        message: 'Password is required.',
      });
    }

    if (formData.Password !== formData.ReEnter) {
      return reply.status(400).send({
        success: false,
        message: 'Passwords do not match.',
      });
    }

    if (formData.CellphoneRegion) {
      formData.CellphoneRegion = formData.CellphoneRegion.toUpperCase();
    }

    const normalized = addressService.validateAndNormalizeAddress(
      formData.AddressOne,
      formData.Country,
      formData.Post,
    );

    formData.AddressOne = normalized.addressLine;
    formData.Post = normalized.postalCode;

    const existing = await UserModel.findOne({ Username: formData.Username }).lean();
    if (existing) {
      return reply.status(409).send({
        success: false,
        message: 'Username already exists',
      });
    }

    const salt = await bcrypt.genSalt(10);
    formData.Password = await bcrypt.hash(formData.Password, salt);
    formData.ReEnter = formData.Password;

    const newUser = new UserModel(formData);
    await newUser.save();

    const userObj = newUser.toObject();
    userObj.ID = userObj._id;
    delete userObj._id;
    delete userObj.Password;
    delete userObj.ReEnter;

    reply.status(201).send({
      success: true,
      message: 'User created successfully',
      user: userObj,
    });
  } catch (error) {
    console.error('Error saving user:', error);
    reply.status(500).send({
      success: false,
      message: 'Error creating user',
    });
  }
};

/* =========================================================
   GET USER BY ID (unchanged)
   ========================================================= */
const getUserByID = async (request, reply) => {
  try {
    const user = await UserModel.findById(request.params.id).lean();
    if (!user) {
      return reply.status(404).send({ message: 'User not found' });
    }
    reply.send(user);
  } catch (err) {
    console.error('Failed to get user by ID:', err);
    reply.status(500).send({ message: 'Internal server error' });
  }
};

/* =========================================================
   UPDATE USER (FIXED: password hashing on change)
   ========================================================= */
const updateUser = async (request, reply) => {
  const { id } = request.params;
  const updateData = { ...request.body };

  try {
    if (updateData.CellphoneRegion) {
      updateData.CellphoneRegion = updateData.CellphoneRegion.toUpperCase();
    }

    const normalized = addressService.validateAndNormalizeAddress(
      updateData.AddressOne,
      updateData.Country,
      updateData.Post,
    );

    updateData.AddressOne = normalized.addressLine;
    updateData.Post = normalized.postalCode;

    if (updateData.Password || updateData.ReEnter) {
      if (updateData.Password !== updateData.ReEnter) {
        return reply.status(400).send({
          success: false,
          message: 'Passwords do not match.',
        });
      }

      const salt = await bcrypt.genSalt(10);
      updateData.Password = await bcrypt.hash(updateData.Password, salt);
      updateData.ReEnter = updateData.Password;
    } else {
      delete updateData.Password;
      delete updateData.ReEnter;
    }

    const user = await UserModel.findById(id);
    if (!user) {
      return reply.status(404).send({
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
    delete userObj.Password;
    delete userObj.ReEnter;

    reply.status(200).send({
      success: true,
      message: 'User updated successfully',
      user: userObj,
    });
  } catch (error) {
    console.error('Update error:', error);
    reply.status(500).send({
      success: false,
      message: 'Error updating user',
    });
  }
};

/* =========================================================
   GET PUBLIC USER (unchanged)
   ========================================================= */
const getPublicUserByID = async (request, reply) => {
  try {
    const user = await UserModel.findById(request.params.id)
      .select('Username FirstName LastName UserBio CreatedDate Country CellphoneRegion')
      .lean();

    if (!user) {
      return reply.status(404).send({ message: 'User not found' });
    }

    reply.status(200).send({
      ID: user._id,
      Username: user.Username,
      FirstName: user.FirstName,
      LastName: user.LastName,
      UserBio: user.UserBio,
      DateCreated: user.CreatedDate,
      Country: user.Country,
      CellphoneRegion: user.CellphoneRegion,
    });
  } catch (err) {
    console.error('Failed to get public user:', err);
    reply.status(500).send({ message: 'Internal server error' });
  }
};

module.exports = {
  scanUsers,
  loginUser,
  createUser,
  getUserByID,
  updateUser,
  getPublicUserByID,
};
