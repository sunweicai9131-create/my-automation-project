class StatsEngine {
  constructor() {
    this.data = null;
  }

  async load() {
    try {
      this.data = await window.pomodoroAPI.stats.load();
    } catch (_) {
      this.data = null;
    }
    if (!this.data || typeof this.data.daily === 'undefined') {
      this.data = { daily: {}, sessions: [], lastUpdated: null };
    }
  }

  async save() {
    this.data.lastUpdated = new Date().toISOString();
    try {
      await window.pomodoroAPI.stats.save(this.data);
    } catch (_) {
      // silent fail
    }
  }

  async recordPomodoro(durationMinutes) {
    const today = this._todayStr();
    this.data.daily[today] = (this.data.daily[today] || 0) + 1;
    this.data.sessions.push({
      date: new Date().toISOString(),
      duration: durationMinutes,
      type: 'focus',
    });
    await this.save();
  }

  getTodayCount() {
    return this.data.daily[this._todayStr()] || 0;
  }

  getWeekCount() {
    const { monday, sunday } = this._currentWeekRange();
    let count = 0;
    for (const [dateStr, num] of Object.entries(this.data.daily)) {
      if (dateStr >= monday && dateStr <= sunday) {
        count += num;
      }
    }
    return count;
  }

  getMonthCount() {
    const prefix = this._todayStr().slice(0, 7);
    let count = 0;
    for (const [dateStr, num] of Object.entries(this.data.daily)) {
      if (dateStr.startsWith(prefix)) {
        count += num;
      }
    }
    return count;
  }

  getTotalFocusMinutes() {
    let total = 0;
    for (const s of this.data.sessions) {
      if (s.type === 'focus') {
        total += s.duration;
      }
    }
    return total;
  }

  getCurrentStreak() {
    let count = 0;
    const cursor = new Date();
    // Start from today, count backward
    while (true) {
      const dateStr = this._formatDate(cursor);
      if ((this.data.daily[dateStr] || 0) > 0) {
        count++;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    // If today has no pomodoros, check if yesterday has (streak might be yesterday's)
    const today = this._todayStr();
    if (!this.data.daily[today]) {
      // Check from yesterday
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = this._formatDate(yesterday);
      if (this.data.daily[yesterdayStr]) {
        // Recompute from yesterday
        count = 0;
        const c = new Date(yesterday);
        while (true) {
          const ds = this._formatDate(c);
          if ((this.data.daily[ds] || 0) > 0) {
            count++;
            c.setDate(c.getDate() - 1);
          } else {
            break;
          }
        }
      }
    }
    return count;
  }

  getWeekLabel() {
    const { monday, sunday } = this._currentWeekRange();
    const m = new Date(monday);
    const s = new Date(sunday);
    const monthMap = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
    return `${monthMap[m.getMonth()]}${m.getDate()}日 - ${monthMap[s.getMonth()]}${s.getDate()}日`;
  }

  getMonthLabel() {
    const now = new Date();
    const monthMap = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
    return `${now.getFullYear()}年${monthMap[now.getMonth()]}`;
  }

  _todayStr() {
    return this._formatDate(new Date());
  }

  _formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  _currentWeekRange() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return { monday: this._formatDate(monday), sunday: this._formatDate(sunday) };
  }
}
