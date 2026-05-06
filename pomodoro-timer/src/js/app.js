(async function main() {
  // 1. Initialize engine
  const engine = new TimerEngine();

  // 2. Initialize UI
  const timerUI = new TimerUI(engine);

  // 3. Initialize stats
  const statsEngine = new StatsEngine();
  const statsUI = new StatsUI(statsEngine);
  await statsUI.refresh();

  // 4. Wire: focus complete -> record stats -> refresh UI
  engine.on('onFocusComplete', async (count) => {
    const durationMinutes = Math.round(engine.durations.focus / 60);
    await statsEngine.recordPomodoro(durationMinutes);
    await statsUI.refresh();
    await NotificationManager.notifyFocusComplete(count);
  });

  // 5. Wire: phase change -> notification
  engine.on('onPhaseChange', async (oldPhase, newPhase) => {
    await NotificationManager.notifyPhaseChange(newPhase);
  });

  // 6. Wire: tick -> tray update
  engine.on('onTick', (remaining, total, phase, isRunning) => {
    TrayManager.update(phase, remaining, isRunning);
  });

  // 7. Wire: phase change -> tray update
  engine.on('onPhaseChange', (oldPhase, newPhase) => {
    TrayManager.update(newPhase, engine.timeRemaining, false);
  });

  // 8. Initial tray state
  TrayManager.update(PHASES.FOCUS, engine.timeRemaining, false);

  // 9. Start with pulse animation on tomato
  document.querySelector('.tomato-svg').classList.add('pulse');
})();
