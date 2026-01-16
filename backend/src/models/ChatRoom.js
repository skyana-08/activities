export class ChatRoom {
  constructor(id, name, createdBy) {
    this.id = id;
    this.name = name;
    this.createdBy = createdBy;
    this.createdAt = new Date();
    this.users = [];
    this.messages = [];
  }

  addUser(userId) {
    if (!this.users.includes(userId)) {
      this.users.push(userId);
    }
  }

  removeUser(userId) {
    this.users = this.users.filter(user => user !== userId);
  }

  addMessage(message) {
    this.messages.push(message);
    // Keep only last 100 messages per room
    if (this.messages.length > 100) {
      this.messages = this.messages.slice(-100);
    }
  }
}