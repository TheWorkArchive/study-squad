const API_BASE = 'http://localhost:3001/api';

class StudySquadApp {
    constructor() {
        this.currentUser = null;
        this.courses = [];
        this.groups = [];
        this.init();
    }

    async init() {
        await this.loadCourses();
        this.setupEventListeners();
    }

    async loadCourses() {
        // Hardcoded courses - no backend connection needed
        this.courses = [
            { code: 'CS101', name: 'Introduction to Computer Science' },
            { code: 'MATH201', name: 'Calculus I' },
            { code: 'PHY101', name: 'Physics Fundamentals' },
            { code: 'ENG101', name: 'English Composition' },
            { code: 'BIO101', name: 'Biology Basics' }
        ];
        this.renderCourses();
    }

    renderCourses() {
        const container = document.getElementById('courses-list');
        container.innerHTML = this.courses.map(course => `
            <label class="course-checkbox">
                <input type="checkbox" name="courses" value="${course.code}">
                ${course.code} - ${course.name}
            </label>
        `).join('');

        // Also populate course dropdowns
        const courseSelects = ['course-filter', 'group-course'];
        courseSelects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="">All Courses</option>' + 
                    this.courses.map(course => 
                        `<option value="${course.code}">${course.code} - ${course.name}</option>`
                    ).join('');
            }
        });
    }

    setupEventListeners() {
        // Registration form
        document.getElementById('registration-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.registerUser();
        });

        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Create group modal
        document.getElementById('create-group-btn').addEventListener('click', () => {
            this.openCreateGroupModal();
        });

        document.querySelector('.close').addEventListener('click', () => {
            this.closeCreateGroupModal();
        });

        document.getElementById('create-group-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createGroup();
        });

        // Course filter
        document.getElementById('course-filter').addEventListener('change', () => {
            this.loadGroups();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('create-group-modal');
            if (e.target === modal) {
                this.closeCreateGroupModal();
            }
        });
    }

    async registerUser() {
        const selectedCourses = Array.from(document.querySelectorAll('input[name="courses"]:checked'))
                                   .map(cb => cb.value);

        if (selectedCourses.length === 0) {
            alert('Please select at least one course');
            return;
        }

        const userData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            courses: selectedCourses
        };

        // For demo, just proceed without backend
        this.currentUser = { ...userData, id: 1 };
        this.showDashboard();
        this.loadGroups();
    }

    showDashboard() {
        document.getElementById('registration-screen').classList.remove('active');
        document.getElementById('dashboard-screen').classList.add('active');
        document.getElementById('user-name').textContent = this.currentUser.name;
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');

        // Load data for the tab
        if (tabName === 'find-groups') {
            this.loadGroups();
        } else if (tabName === 'my-groups') {
            this.loadMyGroups();
        }
    }

    async loadGroups() {
        const courseFilter = document.getElementById('course-filter').value;
        
        // Sample groups for demo
        this.groups = [
            {
                id: 1,
                name: "CS101 Study Warriors",
                courseCode: "CS101",
                creator: "Alice Johnson",
                description: "Weekly study sessions focusing on programming fundamentals",
                maxSize: 6,
                members: ["Alice Johnson", "Bob Smith"],
                createdAt: new Date()
            },
            {
                id: 2,
                name: "Calculus Masters",
                courseCode: "MATH201",
                creator: "Charlie Brown",
                description: "Tackling difficult calculus problems together",
                maxSize: 4,
                members: ["Charlie Brown"],
                createdAt: new Date(Date.now() - 86400000)
            }
        ];

        let filteredGroups = this.groups;
        if (courseFilter) {
            filteredGroups = this.groups.filter(group => group.courseCode === courseFilter);
        }

        this.renderGroups(filteredGroups, 'groups-list');
    }

    renderGroups(groups, containerId) {
        const container = document.getElementById(containerId);
        
        if (groups.length === 0) {
            container.innerHTML = '<p class="no-groups">No study groups found. Create the first one!</p>';
            return;
        }

        container.innerHTML = groups.map(group => `
            <div class="group-card">
                <div class="group-header">
                    <div class="group-name">${group.name}</div>
                    <div class="group-course">${group.courseCode}</div>
                </div>
                <div class="group-description">${group.description}</div>
                <div class="group-meta">
                    <span>👥 ${group.members.length}/${group.maxSize} members</span>
                    <span>Created by ${group.creator}</span>
                </div>
                <button onclick="app.joinGroup(${group.id})" class="btn-primary" style="margin-top: 10px;">
                    Join Group
                </button>
            </div>
        `).join('');
    }

    loadMyGroups() {
        const myGroups = this.groups.filter(group => 
            group.members.includes(this.currentUser.name)
        );
        this.renderGroups(myGroups, 'my-groups-list');
    }

    openCreateGroupModal() {
        document.getElementById('create-group-modal').style.display = 'block';
    }

    closeCreateGroupModal() {
        document.getElementById('create-group-modal').style.display = 'none';
    }

    async createGroup() {
        const groupData = {
            name: document.getElementById('group-name').value,
            courseCode: document.getElementById('group-course').value,
            creator: this.currentUser.name,
            description: document.getElementById('group-description').value,
            maxSize: parseInt(document.getElementById('group-size').value)
        };

        // For demo, just add to local groups
        groupData.id = this.groups.length + 1;
        groupData.members = [this.currentUser.name];
        groupData.createdAt = new Date();
        
        this.groups.push(groupData);
        this.closeCreateGroupModal();
        document.getElementById('create-group-form').reset();
        this.loadGroups();
        this.switchTab('find-groups');
        alert('Group created successfully!');
    }

    joinGroup(groupId) {
        const group = this.groups.find(g => g.id === groupId);
        if (group && !group.members.includes(this.currentUser.name)) {
            group.members.push(this.currentUser.name);
            alert(`You've joined ${group.name}!`);
            this.loadGroups();
        }
    }
}

// Initialize the app when the page loads
const app = new StudySquadApp();