// DOM Elements
const todoForm = document.getElementById('todo-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearAllBtn = document.getElementById('clear-all');
const allCount = document.getElementById('all-count');
const pendingCount = document.getElementById('pending-count');
const completedCount = document.getElementById('completed-count');

// State
let tasks = [];
let currentFilter = 'all';
let editingTaskId = null;

// Initialize App
function init() {
    loadTasksFromStorage();
    renderTasks();
    updateCounts();
}

// Load tasks from localStorage
function loadTasksFromStorage() {
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
}

// Save tasks to localStorage
function saveTasksToStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Add or Update Task
todoForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const taskText = taskInput.value.trim();
    
    if (taskText === '') {
        shakeInput();
        return;
    }

    if (editingTaskId !== null) {
        // Update existing task
        const task = tasks.find(t => t.id === editingTaskId);
        if (task) {
            task.text = taskText;
            editingTaskId = null;
            taskInput.placeholder = 'Add a new task...';
        }
    } else {
        // Add new task
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.unshift(newTask);
    }

    taskInput.value = '';
    saveTasksToStorage();
    renderTasks();
    updateCounts();
});

// Render Tasks
function renderTasks() {
    taskList.innerHTML = '';

    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        showEmptyState();
        return;
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div class="task-content">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                       onchange="toggleTask(${task.id})">
                <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
            </div>
            <div class="task-actions">
                <button class="edit-btn" onclick="editTask(${task.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        taskList.appendChild(li);
    });
}

// Get Filtered Tasks
function getFilteredTasks() {
    switch(currentFilter) {
        case 'pending':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        default:
            return tasks;
    }
}

// Toggle Task Completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        renderTasks();
        updateCounts();
    }
}

// Edit Task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        taskInput.value = task.text;
        taskInput.focus();
        editingTaskId = id;
        taskInput.placeholder = 'Editing task...';
    }
}

// Delete Task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasksToStorage();
        renderTasks();
        updateCounts();
    }
}

// Show Empty State
function showEmptyState() {
    let message = 'No tasks yet. Add one above!';
    
    if (currentFilter === 'pending') {
        message = 'No pending tasks! 🎉';
    } else if (currentFilter === 'completed') {
        message = 'No completed tasks yet.';
    }

    taskList.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-clipboard-list"></i>
            <p>${message}</p>
        </div>
    `;
}

// Update Task Counts
function updateCounts() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    allCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;
}

// Filter Buttons
filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        renderTasks();
    });
});

// Clear All Tasks
clearAllBtn.addEventListener('click', function() {
    if (tasks.length === 0) {
        return;
    }
    
    if (confirm('Are you sure you want to delete all tasks?')) {
        tasks = [];
        saveTasksToStorage();
        renderTasks();
        updateCounts();
    }
});

// Shake Input Animation
function shakeInput() {
    taskInput.style.animation = 'shake 0.5s';
    taskInput.style.borderColor = '#ff7675';
    setTimeout(() => {
        taskInput.style.animation = '';
        taskInput.style.borderColor = '';
    }, 500);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize the app
init();