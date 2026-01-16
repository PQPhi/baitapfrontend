// ===== TODO LIST =====
class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.editingId = null;
        this.init();
    }

    // Khởi tạo ứng dụng
    init() {
        this.renderTodos();
        this.attachEventListeners();
    }

    // Lắng nghe sự kiện
    attachEventListeners() {
        const addBtn = document.getElementById('addTodoBtn');
        const todoInput = document.getElementById('todoInput');
        const searchInput = document.getElementById('todoSearch');

        addBtn.addEventListener('click', () => this.addTodo());
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });
        searchInput.addEventListener('input', (e) => this.searchTodos(e.target.value));
    }

    // Thêm todo mới
    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();

        if (text === '') {
            alert('Vui lòng nhập công việc!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderTodos();
        input.value = '';
    }

    // Xóa todo
    deleteTodo(id) {
        if (confirm('Bạn có chắc muốn xóa công việc này?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.renderTodos();
        }
    }

    // Chuyển trạng thái hoàn thành
    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
        }
    }

    // Bắt đầu chỉnh sửa
    startEdit(id) {
        this.editingId = id;
        this.renderTodos();
        const input = document.querySelector(`#todo-${id} .todo-edit-input`);
        if (input) {
            input.focus();
            input.select();
        }
    }

    // Lưu chỉnh sửa
    saveEdit(id) {
        const input = document.querySelector(`#todo-${id} .todo-edit-input`);
        const newText = input.value.trim();

        if (newText === '') {
            alert('Công việc không được để trống!');
            return;
        }

        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.text = newText;
            this.editingId = null;
            this.saveTodos();
            this.renderTodos();
        }
    }

    // Hủy chỉnh sửa
    cancelEdit() {
        this.editingId = null;
        this.renderTodos();
    }

    // Tìm kiếm todo
    searchTodos(query) {
        const filtered = this.todos.filter(todo => 
            todo.text.toLowerCase().includes(query.toLowerCase())
        );
        this.renderTodos(filtered);
    }

    // Hiển thị danh sách todo
    renderTodos(todosToRender = this.todos) {
        const todoList = document.getElementById('todoList');
        
        if (todosToRender.length === 0) {
            todoList.innerHTML = '<p style="text-align: center; color: #ECF0F1; padding: 20px;">Chưa có công việc nào.</p>';
            return;
        }

        todoList.innerHTML = todosToRender.map(todo => {
            const isEditing = this.editingId === todo.id;
            
            return `
                <li class="todo-item ${todo.completed ? 'completed' : ''} ${isEditing ? 'editing' : ''}" id="todo-${todo.id}">
                    <input type="checkbox" 
                           class="todo-checkbox" 
                           ${todo.completed ? 'checked' : ''} 
                           onchange="todoApp.toggleTodo(${todo.id})">
                    
                    ${isEditing ? `
                        <input type="text" 
                               class="todo-edit-input" 
                               value="${todo.text}"
                               onkeypress="if(event.key === 'Enter') todoApp.saveEdit(${todo.id})">
                    ` : `
                        <span class="todo-text">${todo.text}</span>
                    `}
                    
                    <div class="todo-actions">
                        ${isEditing ? `
                            <button class="todo-btn todo-btn-edit" onclick="todoApp.saveEdit(${todo.id})">Lưu</button>
                            <button class="todo-btn todo-btn-delete" onclick="todoApp.cancelEdit()">Hủy</button>
                        ` : `
                            <button class="todo-btn todo-btn-edit" onclick="todoApp.startEdit(${todo.id})">Sửa</button>
                            <button class="todo-btn todo-btn-delete" onclick="todoApp.deleteTodo(${todo.id})">Xóa</button>
                        `}
                    </div>
                </li>
            `;
        }).join('');
    }

    // Lưu vào localStorage
    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    // Tải từ localStorage
    loadTodos() {
        const stored = localStorage.getItem('todos');
        return stored ? JSON.parse(stored) : [];
    }
}

// ===== WEATHER API =====
class WeatherApp {
    constructor() {
        this.apiKey = '895284fb2d2c50a520ea537456963d9c'; // OpenWeatherMap API key miễn phí
        this.init();
    }

    init() {
        const btn = document.getElementById('getWeatherBtn');
        const input = document.getElementById('cityInput');

        btn.addEventListener('click', () => this.getWeather());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.getWeather();
        });
    }

    async getWeather() {
        const input = document.getElementById('cityInput');
        const city = input.value.trim();
        const display = document.getElementById('weatherDisplay');

        if (city === '') {
            display.innerHTML = '<p class="weather-error">Vui lòng nhập tên thành phố!</p>';
            return;
        }

        display.innerHTML = '<p class="weather-loading">⏳ Đang tải dữ liệu thời tiết...</p>';

        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric&lang=vi`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error('Không tìm thấy thành phố');
            }

            const data = await response.json();
            this.displayWeather(data);
        } catch (error) {
            display.innerHTML = `<p class="weather-error">❌ Lỗi: ${error.message}. Vui lòng thử lại!</p>`;
        }
    }

    displayWeather(data) {
        const display = document.getElementById('weatherDisplay');
        const iconCode = data.weather[0].icon;
        const iconUrl = `http://openweathermap.org/img/wn/${iconCode}@2x.png`;

        display.innerHTML = `
            <div class="weather-card">
                <h3>🌍 ${data.name}, ${data.sys.country}</h3>
                <div class="weather-info">
                    <div class="weather-item">
                        <img src="${iconUrl}" alt="${data.weather[0].description}" style="width: 100px; height: 100px;">
                    </div>
                    <div class="weather-item">
                        <div class="label">Nhiệt độ</div>
                        <div class="value">${Math.round(data.main.temp)}°C</div>
                    </div>
                    <div class="weather-item">
                        <div class="label">Mô tả</div>
                        <div class="value">${data.weather[0].description}</div>
                    </div>
                    <div class="weather-item">
                        <div class="label">Độ ẩm</div>
                        <div class="value">${data.main.humidity}%</div>
                    </div>
                    <div class="weather-item">
                        <div class="label">Cảm giác</div>
                        <div class="value">${Math.round(data.main.feels_like)}°C</div>
                    </div>
                    <div class="weather-item">
                        <div class="label">Tốc độ gió</div>
                        <div class="value">${data.wind.speed} m/s</div>
                    </div>
                </div>
            </div>
        `;
    }
}

// ===== NEWS API =====
class NewsApp {
    constructor() {
        this.init();
    }

    init() {
        const btn = document.getElementById('getNewsBtn');
        const input = document.getElementById('newsCategory');

        btn.addEventListener('click', () => this.getNews());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.getNews();
        });

        // Load tin tức mặc định
        this.getNews('technology');
    }

    async getNews(category = null) {
        const input = document.getElementById('newsCategory');
        const query = category || input.value.trim() || 'technology';
        const display = document.getElementById('newsDisplay');

        display.innerHTML = '<p class="news-loading">⏳ Đang tải tin tức...</p>';

        try {
            // Thử nhiều API khác nhau
            let articles = null;
            
            // Option 1: Thử GNews API (miễn phí, không cần đăng ký cho demo)
            try {
                articles = await this.fetchFromGNews(query);
            } catch (e) {
                console.log('GNews API failed, trying alternative...');
            }

            // Option 2: Nếu API không hoạt động, dùng NewsData.io
            if (!articles) {
                try {
                    articles = await this.fetchFromNewsData(query);
                } catch (e) {
                    console.log('NewsData API failed, using sample data...');
                }
            }

            // Option 3: Nếu tất cả API đều fail, dùng dữ liệu mẫu
            if (!articles) {
                articles = this.getSampleNews(query);
            }
            
            if (articles && articles.length > 0) {
                this.displayNews(articles);
            } else {
                display.innerHTML = '<p class="news-error">Không tìm thấy tin tức nào.</p>';
            }
        } catch (error) {
            // Fallback sang dữ liệu mẫu nếu có lỗi
            console.error('All APIs failed:', error);
            const sampleArticles = this.getSampleNews(query);
            this.displayNews(sampleArticles);
        }
    }

    async fetchFromGNews(query) {
        // GNews API - Free tier: 100 requests/day
        const apiKey = 'YOUR_GNEWS_API_KEY'; // Có thể thay bằng key riêng
        const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&lang=en&max=6&apikey=${apiKey}`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('GNews failed');
        
        const data = await response.json();
        return data.articles;
    }

    async fetchFromNewsData(query) {
        // NewsData.io API - Free tier
        const apiKey = 'YOUR_NEWSDATA_API_KEY'; // Có thể thay bằng key riêng
        const url = `https://newsdata.io/api/1/news?apikey=${apiKey}&q=${encodeURIComponent(query)}&language=en`;
        
        const response = await fetch(url);
        if (!response.ok) throw new Error('NewsData failed');
        
        const data = await response.json();
        
        // Convert format to match display function
        return data.results ? data.results.map(item => ({
            title: item.title,
            description: item.description,
            url: item.link,
            urlToImage: item.image_url
        })) : [];
    }

    getSampleNews(query) {
        // Dữ liệu mẫu khi API không hoạt động
        const sampleData = [
            {
                title: `Breaking: ${query.charAt(0).toUpperCase() + query.slice(1)} Industry Sees Major Innovation`,
                description: `Latest developments in ${query} sector show promising trends. Experts predict significant growth in the coming months with new technological advancements.`,
                url: 'https://example.com/news1',
                urlToImage: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=200&fit=crop'
            },
            {
                title: `${query.charAt(0).toUpperCase() + query.slice(1)} Market Analysis: What Investors Need to Know`,
                description: `A comprehensive analysis of current ${query} market trends reveals interesting patterns. Industry leaders share their insights on future opportunities.`,
                url: 'https://example.com/news2',
                urlToImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=200&fit=crop'
            },
            {
                title: `Top 10 ${query.charAt(0).toUpperCase() + query.slice(1)} Trends to Watch in 2026`,
                description: `Industry experts compile the most important ${query} trends that will shape the future. From innovation to sustainability, here's what matters most.`,
                url: 'https://example.com/news3',
                urlToImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=200&fit=crop'
            },
            {
                title: `New Study Reveals Impact of ${query.charAt(0).toUpperCase() + query.slice(1)} on Global Economy`,
                description: `Research shows how ${query} continues to influence economic growth worldwide. The findings suggest substantial opportunities for businesses.`,
                url: 'https://example.com/news4',
                urlToImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=200&fit=crop'
            },
            {
                title: `${query.charAt(0).toUpperCase() + query.slice(1)} Companies Lead Innovation Race`,
                description: `Leading ${query} companies announce groundbreaking initiatives. The competitive landscape is evolving rapidly with new players entering the market.`,
                url: 'https://example.com/news5',
                urlToImage: 'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=400&h=200&fit=crop'
            },
            {
                title: `Expert Insights: The Future of ${query.charAt(0).toUpperCase() + query.slice(1)}`,
                description: `Industry veterans share their perspectives on where ${query} is heading. Key predictions include increased automation and global collaboration.`,
                url: 'https://example.com/news6',
                urlToImage: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=400&h=200&fit=crop'
            }
        ];

        // Thêm thông báo rằng đang dùng dữ liệu mẫu
        setTimeout(() => {
            const notice = document.createElement('p');
            notice.style.cssText = 'color: #3498DB; text-align: center; margin-bottom: 15px; font-style: italic;';
            notice.textContent = '📌 Lưu ý: Đang hiển thị dữ liệu mẫu. Để sử dụng API thật, vui lòng cập nhật API key trong file app.js';
            document.getElementById('newsDisplay').insertBefore(notice, document.getElementById('newsDisplay').firstChild);
        }, 100);

        return sampleData;
    }

    displayNews(articles) {
        const display = document.getElementById('newsDisplay');
        
        const newsHTML = articles.slice(0, 6).map(article => {
            const imageUrl = article.urlToImage || 'https://via.placeholder.com/400x200?text=No+Image';
            const title = article.title || 'Không có tiêu đề';
            const description = article.description || 'Không có mô tả';
            const url = article.url || '#';
            
            return `
                <div class="news-card">
                    <img src="${imageUrl}" alt="${title}" class="news-image" onerror="this.src='https://via.placeholder.com/400x200?text=No+Image'">
                    <div class="news-content">
                        <h4 class="news-title">${title}</h4>
                        <p class="news-description">${description.substring(0, 150)}...</p>
                        <a href="${url}" target="_blank" class="news-link">Đọc thêm →</a>
                    </div>
                </div>
            `;
        }).join('');

        display.innerHTML = `<div class="news-grid">${newsHTML}</div>`;
    }
}

// ===== FORM VALIDATION =====
class FormValidator {
    constructor() {
        this.form = document.getElementById('registrationForm');
        this.fields = {
            username: document.getElementById('username'),
            email: document.getElementById('email'),
            password: document.getElementById('password'),
            confirmPassword: document.getElementById('confirmPassword')
        };
        this.errors = {
            username: document.getElementById('usernameError'),
            email: document.getElementById('emailError'),
            password: document.getElementById('passwordError'),
            confirmPassword: document.getElementById('confirmPasswordError')
        };
        this.init();
    }

    init() {
        // Validation khi nhập liệu
        this.fields.username.addEventListener('input', () => this.validateUsername());
        this.fields.email.addEventListener('input', () => this.validateEmail());
        this.fields.password.addEventListener('input', () => this.validatePassword());
        this.fields.confirmPassword.addEventListener('input', () => this.validateConfirmPassword());

        // Xử lý submit
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    validateUsername() {
        const username = this.fields.username.value.trim();
        
        if (username === '') {
            this.setError('username', 'Username không được để trống');
            return false;
        } else if (username.length < 3) {
            this.setError('username', 'Username phải có ít nhất 3 ký tự');
            return false;
        } else if (username.length > 20) {
            this.setError('username', 'Username không được quá 20 ký tự');
            return false;
        } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            this.setError('username', 'Username chỉ được chứa chữ cái, số và dấu gạch dưới');
            return false;
        } else {
            this.setSuccess('username');
            return true;
        }
    }

    validateEmail() {
        const email = this.fields.email.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (email === '') {
            this.setError('email', 'Email không được để trống');
            return false;
        } else if (!emailRegex.test(email)) {
            this.setError('email', 'Email không hợp lệ');
            return false;
        } else {
            this.setSuccess('email');
            return true;
        }
    }

    validatePassword() {
        const password = this.fields.password.value;
        
        if (password === '') {
            this.setError('password', 'Password không được để trống');
            return false;
        } else if (password.length < 6) {
            this.setError('password', 'Password phải có ít nhất 6 ký tự');
            return false;
        } else if (!/[A-Z]/.test(password)) {
            this.setError('password', 'Password phải có ít nhất 1 chữ hoa');
            return false;
        } else if (!/[a-z]/.test(password)) {
            this.setError('password', 'Password phải có ít nhất 1 chữ thường');
            return false;
        } else if (!/[0-9]/.test(password)) {
            this.setError('password', 'Password phải có ít nhất 1 số');
            return false;
        } else {
            this.setSuccess('password');
            // Revalidate confirm password nếu đã nhập
            if (this.fields.confirmPassword.value !== '') {
                this.validateConfirmPassword();
            }
            return true;
        }
    }

    validateConfirmPassword() {
        const password = this.fields.password.value;
        const confirmPassword = this.fields.confirmPassword.value;
        
        if (confirmPassword === '') {
            this.setError('confirmPassword', 'Confirm Password không được để trống');
            return false;
        } else if (password !== confirmPassword) {
            this.setError('confirmPassword', 'Password không khớp');
            return false;
        } else {
            this.setSuccess('confirmPassword');
            return true;
        }
    }

    setError(field, message) {
        this.fields[field].classList.remove('valid');
        this.fields[field].classList.add('invalid');
        this.errors[field].textContent = message;
    }

    setSuccess(field) {
        this.fields[field].classList.remove('invalid');
        this.fields[field].classList.add('valid');
        this.errors[field].textContent = '';
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const isUsernameValid = this.validateUsername();
        const isEmailValid = this.validateEmail();
        const isPasswordValid = this.validatePassword();
        const isConfirmPasswordValid = this.validateConfirmPassword();

        if (isUsernameValid && isEmailValid && isPasswordValid && isConfirmPasswordValid) {
            alert('✅ Đăng ký thành công!\n\nThông tin:\n' +
                  `Username: ${this.fields.username.value}\n` +
                  `Email: ${this.fields.email.value}`);
            this.form.reset();
            // Reset validation states
            Object.keys(this.fields).forEach(field => {
                this.fields[field].classList.remove('valid', 'invalid');
                this.errors[field].textContent = '';
            });
        } else {
            alert('❌ Vui lòng kiểm tra lại các trường thông tin!');
        }
    }
}

// ===== MODAL =====
class Modal {
    constructor() {
        this.modal = document.getElementById('modal');
        this.openBtn = document.getElementById('openModalBtn');
        this.closeBtn = document.getElementById('closeModalBtn');
        this.closeX = document.querySelector('.modal-close');
        this.init();
    }

    init() {
        this.openBtn.addEventListener('click', () => this.open());
        this.closeBtn.addEventListener('click', () => this.close());
        this.closeX.addEventListener('click', () => this.close());
        
        // Click ra ngoài để đóng
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        // Nhấn ESC để đóng
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.classList.contains('active')) {
                this.close();
            }
        });
    }

    open() {
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Ngăn scroll
    }

    close() {
        this.modal.classList.remove('active');
        document.body.style.overflow = ''; // Cho phép scroll
    }
}

// ===== DROPDOWN =====
class Dropdown {
    constructor() {
        this.dropdown = document.getElementById('dropdown');
        this.toggle = this.dropdown.querySelector('.dropdown-toggle');
        this.items = this.dropdown.querySelectorAll('.dropdown-item');
        this.init();
    }

    init() {
        // Toggle dropdown
        this.toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle.textContent.includes('Chọn') 
                ? this.open() 
                : this.dropdown.classList.toggle('active');
        });

        // Click item
        this.items.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.selectItem(item.textContent);
            });
        });

        // Click ra ngoài để đóng
        document.addEventListener('click', (e) => {
            if (!this.dropdown.contains(e.target)) {
                this.close();
            }
        });
    }

    open() {
        this.dropdown.classList.add('active');
    }

    close() {
        this.dropdown.classList.remove('active');
    }

    selectItem(text) {
        this.toggle.textContent = text;
        this.close();
    }
}

// ===== ACCORDION =====
class Accordion {
    constructor() {
        this.accordion = document.getElementById('accordion');
        this.items = this.accordion.querySelectorAll('.accordion-item');
        this.init();
    }

    init() {
        this.items.forEach((item, index) => {
            const header = item.querySelector('.accordion-header');
            header.addEventListener('click', () => this.toggle(index));
        });
    }

    toggle(index) {
        // Đóng tất cả các item khác
        this.items.forEach((item, i) => {
            if (i !== index) {
                item.classList.remove('active');
            }
        });

        // Toggle item được click
        this.items[index].classList.toggle('active');
    }
}

// ===== KHỞI TẠO CÁC COMPONENT =====
let todoApp, weatherApp, newsApp, formValidator, modal, dropdown, accordion;

document.addEventListener('DOMContentLoaded', () => {
    // Khởi tạo Todo App
    todoApp = new TodoApp();
    
    // Khởi tạo Weather App
    weatherApp = new WeatherApp();
    
    // Khởi tạo News App
    newsApp = new NewsApp();
    
    // Khởi tạo Form Validator
    formValidator = new FormValidator();
    
    // Khởi tạo Modal
    modal = new Modal();
    
    // Khởi tạo Dropdown
    dropdown = new Dropdown();
    
    // Khởi tạo Accordion
    accordion = new Accordion();

    console.log('✅ Tất cả components đã được khởi tạo thành công!');
});
