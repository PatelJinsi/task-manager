const { body, param } = require("express-validator");
const mongoose = require("mongoose");

const taskIdValidator = [
  param("id")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Task id is invalid.")
];

const createTaskValidator = [
  body("title")
    .exists({ values: "falsy" })
    .withMessage("Task title is required.")
    .bail()
    .isString()
    .withMessage("Task title must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Task title cannot be empty."),
  body("description")
    .optional()
    .isString()
    .withMessage("Task description must be a string.")
    .trim(),
  body("date")
    .optional({ values: "null" })
    .isISO8601({ strict: true })
    .withMessage("Task date must be a valid date in YYYY-MM-DD format.")
];

const updateTaskValidator = [
  body("title")
    .optional()
    .isString()
    .withMessage("Task title must be a string.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Task title cannot be empty."),
  body("description")
    .optional()
    .isString()
    .withMessage("Task description must be a string.")
    .trim(),
  body("date")
    .optional({ values: "null" })
    .isISO8601({ strict: true })
    .withMessage("Task date must be a valid date in YYYY-MM-DD format.")
];

module.exports = {
  taskIdValidator,
  createTaskValidator,
  updateTaskValidator
};
