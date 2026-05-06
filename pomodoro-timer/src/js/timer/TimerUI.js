class TimerUI {
  constructor(engine) {
    this.engine = engine;

    this.timerDisplay = document.getElementById('timerDisplay');
    this.phaseLabel = document.getElementById('phaseLabel');
    this.progressFill = document.getElementById('progressFill');
    this.startBtn = document.getElementById('startBtn');
    this.pauseBtn = document.getElementById('pauseBtn');
    this.resetBtn = document.getElementById('resetBtn');
    this.skipBtn = document.getElementById('skipBtn');
    this.tomatoSvg = document.querySelector('.tomato-svg');
    this.dots = document.querySelectorAll('.dot');

    this.circumference = 2 * Math.PI * 100;
    this.progressFill.style.strokeDasharray = this.circumference;

    this._bindControls();
    this._bindEngine();
  }

  _bindControls() {
    this.startBtn.addEventListener('click', () => this.engine.start());
    this.pauseBtn.addEventListener('click', () => this.engine.pause());
    this.resetBtn.addEventListener('click', () => {
      this.engine.reset();
      this._updateDotCount(0);
    });
    this.skipBtn.addEventListener('click', () => this.engine.skip());
  }

  _bindEngine() {
    this.engine.on('onTick', (remaining, total, phase, isRunning) => {
      this._updateDisplay(remaining);
      this._updateProgressRing(remaining, total);
      this._updateTimerColor(remaining, phase);
      this._updateButtonStates(isRunning);
    });

    this.engine.on('onPhaseChange', (oldPhase, newPhase) => {
      this._updatePhaseLabel(newPhase);
      this._updateButtonStates(false);
      this._updateTimerColorFromPhase(newPhase);
      this._animatePhaseChange();

      if (newPhase === PHASES.FOCUS) {
        this._updateDotCount(0);
      }
    });

    this.engine.on('onFocusComplete', (count) => {
      this._updateDotCount(count);
      this._animateTomatoComplete();
    });
  }

  _updateDisplay(seconds) {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    this.timerDisplay.textContent = `${m}:${s}`;

    // Urgent animation when under 1 minute
    if (seconds <= 60 && this.engine.phase === PHASES.FOCUS) {
      this.timerDisplay.classList.add('urgent');
    } else {
      this.timerDisplay.classList.remove('urgent');
    }
  }

  _updateProgressRing(remaining, total) {
    const progress = total > 0 ? remaining / total : 0;
    const offset = this.circumference * (1 - progress);
    this.progressFill.style.strokeDashoffset = offset;
  }

  _updateTimerColor(remaining, phase) {
    if (remaining <= 60 && phase === PHASES.FOCUS) {
      this.timerDisplay.style.color = '#e74c3c';
    } else {
      this.timerDisplay.style.color = PHASE_COLORS[phase];
    }
  }

  _updateTimerColorFromPhase(phase) {
    this.timerDisplay.style.color = PHASE_COLORS[phase];
    this.timerDisplay.classList.remove('urgent');
  }

  _updatePhaseLabel(phase) {
    this.phaseLabel.textContent = PHASE_LABELS[phase];
    this.phaseLabel.style.color = PHASE_COLORS[phase];
  }

  _updateButtonStates(isRunning) {
    this.startBtn.disabled = isRunning;
    this.pauseBtn.disabled = !isRunning;
  }

  _animatePhaseChange() {
    this.phaseLabel.classList.remove('fade-in');
    void this.phaseLabel.offsetWidth;
    this.phaseLabel.classList.add('fade-in');

    // Tomato pulse animation based on phase
    this.tomatoSvg.classList.remove('pulse', 'complete');
    if (this.engine.phase === PHASES.FOCUS) {
      void this.tomatoSvg.offsetWidth;
      this.tomatoSvg.classList.add('pulse');
    }
  }

  _animateTomatoComplete() {
    this.tomatoSvg.classList.remove('complete');
    void this.tomatoSvg.offsetWidth;
    this.tomatoSvg.classList.add('complete');
  }

  _updateDotCount(count) {
    const filled = Math.min(count, 4);
    this.dots.forEach((dot, i) => {
      dot.classList.toggle('filled', i < filled);
    });
  }
}
