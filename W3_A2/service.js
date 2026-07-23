class TaskService {
  constructor(repository) {
    this.repository = repository;
  }
  async getAllTasks() { return await this.repository.getAll(); }
  async getTask(id) { return await this.repository.getById(id); }
  async createTask(title) {
    if (!title || title.trim() === '') throw new Error('title is required');
    return await this.repository.create(title);
  }
  async updateTask(id, updates) { return await this.repository.update(id, updates); }
  async deleteTask(id) { return await this.repository.delete(id); }
}

module.exports = TaskService;
