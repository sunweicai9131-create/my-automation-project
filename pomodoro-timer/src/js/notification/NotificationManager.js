class NotificationManager {
  static async notifyPhaseChange(newPhase) {
    const msg = NOTIFICATION_MESSAGES[newPhase];
    if (msg) {
      try {
        await window.pomodoroAPI.notification.show(msg.title, msg.body);
      } catch (_) {
        // silent fail
      }
    }
  }

  static async notifyFocusComplete(count) {
    try {
      await window.pomodoroAPI.notification.show(
        '番茄钟',
        `太棒了！已完成 ${count} 个番茄钟。`
      );
    } catch (_) {
      // silent fail
    }
  }
}
