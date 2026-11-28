const { body } = require('express-validator');

const requestContactValidation = [
  body('message')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('الرسالة لا يمكن أن تتجاوز 200 حرف')
];

module.exports = {
  requestContactValidation
};