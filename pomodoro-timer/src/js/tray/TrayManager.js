class TrayManager {
  static update(phase, remaining, isRunning) {
    const iconName = TRAY_ICONS[phase] || 'tray-idle.png';
    const phaseLabel = PHASE_LABELS[phase] || '番茄钟';
    let tooltip = `番茄钟 - ${phaseLabel}`;
    if (isRunning) {
      const m = String(Math.floor(remaining / 60)).padStart(2, '0');
      const s = String(remaining % 60).padStart(2, '0');
      tooltip += ` (${m}:${s})`;
    } else {
      tooltip += ' (已暂停)';
    }
    try {
      window.pomodoroAPI.tray.update(iconName, tooltip);
    } catch (_) {
      // silent fail
    }
  }
}
