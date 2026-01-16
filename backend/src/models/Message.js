export class Message {
  constructor(id, roomId, sender, content) {
    this.id = id;
    this.roomId = roomId;
    this.sender = sender;
    this.content = content;
    this.timestamp = new Date();
  }
}