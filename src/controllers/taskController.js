const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");

const createTask = async (req, res, next) => {
  try {
    const { title, description, date } = req.body;

    const task = await Task.create({
      title,
      description,
      date
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      data: task
    });
  } catch (error) {
    return next(error);
  }
};

const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    return next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    if (Object.prototype.hasOwnProperty.call(req.body, "completed")) {
      throw new ApiError(
        400,
        "Use /api/tasks/:id/complete endpoint to mark task as completed."
      );
    }

    const updatePayload = {};
    const allowedFields = ["title", "description", "date"];

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updatePayload[field] = req.body[field];
      }
    }

    if (Object.keys(updatePayload).length === 0) {
      throw new ApiError(
        400,
        "Provide at least one updatable field: title, description, or date."
      );
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updatePayload, {
      new: true,
      runValidators: true
    });

    if (!task) {
      throw new ApiError(404, "Task not found.");
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      data: task
    });
  } catch (error) {
    return next(error);
  }
};

const markTaskCompleted = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      throw new ApiError(404, "Task not found.");
    }

    if (task.completed) {
      throw new ApiError(400, "Task is already marked as completed.");
    }

    task.completed = true;
    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task marked as completed.",
      data: task
    });
  } catch (error) {
    return next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      throw new ApiError(404, "Task not found.");
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
      data: task
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createTask,
  getAllTasks,
  updateTask,
  markTaskCompleted,
  deleteTask
};
