process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../src/app");
const Task = require("../src/models/Task");

jest.mock("../src/models/Task");

describe("Task routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("POST /api/tasks returns 400 for empty title", async () => {
    const response = await request(app).post("/api/tasks").send({
      title: "   ",
      description: "sample"
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed.");
  });

  test("POST /api/tasks creates a task", async () => {
    const mockTask = {
      _id: "507f191e810c19729de860ea",
      title: "Learn Node.js",
      description: "Read docs",
      date: "2026-06-15T00:00:00.000Z",
      completed: false
    };

    Task.create.mockResolvedValue(mockTask);

    const response = await request(app).post("/api/tasks").send({
      title: "Learn Node.js",
      description: "Read docs",
      date: "2026-06-15"
    });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.title).toBe("Learn Node.js");
    expect(Task.create).toHaveBeenCalledWith({
      title: "Learn Node.js",
      description: "Read docs",
      date: "2026-06-15"
    });
  });

  test("POST /api/tasks returns 400 for invalid date", async () => {
    const response = await request(app).post("/api/tasks").send({
      title: "Learn Node.js",
      description: "Read docs",
      date: "15/06/2026"
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed.");
  });

  test("GET /api/tasks returns task list", async () => {
    const mockTasks = [
      {
        _id: "507f191e810c19729de860ea",
        title: "Task 1",
        description: "A",
        completed: false
      }
    ];

    Task.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(mockTasks)
    });

    const response = await request(app).get("/api/tasks");

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(1);
  });

  test("PATCH /api/tasks/:id/complete returns 400 if already completed", async () => {
    Task.findById.mockResolvedValue({
      _id: "507f191e810c19729de860ea",
      title: "Done task",
      description: "",
      completed: true,
      save: jest.fn()
    });

    const response = await request(app).patch(
      "/api/tasks/507f191e810c19729de860ea/complete"
    );

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Task is already marked as completed.");
  });

  test("PATCH /api/tasks/:id returns 400 for invalid id", async () => {
    const response = await request(app).patch("/api/tasks/invalid-id").send({
      title: "Updated"
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("PATCH /api/tasks/:id updates task date", async () => {
    const updatedTask = {
      _id: "507f191e810c19729de860ea",
      title: "Task with date",
      description: "A",
      date: "2026-06-20T00:00:00.000Z",
      completed: false
    };

    Task.findByIdAndUpdate.mockResolvedValue(updatedTask);

    const response = await request(app)
      .patch("/api/tasks/507f191e810c19729de860ea")
      .send({ date: "2026-06-20" });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Task.findByIdAndUpdate).toHaveBeenCalledWith(
      "507f191e810c19729de860ea",
      { date: "2026-06-20" },
      {
        new: true,
        runValidators: true
      }
    );
  });

  test("DELETE /api/tasks/:id returns 404 for unknown task", async () => {
    Task.findByIdAndDelete.mockResolvedValue(null);

    const response = await request(app).delete(
      "/api/tasks/507f191e810c19729de860ea"
    );

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
