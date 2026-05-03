const express = require("express");
const taskController = require("../controllers/taskController");
const validateRequest = require("../middlewares/validateRequest");
const {
  taskIdValidator,
  createTaskValidator,
  updateTaskValidator
} = require("../validators/taskValidators");

const router = express.Router();

router.post("/", createTaskValidator, validateRequest, taskController.createTask);
router.get("/", taskController.getAllTasks);
router.patch(
  "/:id",
  taskIdValidator,
  updateTaskValidator,
  validateRequest,
  taskController.updateTask
);
router.patch(
  "/:id/complete",
  taskIdValidator,
  validateRequest,
  taskController.markTaskCompleted
);
router.delete(
  "/:id",
  taskIdValidator,
  validateRequest,
  taskController.deleteTask
);

module.exports = router;
