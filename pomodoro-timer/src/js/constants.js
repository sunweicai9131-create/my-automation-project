const PHASES = {
  FOCUS: 'focus',
  SHORT_BREAK: 'short_break',
  LONG_BREAK: 'long_break',
};

const DURATIONS = {
  focus: 25 * 60,
  short_break: 5 * 60,
  long_break: 15 * 60,
};

const POMODOROS_BEFORE_LONG_BREAK = 4;

const PHASE_LABELS = {
  focus: '专注中',
  short_break: '短休息',
  long_break: '长休息',
};

const PHASE_COLORS = {
  focus: '#e74c3c',
  short_break: '#2ecc71',
  long_break: '#3498db',
};

const TRAY_ICONS = {
  focus: 'tray-focus.png',
  short_break: 'tray-break.png',
  long_break: 'tray-break.png',
};

const NOTIFICATION_MESSAGES = {
  focus: { title: '番茄钟', body: '专注完成！该休息一下了。' },
  short_break: { title: '番茄钟', body: '休息结束，开始新的专注吧！' },
  long_break: { title: '番茄钟', body: '长休息结束，开始新的番茄钟循环！' },
};
