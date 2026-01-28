const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const performerModel = require('../models/performer.model');
const sanitizers = require('../services/sanitizer.service');
const addressService = require('../services/address.service');

const newPerformer = async (req, res) => {
    try {
        const formData = { ...req.body };

        if (!formData.PerformerPassword || !formData.PerformerReEnter) {
            return res.status(400).send({ 
                success: false,
                message: 'Password is required.',
            });
        }

        if (formData.PerformerPassword !== formData.PerformerReEnter) {
            return res.status(400).send({  
                success: false,
                message: 'Passwords do not match.',
            });
        }

        if (formData.PerformerCellphoneRegion) {
            formData.PerformerCellphoneRegion = formData.PerformerCellphoneRegion.toUpperCase();
        }

        const normalized = addressService.validateAndNormalizeAddress(
            formData.PerformerAddressOne,
            formData.PerformerCountry,
            formData.PerformerPostalCode
        );

        formData.PerformerAddressOne = normalized.addressLine;
        formData.PerformerPostalCode = normalized.postalCode;

        const existing = await performerModel.findOne({ PerformerTag: formData.PerformerTag }).lean();
        if (existing) {
            return res.status(409).send({  
                success: false,
                message: 'Performer tag already exists',
            });
        }

        const salt = await bcrypt.genSalt(10);
        formData.PerformerPassword = await bcrypt.hash(formData.PerformerPassword, salt);
        formData.PerformerReEnter = formData.PerformerPassword;

        const newPerformerDoc = new performerModel(formData);
        await newPerformerDoc.save();

        const performerObj = newPerformerDoc.toObject();
        performerObj.ID = performerObj._id;
        delete performerObj._id;
        delete performerObj.PerformerPassword; 
        delete performerObj.PerformerReEnter;   

        res.status(201).send({  
            success: true,
            message: 'Performer created successfully',
            performer: performerObj,
        });
    } catch (error) {
        console.error('Error saving performer:', error);
        res.status(500).send({  
            success: false,
            message: 'Error creating performer',
        });
    }
};

const scanPerformers = async (request, reply) => {
    try {
        const { regex = '', cursor = '', dir = 'down', limit = 10 } = request.query;
        const flags = 'u';
        const query = {};

        query.PerformerTag = sanitizers.tryCreateRegex(regex || '.*', flags);

        if (cursor) {
            try {
                const objectId = new mongoose.Types.ObjectId(cursor);
                query._id = dir === 'down' ? { $gt: objectId } : { $lt: objectId };
            } catch {
                return reply.status(400).send({ error: 'Invalid cursor ID' });
            }
        }

        const sortDirection = dir === 'down' ? 1 : -1;

        const performers = await performerModel.find(query, { _id: 1, PerformerTag: 1 })
            .sort({ _id: sortDirection })
            .limit(parseInt(limit, 10))
            .lean();

        const result = dir === 'up' ? performers.reverse() : performers;

        reply.send(result.map(p => ({ ID: p._id, PerformerTag: p.PerformerTag })));
    } catch (err) {
        console.error('Error scanning performers:', err);
        reply.status(500).send({ error: 'Failed to scan performers' });
    }
};

const loginPerformer = async (request, reply) => {
    const { PerformerTag, PerformerPassword } = request.body;

    try {
        if (!PerformerTag || !PerformerPassword) {
            return reply.status(400).send({
                success: false,
                code: 'MISSING_CREDENTIALS',
                message: 'Missing credentials',
            });
        }

        const performer = await performerModel.findOne({ PerformerTag });

        if (!performer) {
            return reply.status(404).send({
                success: false,
                message: 'Performer not found',
            });
        }

        const isMatch = await bcrypt.compare(PerformerPassword, performer.PerformerPassword);
        if (!isMatch) {
            return reply.status(401).send({
                success: false,
                code: 'INVALID_CREDENTIALS',
                message: 'Invalid tag or password',
            });
        }

        const performerData = performer.toObject();
        performerData.ID = performerData._id;
        delete performerData._id;
        delete performerData.PerformerPassword;
        delete performerData.PerformerReEnter;

        return reply.status(200).send({ success: true, performer: performerData });
    } catch (error) {
        console.error('Login error:', error);
        return reply.status(500).send({ success: false, message: 'Server error' });
    }
};

const getPerformerByID = async (request, reply) => {
    try {
        const performer = await performerModel.findById(request.params.id).lean();
        if (!performer) {
            return reply.status(404).send({ message: 'Performer not found' });
        }
        reply.send(performer);
    } catch (err) {
        console.error('Failed to get performer by ID:', err);
        reply.status(500).send({ message: 'Internal server error' });
    }
};

const updatePerformer = async (request, reply) => {
    const { id } = request.params;
    const updateData = { ...request.body };

    try {
        if (updateData.PerformerCellphoneRegion) {
            updateData.PerformerCellphoneRegion = updateData.PerformerCellphoneRegion.toUpperCase();
        }

        const normalized = addressService.validateAndNormalizeAddress(
            updateData.PerformerAddressOne,
            updateData.PerformerCountry,
            updateData.PerformerPostalCode
        );

        updateData.PerformerAddressOne = normalized.addressLine;
        updateData.PerformerPostalCode = normalized.postalCode;

        if (updateData.PerformerPassword || updateData.PerformerReEnter) {
            if (updateData.PerformerPassword !== updateData.PerformerReEnter) {
                return reply.status(400).send({
                    success: false,
                    message: 'Passwords do not match.',
                });
            }

            const salt = await bcrypt.genSalt(10);
            updateData.PerformerPassword = await bcrypt.hash(updateData.PerformerPassword, salt);
            updateData.PerformerReEnter = updateData.PerformerPassword;
        } else {
            delete updateData.PerformerPassword;
            delete updateData.PerformerReEnter;
        }

        const performer = await performerModel.findById(id);
        if (!performer) {
            return reply.status(404).send({
                success: false,
                message: 'Performer not found',
            });
        }

        Object.entries(updateData).forEach(([key, value]) => {
            performer[key] = value;
        });

        await performer.save();

        const performerObj = performer.toObject();
        performerObj.ID = performerObj._id;
        delete performerObj._id;
        delete performerObj.PerformerPassword;
        delete performerObj.PerformerReEnter;

        reply.status(200).send({
            success: true,
            message: 'Performer updated successfully',
            performer: performerObj,
        });
    } catch (error) {
        console.error('Update error:', error);
        reply.status(500).send({
            success: false,
            message: 'Error updating performer',
        });
    }
};

const getPublicPerformerByID = async (request, reply) => {
    try {
        const performer = await performerModel.findById(request.params.id)
            .select('PerformerTag PerformerFirstName PerformerLastName PerformerBio PerformerCreatedDate PerformerCountry PerformerCellphoneRegion')
            .lean();

        if (!performer) {
            return reply.status(404).send({ message: 'Performer not found' });
        }

        reply.status(200).send({
            ID: performer._id,
            PerformerTag: performer.PerformerTag,
            FirstName: performer.PerformerFirstName,
            LastName: performer.PerformerLastName,
            Bio: performer.PerformerBio,
            DateCreated: performer.PerformerCreatedDate,
            Country: performer.PerformerCountry,
            CellphoneRegion: performer.PerformerCellphoneRegion,
        });
    } catch (err) {
        console.error('Failed to get public performer:', err);
        reply.status(500).send({ message: 'Internal server error' });
    }
};

const deletePerformer = async (request, reply) => {
    const { id } = request.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return reply.status(400).send({ error: 'Invalid performer ID' });
    }

    try {
        const deleted = await performerModel.findByIdAndDelete(id);

        if (!deleted) {
            return reply.status(404).send({ 
                success: false,
                message: 'Performer not found' 
            });
        }

        return reply.status(200).send({ 
            success: true,
            message: 'Performer deleted successfully' 
        });
    } catch (err) {
        console.error('Delete failed:', err);
        reply.status(500).send({ 
            success: false,
            message: 'Failed to delete performer' 
        });
    }
};

module.exports = {
    newPerformer,
    scanPerformers,
    loginPerformer,
    getPerformerByID,
    updatePerformer,
    getPublicPerformerByID,
    deletePerformer,
};