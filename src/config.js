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
    radicals: 8, vocabulary: 8, writing: 5, typing: 8,
    groupQuiz: 12, vocabularyQuiz: 15, writingQuiz: 10, pinyinQuiz: 12,
    questionsPerTense: 2, questionsPerTopic: 2,
    /** Quiz viết ưu tiên chữ đã tập khi có từ bấy nhiêu chữ. */
    minPracticed: 5,
  },

  plan: {
    defaultLevel: 'medium',
    /** Thứ tự này cũng là cách mức học được ghi trong bộ nhớ: chỉ thêm vào cuối. */
    levels: [
      { id: 'light', newItems: 3, review: 10, write: 2, listen: 4 },
      { id: 'medium', newItems: 5, review: 20, write: 4, listen: 6 },
      { id: 'heavy', newItems: 8, review: 30, write: 6, listen: 10 },
    ],
    /** Số mục đến hạn vượt bấy nhiêu lần mức ôn thì tạm dừng mục mới. */
    pauseFactor: 3,
    minHeard: 4,
    radicalShare: 0.6,
    /** Cứ bấy nhiêu cụm tiếng Anh thì có một idiom. */
    idiomEvery: 3,
    grammarQuestions: 3,
  },

  backup: { minItems: 20, remindAfterDays: 7, snoozeDays: 2 },
  stats: { days: 7 },
  speech: { rate: 0.85, slowRate: 0.55 },
  toast: { duration: 3500 },

  pad: { maxSize: 300, ink: '#17171a', grid: '#e9c9c4' },

  hanzi: {
    padding: 16, strokeWidth: 12, outline: '#d8d3cb', speed: 1.1, delay: 220, leniency: 1.2,
    hintAfter: { trace: 1, recall: 3 },
    /** Được lệch 1 lần, cộng thêm 1 lần cho mỗi bấy nhiêu nét. */
    strokesPerMiss: 4,
  },

  handwriting: {
    font: 'Marck Script', grid: 96, fill: 0.62, inkWidth: 0.03, ghost: '#c3cff3', overlayOpacity: 0.45,
    near: 5, farCap: 20, minPoints: 4,
    trace: { coverage: 0.84, precision: 0.8, length: 2.6 },
    recall: { distance: 4.2, rivalRatio: 1.2, rivalMargin: 0.25, length: 2.6 },
  },

  paths: { data: 'data/', i18n: 'i18n/', serviceWorker: 'sw.js' },
};
