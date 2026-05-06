class TimerEngine {
  constructor(options = {}) {
    this.durations = {
      focus: options.focusDuration || DURATIONS.focus,
      short_break: options.shortBreakDuration || DURATIONS.short_break,
      long_break: options.longBreakDuration || DURATIONS.long_break,
    };

    this.phase = PHASES.FOCUS;
    this.timeRemaining = this.durations.focus;
    this.totalTime = this.durations.focus;
    this.isRunning = false;
    this.pomodoroCount = 0;
    this.intervalId = null;

    this.callbacks = {
      onTick: new Set(),
      onPhaseChange: new Set(),
      onFocusComplete: new Set(),
    };

    this._expectedNextTick = 0;
  }

  on(name, fn) {
    if (this.callbacks[name]) {
      this.callbacks[name].add(fn);
    }
  }

  off(name, fn) {
    if (this.callbacks[name]) {
      this.callbacks[name].delete(fn);
    }
  }

  _emit(name, ...args) {
    if (this.callbacks[name]) {
      this.callbacks[name].forEach(fn => fn(...args));
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this._expectedNextTick = performance.now() + 1000;
    this.intervalId = setInterval(() => this._tick(), 1000);
    this._emit('onTick', this.timeRemaining, this.totalTime, this.phase, true);
  }

  pause() {
    if (!this.isRunning) return;
    this.isRunning = false;
    clearInterval(this.intervalId);
    this.intervalId = null;
    this._emit('onTick', this.timeRemaining, this.totalTime, this.phase, false);
  }

  reset() {
    this.pause();
    this.timeRemaining = this.durations[this.phase];
    this.totalTime = this.durations[this.phase];
    this._emit('onTick', this.timeRemaining, this.totalTime, this.phase, false);
  }

  skip() {
    this.pause();
    const wasFocus = this.phase === PHASES.FOCUS;
    this._moveToNextPhase(wasFocus ? false : true);
    this._startNextPhase();
  }

  _tick() {
    const drift = performance.now() - this._expectedNextTick;
    this._expectedNextTick += 1000;

    this.timeRemaining = Math.max(0, this.timeRemaining - 1);

    this._emit('onTick', this.timeRemaining, this.totalTime, this.phase, true);

    if (this.timeRemaining <= 0) {
      this.pause();
      this._handlePhaseComplete();
    } else if (drift > 500) {
      // Drift compensation: skip an extra tick if we're too far behind
      this._expectedNextTick = performance.now() + 1000;
    }
  }

  _handlePhaseComplete() {
    if (this.phase === PHASES.FOCUS) {
      this.pomodoroCount++;
      this._emit('onFocusComplete', this.pomodoroCount);
      this._moveToNextPhase(false);
    } else {
      this._moveToNextPhase(true);
    }
    this._startNextPhase();
  }

  _moveToNextPhase(goingToFocus) {
    const oldPhase = this.phase;

    if (goingToFocus) {
      this.phase = PHASES.FOCUS;
    } else {
      if (this.pomodoroCount >= POMODOROS_BEFORE_LONG_BREAK) {
        this.phase = PHASES.LONG_BREAK;
        this.pomodoroCount = 0;
      } else {
        this.phase = PHASES.SHORT_BREAK;
      }
    }

    this._emit('onPhaseChange', oldPhase, this.phase);
  }

  _startNextPhase() {
    this.timeRemaining = this.durations[this.phase];
    this.totalTime = this.durations[this.phase];
    this.start();
  }

  destroy() {
    this.pause();
    this.callbacks = null;
  }
}
