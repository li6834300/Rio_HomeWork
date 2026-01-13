// App State Management
class ScheduleApp {
    constructor() {
        this.currentView = 'child';
        this.today = new Date().toISOString().split('T')[0];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateDateDisplay();
        this.showDaySpecificTasks();
        this.loadTodayData();
        this.checkCompletion();
    }

    // Local Storage Management
    getStorageKey(date = this.today) {
        return `rio_schedule_${date}`;
    }

    getTodayData() {
        const data = localStorage.getItem(this.getStorageKey());
        return data ? JSON.parse(data) : this.getDefaultDayData();
    }

    getDefaultDayData() {
        return {
            date: this.today,
            chinese: {
                words: false,
                reading1: false,
                reading2: false,
                test: false
            },
            netherlands: {
                reading: false,
                'reading-progress': '',
                nieuwsbegrip: false,
                'nieuwsbegrip-progress': '',
                staal: false,
                'staal-progress': '',
                'spelling-new': false,
                'spelling-new-progress': '',
                'spelling-review': false,
                'spelling-review-progress': ''
            },
            math: {
                practice: false,
                'math-progress': ''
            }
        };
    }

    saveTodayData(data) {
        localStorage.setItem(this.getStorageKey(), JSON.stringify(data));
    }

    getAllData() {
        const allData = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('rio_schedule_')) {
                const data = localStorage.getItem(key);
                allData[key] = JSON.parse(data);
            }
        }
        return allData;
    }

    // Password Management
    getPassword() {
        return localStorage.getItem('rio_parent_password') || 'parent123';
    }

    setPassword(newPassword) {
        localStorage.setItem('rio_parent_password', newPassword);
    }

    showPasswordModal() {
        const modal = document.getElementById('passwordModal');
        const input = document.getElementById('passwordInput');
        const error = document.getElementById('passwordError');

        modal.classList.add('active');
        input.value = '';
        error.textContent = '';
        input.focus();
    }

    hidePasswordModal() {
        const modal = document.getElementById('passwordModal');
        modal.classList.remove('active');
    }

    verifyPassword(password) {
        return password === this.getPassword();
    }

    // Event Listeners
    setupEventListeners() {
        // Mode toggle
        document.getElementById('childModeBtn').addEventListener('click', () => this.switchView('child'));
        document.getElementById('parentModeBtn').addEventListener('click', () => this.requestParentView());

        // Task checkboxes
        document.querySelectorAll('input[type="checkbox"][data-subject]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.handleTaskChange(e));
        });

        // Progress inputs
        document.querySelectorAll('.progress-input').forEach(input => {
            input.addEventListener('input', (e) => this.handleProgressInput(e));
        });

        // Parent view controls
        document.getElementById('resetTodayBtn').addEventListener('click', () => this.resetToday());
        document.getElementById('clearAllBtn').addEventListener('click', () => this.clearAllData());
        document.getElementById('dateFilter').addEventListener('change', (e) => this.filterByDate(e.target.value));
        document.getElementById('viewAllDaysBtn').addEventListener('click', () => this.viewAllDays());

        // Password modal
        document.getElementById('submitPasswordBtn').addEventListener('click', () => this.handlePasswordSubmit());
        document.getElementById('cancelPasswordBtn').addEventListener('click', () => this.hidePasswordModal());
        document.getElementById('passwordInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handlePasswordSubmit();
        });

        // Password change
        document.getElementById('changePasswordBtn').addEventListener('click', () => this.handlePasswordChange());
    }

    requestParentView() {
        this.showPasswordModal();
    }

    handlePasswordSubmit() {
        const input = document.getElementById('passwordInput');
        const error = document.getElementById('passwordError');

        if (this.verifyPassword(input.value)) {
            this.hidePasswordModal();
            this.switchView('parent');
        } else {
            error.textContent = '❌ Incorrect password. Please try again.';
            input.value = '';
            input.focus();
        }
    }

    handlePasswordChange() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const message = document.getElementById('passwordMessage');

        message.className = 'password-message';
        message.textContent = '';

        if (!currentPassword || !newPassword || !confirmPassword) {
            message.className = 'password-message error';
            message.textContent = '❌ Please fill in all fields.';
            return;
        }

        if (!this.verifyPassword(currentPassword)) {
            message.className = 'password-message error';
            message.textContent = '❌ Current password is incorrect.';
            return;
        }

        if (newPassword.length < 6) {
            message.className = 'password-message error';
            message.textContent = '❌ New password must be at least 6 characters long.';
            return;
        }

        if (newPassword !== confirmPassword) {
            message.className = 'password-message error';
            message.textContent = '❌ New passwords do not match.';
            return;
        }

        this.setPassword(newPassword);
        message.className = 'password-message success';
        message.textContent = '✅ Password changed successfully!';

        // Clear fields
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmPassword').value = '';
    }

    // View Management
    switchView(view) {
        this.currentView = view;

        // Toggle buttons
        document.getElementById('childModeBtn').classList.toggle('active', view === 'child');
        document.getElementById('parentModeBtn').classList.toggle('active', view === 'parent');

        // Toggle views
        document.getElementById('childView').classList.toggle('active', view === 'child');
        document.getElementById('parentView').classList.toggle('active', view === 'parent');

        if (view === 'parent') {
            this.updateParentView();
        }
    }

    // Date Display
    updateDateDisplay() {
        const date = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('currentDate').textContent = date.toLocaleDateString('en-US', options);
    }

    // Show/Hide day-specific tasks
    showDaySpecificTasks() {
        const date = new Date();
        const day = date.getDay(); // 0 = Sunday, 6 = Saturday

        // Weekend tasks (Saturday and Sunday)
        const weekendTasks = document.querySelectorAll('.weekend-only');
        weekendTasks.forEach(task => {
            task.style.display = (day === 0 || day === 6) ? 'flex' : 'none';
        });

        // Sunday only tasks
        const sundayTasks = document.querySelectorAll('.sunday-only');
        sundayTasks.forEach(task => {
            task.style.display = (day === 0) ? 'flex' : 'none';
        });
    }

    // Load today's data
    loadTodayData() {
        const data = this.getTodayData();

        // Load checkboxes
        document.querySelectorAll('input[type="checkbox"][data-subject]').forEach(checkbox => {
            const subject = checkbox.dataset.subject;
            const task = checkbox.dataset.task;
            if (data[subject] && data[subject][task] !== undefined) {
                checkbox.checked = data[subject][task];
            }
        });

        // Load progress inputs
        document.querySelectorAll('.progress-input').forEach(input => {
            const subject = input.dataset.subject;
            const task = input.dataset.task;
            if (data[subject] && data[subject][task] !== undefined) {
                input.value = data[subject][task];
            }
        });
    }

    // Handle task change
    handleTaskChange(e) {
        const data = this.getTodayData();
        const subject = e.target.dataset.subject;
        const task = e.target.dataset.task;

        data[subject][task] = e.target.checked;
        this.saveTodayData(data);
        this.checkCompletion();
    }

    // Handle progress input
    handleProgressInput(e) {
        const data = this.getTodayData();
        const subject = e.target.dataset.subject;
        const task = e.target.dataset.task;

        data[subject][task] = e.target.value;
        this.saveTodayData(data);
    }

    // Check completion
    checkCompletion() {
        const data = this.getTodayData();
        const allCheckboxes = Array.from(document.querySelectorAll('#childView input[type="checkbox"][data-subject]'));

        // Filter visible checkboxes only
        const visibleCheckboxes = allCheckboxes.filter(cb => {
            const parent = cb.closest('.task-item');
            return parent && parent.style.display !== 'none';
        });

        const allChecked = visibleCheckboxes.every(checkbox => checkbox.checked);

        const completionMessage = document.getElementById('completionMessage');
        if (allChecked && visibleCheckboxes.length > 0) {
            completionMessage.style.display = 'block';
        } else {
            completionMessage.style.display = 'none';
        }
    }

    // Parent View Functions
    updateParentView() {
        this.updateWeeklyStats();
        this.updateDailyProgress();
        this.updateSubjectBreakdown();
    }

    updateWeeklyStats() {
        const allData = this.getAllData();
        const last7Days = this.getLast7Days();

        let totalDays = 0;
        let completedDays = 0;
        let totalTasks = 0;
        let completedTasks = 0;

        last7Days.forEach(date => {
            const key = this.getStorageKey(date);
            if (allData[key]) {
                totalDays++;
                const dayData = allData[key];
                const { total, completed, isComplete } = this.calculateDayCompletion(dayData, date);

                totalTasks += total;
                completedTasks += completed;
                if (isComplete) completedDays++;
            }
        });

        const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        const statsHTML = `
            <div class="stat-item">
                <div class="stat-value">${completedDays}</div>
                <div class="stat-label">Days Completed</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${completedTasks}/${totalTasks}</div>
                <div class="stat-label">Tasks Completed</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${completionRate}%</div>
                <div class="stat-label">Completion Rate</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${totalDays}/7</div>
                <div class="stat-label">Days Tracked</div>
            </div>
        `;

        document.getElementById('weeklyStats').innerHTML = statsHTML;
    }

    updateDailyProgress() {
        const allData = this.getAllData();
        const last7Days = this.getLast7Days();

        let progressHTML = '';

        last7Days.forEach(date => {
            const key = this.getStorageKey(date);
            const dayData = allData[key];

            if (dayData) {
                const { total, completed, isComplete } = this.calculateDayCompletion(dayData, date);
                const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
                const dateObj = new Date(date);
                const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

                progressHTML += `
                    <div class="day-item">
                        <div class="day-header">
                            <span>${dayName}</span>
                            <span class="completion-rate">${completed}/${total} tasks (${rate}%)</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${rate}%">${rate > 10 ? rate + '%' : ''}</div>
                        </div>
                    </div>
                `;
            } else {
                const dateObj = new Date(date);
                const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
                progressHTML += `
                    <div class="day-item" style="opacity: 0.5;">
                        <div class="day-header">
                            <span>${dayName}</span>
                            <span class="completion-rate">No data</span>
                        </div>
                    </div>
                `;
            }
        });

        document.getElementById('dailyProgress').innerHTML = progressHTML || '<p>No data available for the last 7 days.</p>';

        // Set date filter to today
        document.getElementById('dateFilter').value = this.today;
    }

    updateSubjectBreakdown() {
        const allData = this.getAllData();
        const last7Days = this.getLast7Days();

        // Chinese
        let chineseStats = { words: 0, reading: 0, test: 0, total: 0 };
        // Netherlands
        let netherlandsStats = { reading: 0, nieuwsbegrip: 0, staal: 0, spelling: 0, total: 0 };
        let readingNotes = [];
        let nieuwsbegripNotes = [];
        let staalNotes = [];
        let spellingNewNotes = [];
        let spellingReviewNotes = [];
        // Math
        let mathStats = { practice: 0, total: 0 };
        let mathNotes = [];

        last7Days.forEach(date => {
            const key = this.getStorageKey(date);
            if (allData[key]) {
                const dayData = allData[key];

                // Chinese
                if (dayData.chinese.words) chineseStats.words++;
                if (dayData.chinese.reading1 || dayData.chinese.reading2) chineseStats.reading++;
                if (dayData.chinese.test) chineseStats.test++;
                chineseStats.total += this.getExpectedTasks(date).chinese;

                // Netherlands
                if (dayData.netherlands.reading) netherlandsStats.reading++;
                if (dayData.netherlands.nieuwsbegrip) netherlandsStats.nieuwsbegrip++;
                if (dayData.netherlands.staal) netherlandsStats.staal++;
                if (dayData.netherlands['spelling-new'] && dayData.netherlands['spelling-review']) netherlandsStats.spelling++;
                netherlandsStats.total += this.getExpectedTasks(date).netherlands;

                // Collect all Nederlands progress notes
                if (dayData.netherlands['reading-progress']) {
                    readingNotes.push({ date, note: dayData.netherlands['reading-progress'] });
                }
                if (dayData.netherlands['nieuwsbegrip-progress']) {
                    nieuwsbegripNotes.push({ date, note: dayData.netherlands['nieuwsbegrip-progress'] });
                }
                if (dayData.netherlands['staal-progress']) {
                    staalNotes.push({ date, note: dayData.netherlands['staal-progress'] });
                }
                if (dayData.netherlands['spelling-new-progress']) {
                    spellingNewNotes.push({ date, note: dayData.netherlands['spelling-new-progress'] });
                }
                if (dayData.netherlands['spelling-review-progress']) {
                    spellingReviewNotes.push({ date, note: dayData.netherlands['spelling-review-progress'] });
                }

                // Math
                if (dayData.math.practice) mathStats.practice++;
                mathStats.total += this.getExpectedTasks(date).math;

                if (dayData.math['math-progress']) {
                    mathNotes.push({ date, note: dayData.math['math-progress'] });
                }
            }
        });

        // Update Chinese progress
        const chineseRate = chineseStats.total > 0 ? Math.round((chineseStats.words + chineseStats.reading + chineseStats.test) * 100 / chineseStats.total) : 0;
        document.getElementById('chineseProgress').innerHTML = `
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${chineseRate}%">${chineseRate}%</div>
            </div>
            <ul style="margin-top: 10px;">
                <li>Words practiced: ${chineseStats.words} days</li>
                <li>Reading tasks: ${chineseStats.reading} days</li>
                <li>Tests completed: ${chineseStats.test}</li>
            </ul>
        `;

        // Update Netherlands progress
        const netherlandsRate = netherlandsStats.total > 0 ? Math.round((netherlandsStats.reading + netherlandsStats.nieuwsbegrip + netherlandsStats.staal + netherlandsStats.spelling) * 100 / netherlandsStats.total) : 0;
        document.getElementById('netherlandsProgress').innerHTML = `
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${netherlandsRate}%">${netherlandsRate}%</div>
            </div>
            <ul style="margin-top: 10px;">
                <li>Reading: ${netherlandsStats.reading} days</li>
                <li>Nieuwsbegrip: ${netherlandsStats.nieuwsbegrip} days</li>
                <li>Staal: ${netherlandsStats.staal} days</li>
                <li>Spelling: ${netherlandsStats.spelling} days</li>
            </ul>
        `;

        // Reading notes
        let readingNotesHTML = readingNotes.length > 0
            ? readingNotes.map(n => `<div class="note-item"><strong>${n.date}:</strong> ${n.note}</div>`).join('')
            : '<p>No progress notes yet.</p>';
        document.getElementById('readingNotes').innerHTML = readingNotesHTML;

        // Nieuwsbegrip notes
        let nieuwsbegripNotesHTML = nieuwsbegripNotes.length > 0
            ? nieuwsbegripNotes.map(n => `<div class="note-item"><strong>${n.date}:</strong> ${n.note}</div>`).join('')
            : '<p>No progress notes yet.</p>';
        document.getElementById('nieuwsbegripNotes').innerHTML = nieuwsbegripNotesHTML;

        // Staal notes
        let staalNotesHTML = staalNotes.length > 0
            ? staalNotes.map(n => `<div class="note-item"><strong>${n.date}:</strong> ${n.note}</div>`).join('')
            : '<p>No progress notes yet.</p>';
        document.getElementById('staalNotes').innerHTML = staalNotesHTML;

        // Spelling New notes
        let spellingNewNotesHTML = spellingNewNotes.length > 0
            ? spellingNewNotes.map(n => `<div class="note-item"><strong>${n.date}:</strong> ${n.note}</div>`).join('')
            : '<p>No progress notes yet.</p>';
        document.getElementById('spellingNewNotes').innerHTML = spellingNewNotesHTML;

        // Spelling Review notes
        let spellingReviewNotesHTML = spellingReviewNotes.length > 0
            ? spellingReviewNotes.map(n => `<div class="note-item"><strong>${n.date}:</strong> ${n.note}</div>`).join('')
            : '<p>No progress notes yet.</p>';
        document.getElementById('spellingReviewNotes').innerHTML = spellingReviewNotesHTML;

        // Update Math progress
        const mathRate = mathStats.total > 0 ? Math.round(mathStats.practice * 100 / mathStats.total) : 0;
        document.getElementById('mathProgress').innerHTML = `
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${mathRate}%">${mathRate}%</div>
            </div>
            <ul style="margin-top: 10px;">
                <li>Practice sessions: ${mathStats.practice} days</li>
            </ul>
        `;

        // Math notes
        let mathNotesHTML = mathNotes.length > 0
            ? mathNotes.map(n => `<div class="note-item"><strong>${n.date}:</strong> ${n.note}</div>`).join('')
            : '<p>No progress notes yet.</p>';
        document.getElementById('mathNotes').innerHTML = mathNotesHTML;
    }

    getExpectedTasks(dateStr) {
        const date = new Date(dateStr);
        const day = date.getDay();

        let chinese = 1; // words every day
        let netherlands = 4; // reading, nieuwsbegrip, staal, spelling (2 tasks)
        let math = 1;

        // Weekend: add 2 reading tasks
        if (day === 0 || day === 6) {
            chinese += 2;
        }

        // Sunday: add test
        if (day === 0) {
            chinese += 1;
        }

        return { chinese, netherlands, math };
    }

    calculateDayCompletion(dayData, dateStr) {
        const expected = this.getExpectedTasks(dateStr);
        let total = expected.chinese + expected.netherlands + expected.math;
        let completed = 0;

        // Chinese
        if (dayData.chinese.words) completed++;
        if (dayData.chinese.reading1) completed++;
        if (dayData.chinese.reading2) completed++;
        if (dayData.chinese.test) completed++;

        // Netherlands (each task counts)
        if (dayData.netherlands.reading) completed++;
        if (dayData.netherlands.nieuwsbegrip) completed++;
        if (dayData.netherlands.staal) completed++;
        if (dayData.netherlands['spelling-new']) completed++;
        if (dayData.netherlands['spelling-review']) completed++;

        // Math
        if (dayData.math.practice) completed++;

        const isComplete = completed === total;

        return { total, completed, isComplete };
    }

    getLast7Days() {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date.toISOString().split('T')[0]);
        }
        return days;
    }

    filterByDate(date) {
        if (!date) return;

        const key = this.getStorageKey(date);
        const data = localStorage.getItem(key);

        if (data) {
            const dayData = JSON.parse(data);
            const { total, completed } = this.calculateDayCompletion(dayData, date);
            const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

            let detailHTML = `
                <div class="day-item">
                    <div class="day-header">
                        <span>${new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                        <span class="completion-rate">${completed}/${total} tasks (${rate}%)</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${rate}%">${rate > 10 ? rate + '%' : ''}</div>
                    </div>
                    <div style="margin-top: 15px;">
                        <h4>Tasks:</h4>
                        <ul>
                            ${this.generateTaskList(dayData)}
                        </ul>
                    </div>
                </div>
            `;

            document.getElementById('dailyProgress').innerHTML = detailHTML;
        } else {
            document.getElementById('dailyProgress').innerHTML = `
                <div class="day-item" style="opacity: 0.5;">
                    <div class="day-header">
                        <span>${new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                        <span class="completion-rate">No data</span>
                    </div>
                    <p style="margin-top: 10px;">No tasks recorded for this date.</p>
                </div>
            `;
        }
    }

    viewAllDays() {
        // Clear the date filter
        document.getElementById('dateFilter').value = '';
        // Refresh the daily progress to show all 7 days
        this.updateDailyProgress();
    }

    generateTaskList(dayData) {
        let tasks = [];

        // Chinese
        tasks.push(`<li class="${dayData.chinese.words ? 'completed' : ''}">✓ Chinese: 5 words ${dayData.chinese.words ? '✓' : '✗'}</li>`);
        if (dayData.chinese.reading1 !== undefined) {
            tasks.push(`<li class="${dayData.chinese.reading1 ? 'completed' : ''}">Chinese: Reading 1 ${dayData.chinese.reading1 ? '✓' : '✗'}</li>`);
        }
        if (dayData.chinese.reading2 !== undefined) {
            tasks.push(`<li class="${dayData.chinese.reading2 ? 'completed' : ''}">Chinese: Reading 2 ${dayData.chinese.reading2 ? '✓' : '✗'}</li>`);
        }
        if (dayData.chinese.test !== undefined) {
            tasks.push(`<li class="${dayData.chinese.test ? 'completed' : ''}">Chinese: Test ${dayData.chinese.test ? '✓' : '✗'}</li>`);
        }

        // Netherlands
        tasks.push(`<li class="${dayData.netherlands.reading ? 'completed' : ''}">Nederlands: 15 min reading ${dayData.netherlands.reading ? '✓' : '✗'}${dayData.netherlands['reading-progress'] ? ' (' + dayData.netherlands['reading-progress'] + ')' : ''}</li>`);
        tasks.push(`<li class="${dayData.netherlands.nieuwsbegrip ? 'completed' : ''}">Nederlands: Nieuwsbegrip ${dayData.netherlands.nieuwsbegrip ? '✓' : '✗'}${dayData.netherlands['nieuwsbegrip-progress'] ? ' (' + dayData.netherlands['nieuwsbegrip-progress'] + ')' : ''}</li>`);
        tasks.push(`<li class="${dayData.netherlands.staal ? 'completed' : ''}">Nederlands: Staal ${dayData.netherlands.staal ? '✓' : '✗'}${dayData.netherlands['staal-progress'] ? ' (' + dayData.netherlands['staal-progress'] + ')' : ''}</li>`);
        tasks.push(`<li class="${dayData.netherlands['spelling-new'] ? 'completed' : ''}">Nederlands: Spelling (New) ${dayData.netherlands['spelling-new'] ? '✓' : '✗'}${dayData.netherlands['spelling-new-progress'] ? ' (' + dayData.netherlands['spelling-new-progress'] + ')' : ''}</li>`);
        tasks.push(`<li class="${dayData.netherlands['spelling-review'] ? 'completed' : ''}">Nederlands: Spelling (Review) ${dayData.netherlands['spelling-review'] ? '✓' : '✗'}${dayData.netherlands['spelling-review-progress'] ? ' (' + dayData.netherlands['spelling-review-progress'] + ')' : ''}</li>`);

        // Math
        tasks.push(`<li class="${dayData.math.practice ? 'completed' : ''}">Math: Practice ${dayData.math.practice ? '✓' : '✗'}${dayData.math['math-progress'] ? ' (' + dayData.math['math-progress'] + ')' : ''}</li>`);

        return tasks.join('');
    }

    resetToday() {
        if (confirm('Are you sure you want to reset today\'s progress? This cannot be undone.')) {
            localStorage.removeItem(this.getStorageKey());
            location.reload();
        }
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear ALL data? This cannot be undone.')) {
            const keys = Object.keys(localStorage).filter(key => key.startsWith('rio_schedule_'));
            keys.forEach(key => localStorage.removeItem(key));
            location.reload();
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.scheduleApp = new ScheduleApp();
});
