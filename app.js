document.addEventListener('DOMContentLoaded', () => {
    class Timer {
        constructor(displayEl, durationInput, startBtn, pauseBtn, resetBtn) {
            this.display = displayEl;
            this.durationInput = durationInput;
            this.startBtn = startBtn;
            this.pauseBtn = pauseBtn;
            this.resetBtn = resetBtn;
            this.interval = null;
            this.timeLeft = (parseInt(this.durationInput?.value || 0) * 60) || 0;
            
            this.updateDisplay();

            this.startBtn.addEventListener('click', this.start.bind(this));
            this.pauseBtn.addEventListener('click', this.pause.bind(this));
            this.resetBtn.addEventListener('click', this.reset.bind(this));
            if (this.durationInput) {
                this.durationInput.addEventListener('change', this.reset.bind(this));
            }
        }

        start() {
            if (this.interval) return;
            
            this.startBtn.style.display = 'none';
            this.pauseBtn.style.display = 'inline-block';

            this.interval = setInterval(() => {
                this.timeLeft--;
                this.updateDisplay();
                if (this.timeLeft <= 0) {
                    this.onComplete();
                }
            }, 1000);
        }

        pause() {
            clearInterval(this.interval);
            this.interval = null;
            this.startBtn.style.display = 'inline-block';
            this.pauseBtn.style.display = 'none';
        }

        reset() {
            this.pause();
            this.timeLeft = parseInt(this.durationInput?.value || 0) * 60;
            this.updateDisplay();
        }

        updateDisplay() {
            const minutes = Math.floor(this.timeLeft / 60);
            const seconds = this.timeLeft % 60;
            this.display.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }

        onComplete() {
            this.pause();
            // TODO: Add notification and award points
        }
    }

    class PomodoroTimer extends Timer {
        constructor(displayEl, sessionCountEl, startBtn, pauseBtn, resetBtn, modesEl, settings) {
            super(displayEl, null, startBtn, pauseBtn, resetBtn);
            this.sessionCountEl = sessionCountEl;
            this.modesEl = modesEl;
            this.settings = settings;

            this.currentMode = 'pomodoro';
            this.sessionCount = 1;
            
            this.reset();
            this.modesEl.addEventListener('click', this.handleModeChange.bind(this));
        }

        handleModeChange(e) {
            if(e.target.matches('.mode-btn')) {
                this.currentMode = e.target.dataset.mode;
                this.modesEl.querySelector('.active').classList.remove('active');
                e.target.classList.add('active');
                this.reset();
            }
        }

        reset() {
            this.pause();
            switch(this.currentMode) {
                case 'pomodoro':
                    this.timeLeft = this.settings.pomodoro * 60;
                    break;
                case 'short-break':
                    this.timeLeft = this.settings.shortBreak * 60;
                    break;
                case 'long-break':
                    this.timeLeft = this.settings.longBreak * 60;
                    break;
            }
            this.updateDisplay();
            this.updateSessionCount();
        }
        
        onComplete() {
            this.pause();
            if (this.currentMode === 'pomodoro') {
                if (this.sessionCount < this.settings.sessions) {
                    this.sessionCount++;
                    this.currentMode = 'short-break';
                } else {
                    this.sessionCount = 1;
                    this.currentMode = 'long-break';
                }
            } else {
                this.currentMode = 'pomodoro';
            }
            this.modesEl.querySelector('.active').classList.remove('active');
            this.modesEl.querySelector(`[data-mode="${this.currentMode}"]`).classList.add('active');
            this.reset();
            // TODO: Add notification and award points
        }

        updateSessionCount() {
            this.sessionCountEl.textContent = `Session ${this.sessionCount}/${this.settings.sessions}`;
        }
    }

    const App = {
        elements: {
            navLinks: document.querySelectorAll('.nav-link'),
            sectionTitle: document.getElementById('section-title'),
            contentSections: document.querySelectorAll('.content-section'),
            themeToggle: document.getElementById('theme-toggle'),
            addItemBtn: document.getElementById('add-item-btn'),
            plannerGrid: document.getElementById('planner-grid'),
            plannerDate: document.getElementById('planner-date'),
            prevDayBtn: document.getElementById('prev-day-btn'),
            nextDayBtn: document.getElementById('next-day-btn'),
            habitList: document.getElementById('habit-list'),
            goalList: document.getElementById('goal-list'),
            detoxDisplay: document.getElementById('detox-display'),
            detoxDuration: document.getElementById('detox-duration'),
            detoxStartBtn: document.getElementById('detox-start-btn'),
            detoxPauseBtn: document.getElementById('detox-pause-btn'),
            detoxResetBtn: document.getElementById('detox-reset-btn'),
            pomodoroModes: document.querySelector('.pomodoro-modes'),
            pomodoroDisplay: document.getElementById('pomodoro-display'),
            pomodoroSessionCount: document.getElementById('pomodoro-session-count'),
            pomodoroStartBtn: document.getElementById('pomodoro-start-btn'),
            pomodoroPauseBtn: document.getElementById('pomodoro-pause-btn'),
            pomodoroResetBtn: document.getElementById('pomodoro-reset-btn'),
            journalDate: document.getElementById('journal-date'),
            journalEntry: document.getElementById('journal-entry'),
            saveJournalBtn: document.getElementById('save-journal-btn'),
            habitChart: document.getElementById('habit-chart'),
            focusChart: document.getElementById('focus-chart'),
            goalProgressSummary: document.getElementById('goal-progress-summary'),
            badgeGallery: document.getElementById('badge-gallery'),
            userLevel: document.getElementById('user-level'),
            userXp: document.getElementById('user-xp'),
            currentYear: document.getElementById('current-year'),
            modalContainer: document.getElementById('item-modal'),
            modalTitle: document.getElementById('modal-title'),
            modalForm: document.getElementById('item-form'),
            modalCloseBtn: document.getElementById('modal-close-btn'),
            factoryResetBtn: document.getElementById('factory-reset-btn'),
            resetModalContainer: document.getElementById('reset-modal'),
            resetModalCloseBtn: document.getElementById('reset-modal-close-btn'),
            confirmResetBtn: document.getElementById('confirm-reset-btn'),
            cancelResetBtn: document.getElementById('cancel-reset-btn'),
        },

        localStorageManager: new LocalStorageManager('DopaControl'),

        state: {
            currentDate: new Date('2025-12-24'),
            activeSection: 'planner',
            timers: {
                detox: { instance: null },
                pomodoro: { instance: null },
            },
            user: {
                level: 1,
                xp: 50,
            },
            settings: {
                theme: 'light',
                pomodoro: {
                    pomodoro: 25,
                    shortBreak: 5,
                    longBreak: 15,
                    sessions: 4,
                }
            },
            data: {
                '2025-12-23': {
                    tasks: [
                        { id: 1, title: 'Deep Work: Project A', category: 'Work', start: new Date('2025-12-23T09:00:00'), end: new Date('2025-12-23T11:00:00') },
                        { id: 2, title: 'Lunch & Break', category: 'Personal', start: new Date('2025-12-23T12:00:00'), end: new Date('2025-12-23T13:00:00') },
                        { id: 3, title: 'Team Meeting', category: 'Work', start: new Date('2025-12-23T14:00:00'), end: new Date('2025-12-23T15:00:00') },
                        { id: 4, title: 'Read a book', category: 'Study', start: new Date('2025-12-23T16:00:00'), end: new Date('2025-12-23T17:00:00') },
                    ],
                    habits: {
                        1: true, 
                        3: false, 
                    },
                    journal: 'Today was a productive day. I managed to finish the main features of the project.'
                },
                '2025-12-24': {
                    tasks: [],
                    habits: {},
                    journal: ''
                },
                habits: [
                    { id: 1, icon: '🧘', title: 'Meditate', streak: 12 },
                    { id: 2, icon: '📖', title: 'Read 10 Pages', streak: 5 },
                    { id: 3, icon: '💧', title: 'Drink 8 Glasses of Water', streak: 27 },
                    { id: 4, icon: '🏃', title: 'Morning Run', streak: 2 },
                ],
                goals: [
                    { 
                        id: 1, 
                        title: 'Run a 5k Marathon',
                        milestones: [
                            { id: 1, title: 'Run 1k without stopping', completed: true },
                            { id: 2, title: 'Run 3k without stopping', completed: true },
                            { id: 3, title: 'Complete a 5k run', completed: false },
                        ] 
                    },
                    { 
                        id: 2, 
                        title: 'Learn to Code a Web App',
                        milestones: [
                            { id: 1, title: 'Finish a HTML/CSS course', completed: true },
                            { id: 2, title: 'Learn JavaScript basics', completed: false },
                            { id: 3, title: 'Build a simple project', completed: false },
                        ]
                    },
                ],
                badges: [
                    { id: 1, icon: '🥇', title: 'First Task', locked: true, description: 'You completed your first task!'},
                    { id: 2, icon: '🔥', title: 'Streak Starter', locked: true, description: 'Complete a habit 3 days in a row.'},
                    { id: 3, icon: '🎯', title: 'Goal Getter', locked: true, description: 'Complete your first goal.' },
                    { id: 4, icon: '✍️', title: 'Journaler', locked: true, description: 'Write your first journal entry.' },
                ]
            },
        },

        init() {
            const savedState = this.localStorageManager.loadState();
            if (savedState) {
                this.state = { ...this.state, ...savedState };
                this.state.currentDate = new Date(this.state.currentDate);
            }

            this.state.timers.detox.instance = new Timer(
                this.elements.detoxDisplay,
                this.elements.detoxDuration,
                this.elements.detoxStartBtn,
                this.elements.detoxPauseBtn,
                this.elements.detoxResetBtn
            );
            this.state.timers.pomodoro.instance = new PomodoroTimer(
                this.elements.pomodoroDisplay,
                this.elements.pomodoroSessionCount,
                this.elements.pomodoroStartBtn,
                this.elements.pomodoroPauseBtn,
                this.elements.pomodoroResetBtn,
                this.elements.pomodoroModes,
                this.state.settings.pomodoro
            );
            this.renderAll();
            this.attachEventListeners();
            this.elements.currentYear.textContent = new Date().getFullYear();
            this.applyTheme();
        },

        saveState() {
            this.localStorageManager.saveState(this.state);
        },

        renderAll() {
            this.renderPlanner();
            this.renderHabits();
            this.renderGoals();
            this.renderJournal();
            this.renderDashboard();
            this.renderBadges();
            this.updateActiveSection();
            this.updateProfile();
        },

        renderPlanner() {
            this.renderPlannerDate();
            this.renderPlannerGrid();
        },

        renderPlannerDate() {
            this.elements.plannerDate.textContent = this.state.currentDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
            });
        },

        renderPlannerGrid() {
            const grid = this.elements.plannerGrid;
            grid.innerHTML = ''; 

            const timeLabels = document.createElement('div');
            timeLabels.className = 'time-labels';
            
            const timeSlots = document.createElement('div');
            timeSlots.className = 'time-slots';

            for (let hour = 0; hour < 24; hour++) {
                const timeLabel = document.createElement('div');
                timeLabel.className = 'time-label';
                timeLabel.textContent = `${String(hour).padStart(2, '0')}:00`;
                timeLabels.appendChild(timeLabel);

                const timeSlot = document.createElement('div');
                timeSlot.className = 'time-slot';
                timeSlot.dataset.hour = hour;
                timeSlots.appendChild(timeSlot);
            }
            
            grid.appendChild(timeLabels);
            grid.appendChild(timeSlots);
            
            this.renderTasksForDate();
        },
        
        renderTasksForDate() {
            const dateString = this.getDateString(this.state.currentDate);
            const tasks = this.state.data[dateString]?.tasks || [];

            tasks.forEach(task => {
                const taskCard = this.createTaskCard(task);
                const startHour = new Date(task.start).getHours();
                const endHour = new Date(task.end).getHours();
                const duration = Math.max(1, endHour - startHour);

                const slot = this.elements.plannerGrid.querySelector(`.time-slots .time-slot[data-hour="${startHour}"]`);
                if(slot) {
                    taskCard.style.height = `calc(${duration * 80}px - 0.5rem)`; 
                    slot.appendChild(taskCard);
                }
            });
        },
        
        createTaskCard(task) {
            const card = document.createElement('div');
            card.className = 'task-card';
            card.dataset.taskId = task.id;
            card.innerHTML = `
                <h4>${this.escapeHTML(task.title)}</h4>
                <p>${this.escapeHTML(task.category || '')}</p>
            `;
            return card;
        },

        renderHabits() {
            const habitList = this.elements.habitList;
            habitList.innerHTML = '';
            this.state.data.habits.forEach(habit => {
                const habitCard = this.createHabitCard(habit);
                habitList.appendChild(habitCard);
            });
        },

        createHabitCard(habit) {
            const dateString = this.getDateString(this.state.currentDate);
            const isCompleted = this.state.data[dateString]?.habits?.[habit.id] || false;

            const card = document.createElement('div');
            card.className = `habit-card ${isCompleted ? 'completed' : ''}`;
            card.dataset.habitId = habit.id;

            card.innerHTML = `
                <div class="habit-info">
                    <div class="habit-icon">${habit.icon}</div>
                    <div class="habit-details">
                        <h4>${this.escapeHTML(habit.title)}</h4>
                        <p class="habit-streak">🔥 <span class="count">${habit.streak}</span> days</p>
                    </div>
                </div>
                <button class="habit-complete-btn">✓</button>
            `;
            return card;
        },

        renderGoals() {
            const goalList = this.elements.goalList;
            goalList.innerHTML = '';
            this.state.data.goals.forEach(goal => {
                const goalCard = this.createGoalCard(goal);
                goalList.appendChild(goalCard);
            });
        },

        createGoalCard(goal) {
            const card = document.createElement('div');
            card.className = 'goal-card';
            card.dataset.goalId = goal.id;

            const completedMilestones = goal.milestones.filter(m => m.completed).length;
            const progress = (completedMilestones / goal.milestones.length) * 100;

            let milestonesHTML = '<ul class="milestone-list">';
            goal.milestones.forEach(m => {
                milestonesHTML += `
                    <li class="milestone-item">
                        <input type="checkbox" id="milestone-${m.id}" data-milestone-id="${m.id}" ${m.completed ? 'checked' : ''}>
                        <label for="milestone-${m.id}" class="${m.completed ? 'completed' : ''}">${this.escapeHTML(m.title)}</label>
                    </li>
                `;
            });
            milestonesHTML += '</ul>';

            card.innerHTML = `
                <div class="goal-header">
                    <h4>${this.escapeHTML(goal.title)}</h4>
                    <span>${Math.round(progress)}%</span>
                    <button class="delete-goal-btn" data-goal-id="${goal.id}">🗑</button>
                </div>
                <div class="goal-progress">
                    <div class="progress-bar-container">
                        <div class="progress-bar" style="width: ${progress}%;"></div>
                    </div>
                </div>
                ${milestonesHTML}
            `;
            return card;
        },

        renderJournal() {
            this.elements.journalDate.textContent = this.state.currentDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
            });
            const dateString = this.getDateString(this.state.currentDate);
            this.elements.journalEntry.value = this.state.data[dateString]?.journal || '';
        },

        renderDashboard() {
            this.renderHabitChart();
            this.renderFocusChart();
            this.renderGoalProgress();
        },

        renderHabitChart() {
            const habitData = this.state.data.habits.map(habit => {
                const completionRate = Math.random(); 
                return completionRate;
            });

            new Chart(this.elements.habitChart, {
                type: 'doughnut',
                data: {
                    labels: this.state.data.habits.map(h => h.title),
                    datasets: [{
                        label: 'Habit Completion',
                        data: this.state.data.habits.map(h => h.streak),
                        backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'],
                    }]
                }
            });
        },

        renderFocusChart() {
            const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            const data = [1.5, 2, 3, 2.5, 4, 1, 0.5];
            
            new Chart(this.elements.focusChart, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Focused Hours',
                        data: data,
                        borderColor: '#3b82f6',
                        tension: 0.4,
                    }]
                },
                options: {
                    scales: { y: { beginAtZero: true } }
                }
            });
        },

        renderGoalProgress() {
            let html = '';
            this.state.data.goals.forEach(goal => {
                const completed = goal.milestones.filter(m => m.completed).length;
                const total = goal.milestones.length;
                const progress = Math.round((completed / total) * 100);
                html += `<p>${goal.title}: ${progress}%</p>`;
            });
            this.elements.goalProgressSummary.innerHTML = html;
        },

        renderBadges() {
            const badgeGallery = this.elements.badgeGallery;
            badgeGallery.innerHTML = '';
            this.state.data.badges.forEach(badge => {
                const badgeCard = this.createBadgeCard(badge);
                badgeGallery.appendChild(badgeCard);
            });
        },

        createBadgeCard(badge) {
            const card = document.createElement('div');
            card.className = `badge-card ${badge.locked ? 'locked' : ''}`;
            card.innerHTML = `
                <div class="badge-icon">${badge.icon}</div>
                <h4 class="badge-title">${this.escapeHTML(badge.title)}</h4>
                <p class="badge-description">${this.escapeHTML(badge.description)}</p>
            `;
            return card;
        },

        addXp(amount) {
            this.state.user.xp += amount;
            if (this.state.user.xp >= 100) {
                this.state.user.level++;
                this.state.user.xp -= 100;
            }
            this.updateProfile();
        },

        updateProfile() {
            this.elements.userLevel.textContent = this.state.user.level;
            this.elements.userXp.style.width = `${this.state.user.xp}%`;
        },

        updateActiveSection() {
            const newSectionId = this.state.activeSection;
            
            this.elements.navLinks.forEach(link => {
                link.classList.toggle('active', link.dataset.section === newSectionId);
            });

            this.elements.contentSections.forEach(section => {
                section.classList.toggle('active', section.id === newSectionId);
            });

            const activeLink = document.querySelector(`.nav-link[data-section="${newSectionId}"]`);
            this.elements.sectionTitle.textContent = activeLink ? activeLink.textContent.substring(2) : 'Dashboard';

            // Control visibility of addItemBtn based on active section
            const sectionsWithoutAddItem = ['pomodoro', 'detox', 'journal', 'dashboard', 'badges'];
            if (sectionsWithoutAddItem.includes(newSectionId)) {
                this.elements.addItemBtn.style.display = 'none';
            } else {
                this.elements.addItemBtn.style.display = 'inline-block';
            }
        },

        attachEventListeners() {
            this.elements.navLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.state.activeSection = link.dataset.section;
                    this.updateActiveSection();
                });
            });

            this.elements.themeToggle.addEventListener('click', this.toggleTheme.bind(this));

            this.elements.prevDayBtn.addEventListener('click', this.changeDay.bind(this, -1));
            this.elements.nextDayBtn.addEventListener('click', this.changeDay.bind(this, 1));
            
            this.elements.habitList.addEventListener('click', this.handleHabitClick.bind(this));
            
            this.elements.goalList.addEventListener('click', (e) => {
                if (e.target.matches('input[type="checkbox"]')) {
                    this.handleGoalClick(e);
                } else if (e.target.matches('.delete-goal-btn')) {
                    const goalId = parseInt(e.target.dataset.goalId);
                    this.deleteGoal(goalId);
                }
            });
            this.elements.saveJournalBtn.addEventListener('click', this.saveJournal.bind(this));
            this.elements.addItemBtn.addEventListener('click', this.openModal.bind(this));
            this.elements.modalCloseBtn.addEventListener('click', this.closeModal.bind(this));
            this.elements.modalForm.addEventListener('submit', this.handleFormSubmit.bind(this));
            this.elements.factoryResetBtn.addEventListener('click', this.openResetModal.bind(this));
            // Event listeners for the new reset modal
            this.elements.resetModalCloseBtn.addEventListener('click', this.closeResetModal.bind(this));
            this.elements.cancelResetBtn.addEventListener('click', this.closeResetModal.bind(this));
            this.elements.confirmResetBtn.addEventListener('click', this.confirmFactoryReset.bind(this));
        },

        openResetModal() {
            this.elements.resetModalContainer.classList.remove('modal-hidden');
        },

        closeResetModal() {
            this.elements.resetModalContainer.classList.add('modal-hidden');
        },

        confirmFactoryReset() {
            this.localStorageManager.clearState();
            location.reload();
        },

        factoryReset() {
            // This function now just opens the custom modal
            this.openResetModal();
        },

        openModal() {
            const section = this.state.activeSection;
            this.elements.modalContainer.classList.remove('modal-hidden');
            let title = '';
            switch (section) {
                case 'planner':
                    title = 'Add New Task';
                    break;
                case 'habits':
                    title = 'Add New Habit';
                    break;
                case 'goals':
                    title = 'Add New Goal';
                    break;
            }
            this.elements.modalTitle.textContent = title;
            this.createForm(section);
        },

        closeModal() {
            this.elements.modalContainer.classList.add('modal-hidden');
        },

        createForm(section) {
            let formHTML = '';
            switch (section) {
                case 'planner':
                    formHTML = `
                        <label for="task-title">Title</label>
                        <input type="text" id="task-title" required>
                        <label for="task-category">Category</label>
                        <input type="text" id="task-category">
                        <label for="task-start">Start Time</label>
                        <input type="time" id="task-start" required>
                        <label for="task-end">End Time</label>
                        <input type="time" id="task-end" required>
                        <button type="submit">Add Task</button>
                    `;
                    break;
                case 'habits':
                    formHTML = `
                        <label for="habit-title">Title</label>
                        <input type="text" id="habit-title" required>
                        <label for="habit-icon">Icon</label>
                        <input type="text" id="habit-icon" required>
                        <button type="submit">Add Habit</button>
                    `;
                    break;
                case 'goals':
                    formHTML = `
                        <label for="goal-title">Goal Title</label>
                        <input type="text" id="goal-title" required>
                        <div id="milestones-container">
                            <label>Milestones:</label>
                            <input type="text" class="milestone-input" placeholder="e.g., Finish Chapter 1">
                        </div>
                        <button type="button" id="add-milestone-btn" class="modal-secondary-btn">Add Another Milestone</button>
                        <button type="submit">Add Goal</button>
                    `;
                    // Attach event listener for adding more milestones
                    setTimeout(() => { // Use setTimeout to ensure the button is in the DOM
                        const addMilestoneBtn = document.getElementById('add-milestone-btn');
                        if (addMilestoneBtn) {
                            addMilestoneBtn.addEventListener('click', () => {
                                const milestonesContainer = document.getElementById('milestones-container');
                                const newInput = document.createElement('input');
                                newInput.type = 'text';
                                newInput.className = 'milestone-input';
                                newInput.placeholder = 'e.g., Learn JavaScript Basics';
                                milestonesContainer.appendChild(newInput);
                            });
                        }
                    }, 0);
                    break;
            }
            this.elements.modalForm.innerHTML = formHTML;
        },

        handleFormSubmit(e) {
            e.preventDefault();
            const section = this.state.activeSection;
            switch (section) {
                case 'planner':
                    const title = document.getElementById('task-title').value;
                    const category = document.getElementById('task-category').value;
                    const startTime = document.getElementById('task-start').value;
                    const endTime = document.getElementById('task-end').value;
                    const dateString = this.getDateString(this.state.currentDate);
                    if (!this.state.data[dateString]) {
                        this.state.data[dateString] = { tasks: [], habits: {}, journal: '' };
                    }
                    const newTask = {
                        id: Date.now(),
                        title,
                        category,
                        start: new Date(`${dateString}T${startTime}`),
                        end: new Date(`${dateString}T${endTime}`),
                    };
                    this.state.data[dateString].tasks.push(newTask);
                    this.renderPlanner();
                    break;
                case 'habits':
                    const habitTitle = document.getElementById('habit-title').value;
                    const habitIcon = document.getElementById('habit-icon').value;
                    const newHabit = {
                        id: Date.now(),
                        icon: habitIcon,
                        title: habitTitle,
                        streak: 0,
                    };
                    this.state.data.habits.push(newHabit);
                    this.renderHabits();
                    break;
                case 'goals':
                    const goalTitle = document.getElementById('goal-title').value;
                    const milestoneInputs = document.querySelectorAll('.milestone-input');
                    const milestones = Array.from(milestoneInputs)
                                        .filter(input => input.value.trim() !== '')
                                        .map((input, index) => ({
                                            id: Date.now() + index, // Unique ID for each milestone
                                            title: input.value.trim(),
                                            completed: false,
                                        }));
                    const newGoal = {
                        id: Date.now(),
                        title: goalTitle,
                        milestones: milestones,
                    };
                    this.state.data.goals.push(newGoal);
                    this.renderGoals();
                    this.showNotification('Goal Added Successfully!');
                    break;
            }
            this.saveState();
            this.closeModal();
            this.checkBadges();
        },

        checkBadges() {
            const completedTasks = Object.values(this.state.data).reduce((acc, day) => acc + (day.tasks?.length || 0), 0);
            if (completedTasks >= 1 && this.state.data.badges.find(b => b.id === 1)?.locked) {
                this.state.data.badges.find(b => b.id === 1).locked = false;
                this.showNotification('Badge Unlocked: First Task!');
            }

            this.state.data.habits.forEach(habit => {
                if (habit.streak >= 3 && this.state.data.badges.find(b => b.id === 2)?.locked) {
                    this.state.data.badges.find(b => b.id === 2).locked = false;
                    this.showNotification('Badge Unlocked: Streak Starter!');
                }
            });

            this.state.data.goals.forEach(goal => {
                const completedMilestones = goal.milestones.filter(m => m.completed).length;
                if (completedMilestones > 0 && goal.milestones.length === completedMilestones && this.state.data.badges.find(b => b.id === 3)?.locked) {
                    this.state.data.badges.find(b => b.id === 3).locked = false;
                    this.showNotification('Badge Unlocked: Goal Getter!');
                }
            });

            const journalEntries = Object.values(this.state.data).filter(day => day.journal).length;
            if (journalEntries >= 1 && this.state.data.badges.find(b => b.id === 4)?.locked) {
                this.state.data.badges.find(b => b.id === 4).locked = false;
                this.showNotification('Badge Unlocked: Journaler!');
            }

            this.renderBadges();
            this.saveState();
        },

        showNotification(message) {
            const notificationContainer = document.getElementById('notification-container');
            const notification = document.createElement('div');
            notification.className = 'notification';
            notification.textContent = message;
            notificationContainer.appendChild(notification);
            setTimeout(() => {
                notification.remove();
            }, 3000);
        },
        
        handleHabitClick(e) {
            const completeButton = e.target.closest('.habit-complete-btn');
            if (completeButton) {
                const habitCard = completeButton.closest('.habit-card');
                const habitId = parseInt(habitCard.dataset.habitId);
                const dateString = this.getDateString(this.state.currentDate);

                if (!this.state.data[dateString]) {
                    this.state.data[dateString] = { tasks: [], habits: {} };
                }
                if (!this.state.data[dateString].habits) {
                    this.state.data[dateString].habits = {};
                }

                const isCompleted = !this.state.data[dateString].habits[habitId];
                this.state.data[dateString].habits[habitId] = isCompleted;
                
                habitCard.classList.toggle('completed', isCompleted);
                this.checkBadges();
                this.saveState();
            }
        },

        handleGoalClick(e) {
            if (e.target.matches('input[type="checkbox"]')) {
                const checkbox = e.target;
                const milestoneId = parseInt(checkbox.dataset.milestoneId);
                const goalCard = checkbox.closest('.goal-card');
                const goalId = parseInt(goalCard.dataset.goalId);

                const goal = this.state.data.goals.find(g => g.id === goalId);
                const milestone = goal.milestones.find(m => m.id === milestoneId);
                
                milestone.completed = checkbox.checked;

                this.renderGoals();
                this.saveState();
            }
        },

        deleteGoal(goalId) {
            this.state.data.goals = this.state.data.goals.filter(goal => goal.id !== goalId);
            this.renderGoals();
            this.saveState();
            this.showNotification('Goal Deleted Successfully!');
        },

        saveJournal() {
            const dateString = this.getDateString(this.state.currentDate);
            if (!this.state.data[dateString]) {
                this.state.data[dateString] = { tasks: [], habits: {}, journal: '' };
            }
            this.state.data[dateString].journal = this.elements.journalEntry.value;
            this.saveState();
            this.renderJournal(); // Re-render journal to reflect saved changes
            this.checkBadges(); // Check for any new badges after saving journal
            // TODO: Add notification
        },

        changeDay(offset) {
            this.state.currentDate.setDate(this.state.currentDate.getDate() + offset);
            this.renderPlanner();
            this.renderHabits();
            this.renderJournal();
            this.saveState();
        },

        toggleTheme() {
            this.state.settings.theme = this.state.settings.theme === 'light' ? 'dark' : 'light';
            this.applyTheme();
            this.saveState();
        },

        applyTheme() {
            document.body.dataset.theme = this.state.settings.theme;
            this.elements.themeToggle.textContent = this.state.settings.theme === 'light' ? '🌙' : '☀️';
        },

        getDateString(date) {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        },

        escapeHTML(str) {
            if (!str) return '';
            return str.replace(/[&<>"']/g, (match) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[match]));
        },
    };

    App.init();
});