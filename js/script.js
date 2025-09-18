class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.render();
    }

    bindEvents() {
        // Form submission
        document.getElementById('todoForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // Filter dropdown
        document.getElementById('filterBtn').addEventListener('click', () => {
            this.toggleFilterMenu();
        });

        // Filter options
        document.querySelectorAll('.filter-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
                this.hideFilterMenu();
            });
        });

        // Delete all button
        document.getElementById('deleteAllBtn').addEventListener('click', () => {
            this.deleteAll();
        });

        // Close filter menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.filter-dropdown')) {
                this.hideFilterMenu();
            }
        });

        // Input validation
        document.getElementById('todoInput').addEventListener('input', (e) => {
            this.validateInput(e.target);
        });

        document.getElementById('dateInput').addEventListener('change', (e) => {
            this.validateDate(e.target);
        });
    }

    validateInput(input) {
        const text = input.value.trim();
        
        // Reset styling
        input.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        
        if (text.length < 3 && text.length > 0) {
            input.style.borderColor = '#fc8181';
            return false;
        }
        
        if (text.length > 100) {
            input.style.borderColor = '#fc8181';
            return false;
        }
        
        return true;
    }

    validateDate(input) {
        const selectedDate = new Date(input.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Reset styling
        input.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        
        if (selectedDate < today) {
            input.style.borderColor = '#fc8181';
            return false;
        }
        
        return true;
    }

    addTodo() {
        const todoInput = document.getElementById('todoInput');
        const dateInput = document.getElementById('dateInput');
        
        const text = todoInput.value.trim();
        const date = dateInput.value;
        
        // Validate inputs
        const isTextValid = this.validateInput(todoInput);
        const isDateValid = this.validateDate(dateInput);
        
        if (!text) {
            todoInput.style.borderColor = '#fc8181';
            return;
        }
        
        if (!date) {
            dateInput.style.borderColor = '#fc8181';
            return;
        }
        
        if (!isTextValid || !isDateValid) {
            return;
        }

        // Create new todo
        const newTodo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(newTodo);
        this.saveTodos();
        this.render();
        
        // Reset form
        todoInput.value = '';
        dateInput.value = '';
        
        // Reset input styling
        todoInput.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        dateInput.style.borderColor = 'rgba(255, 255, 255, 0.1)';
    }

    deleteTodo(id) {
        const row = document.querySelector(`[data-id="${id}"]`);
        if (row) {
            row.classList.add('removing');
            setTimeout(() => {
                this.todos = this.todos.filter(todo => todo.id !== id);
                this.saveTodos();
                this.render();
            }, 300);
        }
    }

    toggleComplete(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    deleteAll() {
        if (this.todos.length === 0) return;
        
        if (confirm('Are you sure you want to delete all tasks?')) {
            this.todos = [];
            this.saveTodos();
            this.render();
        }
    }

    toggleFilterMenu() {
        const menu = document.getElementById('filterMenu');
        menu.classList.toggle('show');
    }

    hideFilterMenu() {
        const menu = document.getElementById('filterMenu');
        menu.classList.remove('show');
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter option
        document.querySelectorAll('.filter-option').forEach(option => {
            option.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.render();
    }

    getFilteredTodos() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return this.todos.filter(todo => {
            switch (this.currentFilter) {
                case 'completed':
                    return todo.completed;
                case 'pending':
                    return !todo.completed && new Date(todo.date) >= today;
                case 'overdue':
                    return !todo.completed && new Date(todo.date) < today;
                default:
                    return true;
            }
        });
    }

    getTaskStatus(todo) {
        if (todo.completed) {
            return 'completed';
        }
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todoDate = new Date(todo.date);
        
        if (todoDate < today) {
            return 'overdue';
        }
        
        return 'pending';
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'
        });
    }

    render() {
        const tableBody = document.getElementById('tableBody');
        const filteredTodos = this.getFilteredTodos();

        if (filteredTodos.length === 0) {
            tableBody.innerHTML = '<div class="no-task">No task found</div>';
            return;
        }

        tableBody.innerHTML = filteredTodos.map(todo => {
            const status = this.getTaskStatus(todo);
            const formattedDate = this.formatDate(todo.date);
            
            return `
                <div class="task-row" data-id="${todo.id}">
                    <div class="task-text ${todo.completed ? 'completed' : ''}">${this.escapeHtml(todo.text)}</div>
                    <div class="task-date">${formattedDate}</div>
                    <div class="task-status">
                        <span class="status-badge status-${status}">${status}</span>
                    </div>
                    <div class="task-actions">
                        ${!todo.completed ? 
                            `<button class="action-btn complete-btn" onclick="app.toggleComplete(${todo.id})">Complete</button>` :
                            `<button class="action-btn undo-btn" onclick="app.toggleComplete(${todo.id})">Undo</button>`
                        }
                        <button class="action-btn delete-btn" onclick="app.deleteTodo(${todo.id})">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }
}

// Initialize the app
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});