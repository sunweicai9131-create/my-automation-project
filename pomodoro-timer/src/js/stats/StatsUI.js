class StatsUI {
  constructor(engine) {
    this.engine = engine;

    this.todayEl = document.getElementById('todayCount');
    this.weekEl = document.getElementById('weekCount');
    this.monthEl = document.getElementById('monthCount');
    this.totalEl = document.getElementById('totalCount');
    this.streakEl = document.getElementById('streakCount');
    this.minutesEl = document.getElementById('totalMinutes');
    this.weekLabel = document.getElementById('weekLabel');
    this.monthLabel = document.getElementById('monthLabel');

    this._bindToggle();
  }

  _bindToggle() {
    const toggle = document.getElementById('statsToggle');
    const content = document.getElementById('statsContent');
    const arrow = document.getElementById('statsArrow');

    toggle.addEventListener('click', () => {
      const isOpen = content.classList.toggle('open');
      arrow.classList.toggle('open', isOpen);
    });
  }

  async refresh() {
    await this.engine.load();
    this.todayEl.textContent = this.engine.getTodayCount();
    this.weekEl.textContent = this.engine.getWeekCount();
    this.monthEl.textContent = this.engine.getMonthCount();
    this.streakEl.textContent = this.engine.getCurrentStreak();
    this.totalEl.textContent = this.engine.data.sessions.filter(s => s.type === 'focus').length;
    this.minutesEl.textContent = this.engine.getTotalFocusMinutes();

    try {
      this.weekLabel.textContent = this.engine.getWeekLabel();
      this.monthLabel.textContent = this.engine.getMonthLabel();
    } catch (_) {
      this.weekLabel.textContent = '本周';
      this.monthLabel.textContent = '本月';
    }
  }
}
