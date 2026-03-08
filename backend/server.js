const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors({
    origin: "http://localhost:8000",
    credentials: true
}));
app.use(express.json());

// Sample university courses for demo
const SAMPLE_COURSES = [
  { code: 'CS101', name: 'Introduction to Computer Science' },
  { code: 'MATH201', name: 'Calculus I' },
  { code: 'PHY101', name: 'Physics Fundamentals' },
  { code: 'ENG101', name: 'English Composition' },
  { code: 'BIO101', name: 'Biology Basics' }
];

// Simple in-memory database for demo
class DemoDatabase {
  constructor() {
    this.users = [];
    this.studyGroups = [];
    this.messages = [];
    this.nextId = 1;
  }

  addUser(user) {
    user.id = this.nextId++;
    this.users.push(user);
    return user;
  }

  findUsersByCourse(courseCode) {
    return this.users.filter(user => 
      user.courses.some(course => course.code === courseCode)
    );
  }

  createStudyGroup(group) {
    group.id = this.nextId++;
    group.members = [group.creator];
    this.studyGroups.push(group);
    return group;
  }

  addMessage(message) {
    message.id = this.nextId++;
    message.timestamp = new Date();
    this.messages.push(message);
    return message;
  }

  getMessages(groupId) {
    return this.messages.filter(msg => msg.groupId === groupId)
                       .sort((a, b) => a.timestamp - b.timestamp);
  }
}

const db = new DemoDatabase();

// Routes
app.get('/api/courses', (req, res) => {
  res.json(SAMPLE_COURSES);
});

app.post('/api/register', (req, res) => {
  const { name, email, courses } = req.body;
  
  const user = {
    name,
    email,
    courses: courses.map(courseCode => 
      SAMPLE_COURSES.find(c => c.code === courseCode)
    ).filter(Boolean),
    createdAt: new Date()
  };

  const savedUser = db.addUser(user);
  res.json({ success: true, user: savedUser });
});

app.get('/api/users/:courseCode', (req, res) => {
  const { courseCode } = req.params;
  const users = db.findUsersByCourse(courseCode);
  res.json(users);
});

app.post('/api/groups', (req, res) => {
  const { name, courseCode, creator, description, maxSize } = req.body;
  
  const group = {
    name,
    courseCode,
    creator,
    description,
    maxSize: maxSize || 6,
    members: [creator],
    createdAt: new Date()
  };

  const savedGroup = db.createStudyGroup(group);
  res.json({ success: true, group: savedGroup });
});

app.post('/api/messages', (req, res) => {
  const { groupId, sender, content } = req.body;
  
  const message = {
    groupId,
    sender,
    content,
    timestamp: new Date()
  };

  const savedMessage = db.addMessage(message);
  res.json({ success: true, message: savedMessage });
});

app.get('/api/messages/:groupId', (req, res) => {
  const { groupId } = req.params;
  const messages = db.getMessages(parseInt(groupId));
  res.json(messages);
});

app.listen(PORT, () => {
  console.log(`Study Squad backend running on http://localhost:${PORT}`);
});