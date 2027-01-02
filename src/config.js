/** Mọi con số và đường dẫn điều chỉnh được của app nằm ở đây. Chữ hiển thị nằm trong i18n/, bài học nằm trong data/. */
export const CONFIG = {
  locale: 'vi',
  dateLocale: 'vi-VN',
  storageKey: 'ba-thu-tieng-v1',
  backupPrefix: 'ba-thu-tieng',

  srs: {
    /** Số ngày chờ tới lần ôn kế tiếp, theo hộp. Hộp 1 là mới học hoặc vừa trả lời sai. */
    intervals: [0, 1, 3, 7, 14, 30, 60],
    /** Từ hộp này trở lên coi là nhớ lâu. */
    masteredBox: 4,
  },

  quiz: {
    options: 4,
    sizes: [10, 20, 40],
    /** Trong lúc học, một mục sai được hỏi lại nhiều nhất bấy nhiêu lần. */
    maxRetries: 2,
    /** Tỷ lệ câu nghe khi trộn các dạng. */
    listenShare: 0.4,
    /** Tỷ lệ câu nghe rồi gõ lại, trong số các câu nghe có dạng này. */
    dictationShare: 0.3,
    /** Tỷ lệ câu hỏi thanh điệu bằng chữ thay vì bằng tiếng. */
    toneReadingShare: 0.3,
    /** Đúng dưới mức này thì tính là mục hay sai. */
    weakBelow: 0.7,
    recentResults: 8,
  },

  batch: {
    sentences: 8, radicals: 8, vocabulary: 8, writing: 5, typing: 8,
    groupQuiz: 12, vocabularyQuiz: 15, writingQuiz: 10, pinyinQuiz: 12,
    questionsPerTense: 2, questionsPerTopic: 2,
    /** Quiz viết ưu tiên chữ đã tập khi có từ bấy nhiêu chữ. */
    minPracticed: 5,
  },

  /** Bài ghép câu chỉ dùng câu ví dụ có số ô trong khoảng này. */
  sentences: { min: 3, max: 12 },
  /** Đề TOEIC mini: Part 5 thật có 30 câu, nên làm trong khoảng 10 phút. */
  exam: { questions: 30, minutes: 10, warnSeconds: 60 },
  mistakes: { batch: 20 },

  plan: {
    defaultLevel: 'medium',
    /** Thứ tự này cũng là cách mức học được ghi trong bộ nhớ: chỉ thêm vào cuối. */
    levels: [
      { id: 'light', newItems: 3, review: 10, write: 2, listen: 4, speak: 3 },
      { id: 'medium', newItems: 5, review: 20, write: 4, listen: 6, speak: 5 },
      { id: 'heavy', newItems: 8, review: 30, write: 6, listen: 10, speak: 8 },
    ],
    /** Số mục đến hạn vượt bấy nhiêu lần mức ôn thì tạm dừng mục mới. */
    pauseFactor: 3,
    minHeard: 4,
    radicalShare: 0.6,
    /** Thứ tự xen kẽ các bộ từ tiếng Anh. */
    englishMix: ['business', 'phrasalVerbs', 'business', 'phrasalVerbs', 'idioms'],
    /** Học được bấy nhiêu từ Trung, Nga hoặc Pháp thì kế hoạch bắt đầu có câu ngữ pháp. */
    wordsBeforeGrammar: 20,
    grammarQuestions: 3,
    /** Số câu ghép từ các từ vừa học trong ngày. */
    buildSentences: 2,
  },

  backup: { minItems: 20, remindAfterDays: 7, snoozeDays: 2 },
  stats: { days: 7 },
  /** startTimeout: chờ quá bấy nhiêu mili giây mà máy vẫn im lặng thì báo cho người học. pitches: cao độ giọng của từng vai trong bài nghe. */
  speech: { rate: 0.85, slowRate: 0.55, startTimeout: 5000, pitches: [1.1, 0.75] },
  /**
   * Luyện nói. pass: phần câu phải khớp để tính là đúng, câu có từ shortSentence từ trở xuống thì phải khớp hết.
   * alternatives: số cách hiểu xin từ máy, lấy cách khớp nhất. replyMatch: mức khớp để nhận một câu trả lời trong hội thoại.
   */
  speaking: { batch: 8, pass: 0.8, shortSentence: 2, alternatives: 5, maxSeconds: 20, replyMatch: 0.6 },
  toast: { duration: 3500 },
  /** Rung nhẹ khi trả lời, tính bằng mili giây. Chỉ có trên máy hỗ trợ. */
  haptics: { right: 12, wrong: [24, 50, 24] },
  /** Bỏ qua lần chạm ngay sau khi trả lời, để không bấm nhầm Tiếp. */
  tapGuard: 280,
  swipe: { distance: 60, slope: 0.6 },

  pad: { maxSize: 340, maxHeightShare: 0.46, maxPixelRatio: 2, ink: '#17171a', grid: '#e9c9c4' },

  hanzi: {
    padding: 16, strokeWidth: 12, outline: '#d8d3cb', speed: 1.1, delay: 220, leniency: 1.2,
    hintAfter: { trace: 1, recall: 3 },
    /** Được lệch 1 lần, cộng thêm 1 lần cho mỗi bấy nhiêu nét. */
    strokesPerMiss: 4,
  },

  handwriting: {
    font: 'Marck Script', fill: 0.62, inkWidth: 0.03, ghost: '#c3cff3', overlayOpacity: 0.45, minPoints: 4,
    /** Lưới để so hình, tính bằng ô. Các khoảng cách bên dưới tính theo phần của cạnh lưới. */
    grid: 64,
    near: 0.052, farCap: 0.21,
    trace: { coverage: 0.84, precision: 0.8, length: 2.6 },
    recall: { distance: 0.044, rivalRatio: 1.2, rivalMargin: 0.0026, length: 2.6 },
    /** Nhận xét thứ tự nét: lệch quá mức này (phần của cỡ chữ) thì coi là viết khác thứ tự. */
    order: { samples: 48, tolerance: 0.1 },
    /** Hoạt hình thứ tự nét. speed: số lần cỡ chữ mỗi giây. */
    demo: { speed: 1.15, pause: 320, reveal: 0.13, pen: 0.022 },
    guide: { radius: 11, arrow: 7, arrowAt: 30, arrowEvery: 95 },
  },

  paths: { data: 'data/', i18n: 'i18n/', serviceWorker: 'sw.js', hanziWriter: 'vendor/hanzi-writer.min.js' },
};
