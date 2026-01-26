const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    UserName: {
        type: String,
        required: [true, 'User requires username.'],
        unique: true,
        minlength: 3,
        maxlength: 50,
        validate: {
            validator: function(v) {
                return /^[a-zA-Z0-9_]+$/.test(v);
            },
            message: props => `Username shouldn't include special characters.`
        },
        index: true
    },
    UserEmail: {
        type: String,
        required: false,
        lowercase: true,
        sparse: true, // Allows null/undefined but enforces unique if present
        unique: true,
        validate: {
            validator: function(v) {
                if (!v) return true; // Optional
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
            },
            message: props => `Invalid email format.`
        }
    },
    UserCreated: {
        type: Date,
        default: Date.now,
        immutable: true
    },
    UserSubscriptionToken: {
        type: String,
        required: false,
        unique: true,
        sparse: true,
        validate: {
            validator: function(v) {
                if (!v) return true;
                return /^[a-zA-Z0-9]+$/.test(v);
            },
            message: props => `Subscription token invalid format.`
        }
    },
    UserSubscriptionTier: {
        type: Number,
        required: [true, 'User requires subscription tier.'],
        default: 0,
        min: [0, 'User subscription tier must be minimum 0.'],
        max: [6, 'User subscription tier must be maximum 6.']
    },
    UserPassword: {
        type: String,
        required: [true, 'User requires password.'],
        minlength: 8,
        maxlength: 100, // Bcrypt hash length
        validate: {
            validator: function(v) {
                return /^[a-zA-Z0-9!@#$%^&*()]+$/.test(v);
            },
            message: props => `User invalid password char a-z A-Z 0-9 !@#$%^&*().`
        }
    },
    UserReEnter: {
        type: String,
        required: [true, 'User required to re-enter password.'],
        minlength: 8,
        maxlength: 100,
        validate: {
            validator: function(v) {
                return /^[a-zA-Z0-9!@#$%^&*()]+$/.test(v);
            },
            message: props => `User invalid password char a-z A-Z 0-9 !@#$%^&*().`
        }
    }
});

module.exports = mongoose.model('UserModel', UserSchema);