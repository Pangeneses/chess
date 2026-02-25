const express = require('express');
const nodemailer = require('nodemailer');

const router = express.Router();

const { uploadMemory } = require('../../middleware/multer.middleware');

router.post(
  '/send',
  uploadMemory.fields([
    { name: 'img001', maxCount: 1 },
    { name: 'img002', maxCount: 1 },
    { name: 'img003', maxCount: 1 },
    { name: 'img004', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const { title, message } = req.body;

      // Build attachments array
      const attachments = [];

      const addAttachment = (fieldName) => {
        const file = req.files?.[fieldName]?.[0];
        if (file) {
          attachments.push({
            filename: file.originalname,
            content: file.buffer,
            contentType: file.mimetype,
          });
        }
      };

      addAttachment('img001');
      addAttachment('img002');
      addAttachment('img003');
      addAttachment('img004');

      const transporter = nodemailer.createTransport({
        host: 'localhost',
        port: 25,
        secure: false,
        tls: {
          rejectUnauthorized: false,
        },
      });

      await transporter.sendMail({
        from: '"Contact Form" <no-reply@pangeneses.com>',
        to: 'admin@pangeneses.com',
        subject: `Contact Form: ${title}`,
        text: message,
        attachments,
      });

      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, error: 'Email failed' });
    }
  },
);

module.exports = router;
