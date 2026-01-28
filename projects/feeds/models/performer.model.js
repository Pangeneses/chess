const mongoose = require('mongoose');

const PerformerSchema = new mongoose.Schema({
    PerformerAvatar: {
        type: String,
        required: [true, `Performer requires avatar.`],
        validate: {
            validator: function (v) {
                return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|webp)$/.test(v);
            },
            message: props => `Performer avatar file shouldn't include special characters.`
        }
    },
    PerformerBio: {
        type: String,
        required: [true, `Performer requires bio.`],
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9 .,!?'"()&%:;_\-\n\r]+$/.test(v);
            },
            message: props => `Performer bio shouldn't include special characters.`
        }
    },
    PerformerBioVideo: {
        type: String,
        required: [true, `Performer requires video bio.`],
        validate: {
            validator: function (v) {
                return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|webp)$/.test(v);
            },
            message: props => `Performer bio video shouldn't include special characters.`
        }
    },
    PerformerTag: {
        type: String,
        required: [true, `Performer requires tag.`],
        unique: true,
        minlength: 3,
        maxlength: 50,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9]+$/.test(v);
            },
            message: props => `Performer tag shouldn't include special characters.`
        },
        index: true
    },
    PerformerFirstName: {
        type: String,
        required: [true, `Performer requires first name.`],
        minlength: 1,
        maxlength: 50,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z-]+$/.test(v);
            },
            message: props => `Performer first name shouldn't include special characters.`
        }
    },
    PerformerLastName: {
        type: String,
        required: [true, `Performer requires last name.`],
        minlength: 1,
        maxlength: 50,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z-]+$/.test(v);
            },
            message: props => `Performer last name shouldn't include special characters.`
        }
    },
    PerformerAddressOne: {
        type: String,
        required: [true, `Performer requires address.`],
        maxlength: 200,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9-. ]+$/.test(v);
            },
            message: props => `Performer address one shouldn't include special characters.`
        }
    },
    PerformerAddressTwo: {
        type: String,
        maxlength: 200,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9-. ]+$/.test(v);
            },
            message: props => `Performer address two shouldn't include special characters.`
        }
    },
    PerformerCity: {
        type: String,
        required: [true, `Performer requires city.`],
        maxlength: 100,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z- ]+$/.test(v);
            },
            message: props => `Performer city shouldn't include special characters.`
        }
    },
    PerformerRegion: {
        type: String,
        required: [true, `Performer requires city.`],
        maxlength: 100,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z- ]+$/.test(v);
            },
            message: props => `Performer region shouldn't include special characters.`
        }
    },
    PerformerPostalCode: {
        type: String,
        required: [true, `Performer requires postal code.`],
        maxlength: 20,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9 ]+$/.test(v);
            },
            message: props => `Performer postal code shouldn't include special characters.`
        }
    },
    PerformerCountry: {
        type: String,
        required: [true, `Performer requires country.`],
        maxlength: 100,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z- ]+$/.test(v);
            },
            message: props => `Performer country shouldn't include special characters.`
        }
    },
    PerformerEMail: {
        type: String,
        required: [true, `Performer requires email.`],
        lowercase: true
    },
    PerformerCellphone: {
        type: String,
        required: [true, `Performer requires cellphone.`],
        validate: {
            validator: function (v) {
                return /^\+[0-9]{7,15}$/.test(v);
            },
            message: props => `Performer cellphone improper format.`
        }
    },
    PerformerDateOfBirth: {
        type: Date,
        required: [true, `Performer requires DOB.`],
    },
    PerformerPassword: {
        type: String,
        required: [true, `Performer requires Password.`],
        minlength: 8,
        maxlength: 30,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9!@#$%^&*()]+$/.test(v);
            },
            message: props => `Performer invalid password char a-z A-Z 0-9 !@#$%^&*().`
        }
    },
    PerformerReEnter: {
        type: String,
        required: [true, `Performer required to re-enter password.`],
        minlength: 8,
        maxlength: 30,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9!@#$%^&*()]+$/.test(v);
            },
            message: props => `Performer invalid password char a-z A-Z 0-9 !@#$%^&*().`
        }
    },
    PerformerRole: {
        type: String,
        enum: ['Admin', 'Performer'],
        default: 'Performer'
    },
    PerformerCreatedDate: {
        type: Date,
        default: Date.now
    },
    PerformerLegal: {
        type: String,
        required: [true, `Performer requires legal document.`],
        validate: {
            validator: function (v) {
                return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png)$/.test(v);
            },
            message: props => `Performer legal filename shouldn't include special characters.`
        }
    }
});

module.exports = mongoose.model('PerformerModel', PerformerSchema);
