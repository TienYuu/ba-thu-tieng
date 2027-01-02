# Ghi chú dự án: Muôn Tiếng

Tên cũ là "Ba thứ tiếng". Địa chỉ trang, tên repo, khóa lưu trong máy (`storageKey`) và tên file sao lưu vẫn giữ tên cũ để không mất tiến độ của người dùng.

Đọc file này trước khi sửa, thay cho việc đọc lại toàn bộ mã nguồn. Mỗi lần làm xong, cập nhật mục **Hiện trạng** và thêm một mục vào đầu **Nhật ký**.

- **Trang đang chạy:** https://tienyuu.github.io/ba-thu-tieng/ (GitHub Pages, nhánh `main`, thư mục gốc). Đẩy lên `main` là cập nhật app của người dùng.
- **Repo:** https://github.com/TienYuu/ba-thu-tieng
- **Loại app:** PWA thuần HTML, CSS, JS (ES modules), không framework, không máy chủ, không thư viện npm. Chạy offline bằng service worker.
- **Lệnh:** `npm run build` (bắt buộc sau mọi lần sửa), `npm test`, `npm start` (http://localhost:8000). Cần Node 22 trở lên.

## Hiện trạng nội dung

Mỗi ô: số từ (và cụm), chủ điểm ngữ pháp, hội thoại, bài đọc thường, bài đọc kinh điển.

| Bậc | Trung `zh` | Nga `ru` | Anh `en` | Pháp `fr` | Nhật `ja` |
|---|---|---|---|---|---|
| Nhập môn | 62, 1, 1, 1, 0 | 48, 1, 1, 1, 0 | 48, 1, 1, 1, 0 | 48, 1, 1, 1, 0 | 48, 1, 1, 1, 0 |
| A1 (HSK 1) | 96, 3, 2, 2, 2 | 114, 3, 2, 2, 1 | 96, 3, 2, 2, 2 | 96, 4, 2, 2, 1 | 96, 4, 2, 2, 1 |
| A2 (HSK 2) | 151, 3, 4, 4, 3 | 185, 3, 4, 3, 3 | 183, 4, 2, 3, 4 | 174, 3, 2, 2, 2 | 174, 3, 2, 2, 2 |
| B1 (HSK 3) | 288, 6, 3, 4, 5 | 180, 6, 3, 4, 8 | 178, 6, 2, 6, 6 | 174, 3, 2, 2, 3 | 174, 3, 2, 2, 2 |
| B2 (HSK 4) | 96, 3, 2, 2, 4 | 96, 3, 2, 2, 9 | 116, 4, 2, 2, 11 | 96, 3, 2, 2, 3 | 96, 3, 2, 2, 5 |
| C1 (HSK 5) | 96, 3, 2, 2, 11 | 96, 3, 2, 2, 5 | 96, 6, 2, 2, 3 | 96, 3, 2, 2, 2 | 96, 3, 2, 2, 4 |
| C2 (HSK 6) | 96, 3, 2, 2, 5 | 96, 3, 2, 2, 5 | 96, 3, 2, 2, 8 | 96, 3, 2, 2, 3 | 96, 3, 2, 2, 4 |
| **Tổng** | 885, 22, 16, 17, 30 | 815, 22, 16, 16, 31 | 813, 27, 13, 18, 34 | 780, 20, 13, 13, 14 | 780, 20, 13, 13, 18 |

Mỗi bậc của mỗi thứ tiếng còn có 3 bài nghe dài, tổng 21 bài một thứ tiếng.

Ngoài ra: Nhật có 208 kana, 445 kanji, 11 thể với 16 động từ mẫu; Pháp có 27 cách viết và âm, 8 thì với 16 động từ mẫu; Trung có 214 bộ thủ và 54 âm pinyin; Nga có 33 chữ cái và 3 thì; Anh có 12 thì và đề Part 5 (813 gồm 618 từ, 107 phrasal verb, 88 idiom).

**Chuẩn chung cho mọi ngôn ngữ, kể cả ngôn ngữ thêm sau:** bảy bậc. Nhập môn ít nhất 48 từ, 1 ngữ pháp, 1 hội thoại, 1 bài đọc. Từ A1 tới C2, mỗi bậc ít nhất 96 từ, 3 ngữ pháp, 2 hội thoại, 2 bài đọc, 1 tác phẩm. Bậc nào cũng ít nhất 3 bài nghe. `FLOOR` trong `tests/path.test.mjs` kiểm tra. Ngôn ngữ chưa đủ bậc phải có `"isGrowing": true` trong `language.json`, đủ bảy bậc thì bỏ dòng đó. Ghép HSK 1 tới 6 với A1 tới C2 chỉ là thứ tự học trong app, không phải quy đổi bằng cấp: Fachverband Chinesisch xếp HSK 6 chỉ khoảng B2.

Từ nào có câu ví dụ thì cũng có một bài luyện nói.

## Muốn làm gì thì mở file nào

| Việc | File | Hàm hoặc chỗ cần xem |
|---|---|---|
| Đổi bài học thuộc mức nào, tên mức, thứ tự bài | `data/<mã>/levels.json` | không phải sửa code |
| Thêm từ | `data/zh/words.json`, `data/ru/words.json`, `data/en/{business,phrasal-verbs,idioms}.json` | rồi thêm `id` vào một bài trong `levels.json` |
| Thêm ngữ pháp | `data/zh/grammar.json`, `data/ru/topics.json`, `data/en/grammar.json` | như trên. `data/ru/grammar.json` là bảng chia động từ, không phải chủ điểm |
| Thêm hội thoại, bài đọc | `data/<mã>/dialogues.json`, `readings.json` | bài đọc Trung và Nga phải có đủ từ trong `glossary` |
| Thêm bài nghe dài | `data/<mã>/listening.json` | thêm `id` vào `listenings` của bài `<bậc>-listening` trong `levels.json`; trang ở `src/ui/languages/listening.js`, cao độ từng vai ở `CONFIG.speech.pitches` |
| Thêm tác phẩm kinh điển | `data/<mã>/classics.json` | thêm `id` vào bài `<mức>-classics` trong `levels.json`; trang danh sách ở `src/ui/languages/classics.js` |
| Tiếng Pháp: âm, động từ, thì | `data/fr/sounds.json`, `data/fr/verbs.json` | dạng chia lấy từ Lefff. passé composé, plus-que-parfait, futur proche do `src/languages/fr.js` ghép ra (`table`). Thêm thì: `tenses` trong `verbs.json`, `table`, nhóm trong `language.json`, `explain.frenchTense` trong `i18n/vi.json` |
| Tiếng Nhật: kana, kanji, thể động từ | `data/ja/{kana,kanji,verbs}.json` | thêm chữ để viết thì phải có dòng nét trong `strokes.json`; thêm thể: `forms` trong `verbs.json` rồi `tenses` của một bài trong `levels.json` |
| Hai từ gần nghĩa làm phương án sai của nhau | `data/<mã>/confusable.json` | thêm một nhóm |
| Chữ trên giao diện | `i18n/vi.json` | gọi bằng `t('khóa', { biến })` |
| Tên và ảnh app | `manifest.webmanifest`, `index.html`, `assets/icons/muon-tieng*` | đổi ảnh thì phải đổi cả tên file, vì Chrome so địa chỉ ảnh chứ không so nội dung |
| Lịch ôn, số mục mỗi ngày, cỡ quiz | `src/config.js` | `CONFIG` |
| Luyện nói: cách chấm, ngưỡng đạt | `src/languages/speaking.js`, `CONFIG.speaking` | `createSpeechCheck` |
| Luyện nói: micro, lỗi quyền, mạng | `src/core/listen.js`, `src/ui/mic.js` | `listen`, `micPanel` |
| Luyện nói: chữ đồng âm, số, viết tắt | `data/zh/sounds.json`, `data/ja/sounds.json` (cách đọc kana của chữ có kanji), `data/fr/homophones.json`, `numbers` và `contractions` trong `data/<mã>/language.json` | không phải sửa code |
| Cách tính lộ trình | `src/languages/path.js` | `createPath` |
| Màn hình lộ trình và trang bài học | `src/ui/languages/path.js` | `pathPages` |
| Kế hoạch mỗi ngày | `src/core/plan.js` | `dailyPlan`, `planSteps` trong từng ngôn ngữ |
| Màn hình chính, quiz, tiến độ | `src/ui/screens/{home,quiz-setup,quiz-run,stats}.js` | |

## Bản đồ mã nguồn

Chiều phụ thuộc: `ui` → `languages`, `writing` → `core` → `config`. Không gọi ngược, có test kiểm tra.

### `src/core/`: lõi, không biết gì về giao diện
| File | Hàm chính |
|---|---|
| `catalog.js` | `registerLanguage`, `getLanguage`, `allLanguages`, `getItem`, `hasItem`, `findItems({ lang, group, skill, level, listenable })` trả về danh sách id, `createQuestion(id, { listen })` |
| `plan.js` | `dailyPlan`, `nextStep`, `completeStep`, `restartDay`, `setLevel` (mức nhẹ, vừa, nhiều), `startLevel(lang)`, `setStartLevel(lang, id)` (mức độ bắt đầu), `togglePart` |
| `progress.js` | `recordAnswer(id, đúng, lầnĐầu)`, `isSeen`, `unseen`, `countSeen`, `stage`, `dueItems`, `weakItems`, `accuracy`, `streak` |
| `sessions.js` | `QuizSession`, `CardSession`, `WritingSession` |
| `exam.js` | `selectExam`, `ExamSession` (đề có giờ) |
| `store.js`, `schema.js` | `store.state`, `saveState`, `exportState`, `importState`; `serialize`, `deserialize` đổi sang dạng rút gọn để lưu |
| `listen.js` | `canListen()`, `listen(locale, { onPartial })` trả về `{ status, texts }`, `finishListening`, `cancelListening`: nhận giọng nói bằng Web Speech API |
| `backup.js`, `offline.js`, `i18n.js`, `loader.js`, `speech.js`, `util.js` | sao lưu, cài app, `t()`, tải JSON, giọng đọc, hàm nhỏ |

### `src/languages/`: biến dữ liệu thành mục học và câu hỏi
| File | Hàm chính |
|---|---|
| `zh.js`, `ru.js`, `en.js` | `createChinese`, `createRussian`, `createEnglish`: tải dữ liệu, tạo `items`, `question()`, `planSteps(count)`, `path` |
| `path.js` | `createPath(file, content)`, xem mục Lộ trình |
| `vocabulary.js`, `sentences.js`, `grammar.js`, `dialogues.js`, `readings.js` | `createVocabulary`, `createSentences`, `blankItems` và `askBlank`, `createDialogues`, `createReadings`: dùng chung cho mọi ngôn ngữ |
| `listening.js` | `createListenings(file)`: bài nghe dài, trả về `{ list, items, question }` |
| `speaking.js` | `createSpeaking(vocabulary)`, `speechFor(wordIds)`, `createSpeechCheck(meta, sounds)`: so lời nói với câu mẫu từng từ |
| `ja.js`, `speaking-ja.js` | `createJapanese`; `createJapaneseSpeechCheck(readings)`: so cả mặt chữ lẫn cách đọc kana, khớp một trong hai là đúng |
| `practice.js` | `grammarFor(path, topics, wordItems)`: câu ngữ pháp kèm trong kế hoạch |
| `describe.js` | `describe(item)` trả về `{ title, detail }`, `sectionOf` |
| `shared.js` | `choice`, `distractors`, `parseExample`, và mô tả dạng dữ liệu của câu hỏi |

### `src/ui/`: màn hình
- `app.js`: `createApp`, định tuyến và bắt sự kiện bấm (`data-act`, `data-go`, `data-say`).
- `components.js`: mảnh giao diện (`button`, `row`, `chipRow`, `header`, `page`...). `launch.js`: `startQuiz`, `startCards`, `startWriting`, `startSpeaking`. `mic.js`: `micPanel`, `turnOnMic`, `turnOffMic`.
- `ui-state.js`: trạng thái không lưu. `enterLesson`, `leaveLesson`, `backOf(lang)` giúp nút quay lại trở về đúng bài học.
- `languages/{zh,ru,en}.js`: trang từng ngôn ngữ, mảng `SECTIONS` là thứ tự tab. Trang dùng chung: `path`, `vocabulary`, `grammar`, `practice`, `dialogue`, `reading`, `listening`, `classics`.
- `screens/`: `home`, `plan`, `quiz-setup`, `quiz-run`, `cards`, `writing`, `exam`, `mistakes`, `stats`.

### `src/writing/`: khung viết
`hanzi-pad.js` (chữ Hán, dùng Hanzi Writer), `ink-pad.js` và `ink-score.js` (chữ Nga, chấm theo hình), `stroke-order.js` (thứ tự nét).

### Địa chỉ trong app
`#home`, `#plan`, `#quiz`, `#stats`, `#mistakes`, `#zh`, `#ru`, `#en`, `#<mã>-lesson-<id bài>`, `#<mã>-grammar-<id>`, `#<mã>-dialogue-<id>`, `#<mã>-reading-<id>`, `#<mã>-listening-<id>`, `#en-eu0`, `#ru-present`.

## Lộ trình

`data/<mã>/levels.json`:

```
{ "levels": [ { "id", "name", "summary", "isDefault"?, "lessons": [
    { "id", "name", "items"?: [id mục], "groups"?: [id nhóm], "tenses"?, "grammar"?, "dialogues"?, "readings"?: [id], "listenings"?: [id] } ] } ] }
```

- `items` là thẻ học của bài. `groups` lấy mọi mục trắc nghiệm của một nhóm (pinyin, từng nhóm bộ thủ).
- Mỗi mục chỉ nằm ở **một** bài, và mọi mục đều phải có mức. Bài viết, gõ, ghép câu tự theo mức của mục gốc qua `baseId`. `tests/path.test.mjs` kiểm tra cả hai điều này.
- `isDefault` là mức kế hoạch bắt đầu khi người học chưa chọn. Tiếng Anh đặt ở B1 để người đang học TOEIC không bị quay về từ dễ.
- `path` có: `levels`, `lessons`, `start()`, `sequence()`, `inOrder(ids)`, `levelOf(id)`, `currentLesson()`, `withinReach(ids, wordIds)`, `tag(items)`.
- Thứ tự học: từ mức bắt đầu lên tới mức cao nhất, rồi mới quay về các mức thấp hơn. Không khóa bài nào. Riêng bộ thủ trong kế hoạch luôn đi từ phổ biến tới ít gặp.

## Dạng dữ liệu và cách đặt mã

| Loại | Trường | Mã |
|---|---|---|
| Từ Trung | `text, pinyin, hanviet, meaning, example, examplePinyin, translation, radicals` (mỗi chữ một mã bộ), `tiles` (các ô ghép câu, bỏ dấu câu) | `hz-<chữ>` |
| Từ Nga | `text` (có trọng âm U+0301), `meaning, gender?, example` (không trọng âm), `translation, note?` | `rw-<từ không trọng âm>` |
| Từ Pháp | `text` kèm mạo từ, `meaning, gender?, example, translation, note?`. Dấu nháy cong `’`, dấu cách không ngắt trước `? ! : ;` | `fw-<cả cụm, dấu cách và dấu nháy thành ->` |
| Từ Nhật | `text`, `pinyin` là cách đọc kana (chỉ khi có kanji), `hanviet, meaning, example, examplePinyin, translation, tiles` | `jw-<từ>` |
| Kana, kanji | `kana.json`: `char, sound, pair, say, example`; `kanji.json`: `char, hanviet, meaning, on, kun, level, examples` | `jh-` hiragana, `jk-` katakana và kanji |
| Từ Anh | `text, meaning, example, translation, note?` | `eb-` từ, `ep-` phrasal verb, `ei-` idiom |
| Câu ngữ pháp | `sentence` có `___`, `answer, distractors` (3), `explanation, translation?, pinyin?` | `zg`, `rg`, `eg` + `<chủ điểm>-<số>` |
| Hội thoại | `lines`, câu có `id` là câu người học trả lời | `zd`, `rd`, `ed` |
| Bài đọc | `paragraphs, questions, part?`, chữ Trung tách từ bằng `\|` | `zr`, `rr`, `er` |
| Bài nghe dài | `name, summary, speakers?, lines, questions` (3). Câu: `text, translation, who?` (số thứ tự vai), Trung thêm `pinyin`, Nhật dùng `furigana` thay `text` | bài `0` tới `20`; câu hỏi `zn`, `rn`, `en`, `fn`, `jn` + `<số>-<số>` |
| Tác phẩm kinh điển | như bài đọc, thêm `author, year, about, isRetold?` và `glossary` riêng; `\n` trong `text` là xuống dòng thơ | bài `c0`, `c1`...; câu hỏi `zc`, `rc`, `ec` + `<số>-<số>` |

Mã tự sinh: `bs-` ghép câu, `rtw-` gõ từ Nga, `ftw-` gõ từ Pháp, `fv-`/`ff-<thì>-<số>` chọn/gõ dạng chia, `fs-` âm tiếng Pháp, `jtw-` gõ từ Nhật, `jv-`/`jf-<thể>-<số>` chọn/gõ thể động từ Nhật, `sp-` luyện nói (không vào lịch ôn chung), `w` + mã là bài viết tay.

## Quy tắc không được phá

1. **Không đổi hay xóa `id` đã phát hành**, tiến độ được lưu theo `id`. Danh sách nằm ở `tests/fixtures/item-ids.json`, thêm mục mới thì thêm mã vào đó.
2. Chữ hiển thị nằm trong `i18n/vi.json`, bài học nằm trong `data/`. Code không được chứa chữ có dấu (trừ chú thích).
3. Dạng lưu trong bộ nhớ (`schema.js`) phải đọc được bản sao lưu cũ. Trường mới để tùy chọn, như `set.sl` (mức bắt đầu).
4. `{ }` đánh dấu từ đang học trong câu ví dụ, `**đậm**` để in đậm. Không dùng HTML trong dữ liệu.
5. Chạy `npm run build` trước khi commit, nếu không điện thoại đã cài app sẽ không nhận bản mới.

## Cách kiểm tra nội dung mới

- **Tiếng Trung:** pinyin của từ so với CC-CEDICT (gói npm `cedict-json`), câu so với `pypinyin`, mức từ so với danh sách HSK 2.0 (`@leonsilicon/hsk2.0`).
- **Tiếng Nga:** chính tả, trọng âm, giống và dạng biến đổi so với OpenRussian (gói npm `russian-word-mcp`).
- **Tiếng Pháp:** chính tả so với `dictionary-fr` (đọc bằng `nspell`), giống so với `french-words-gender-lefff`, dạng chia lấy từ `french-verbs-lefff`, âm so với eSpeak (`phonemizer-fork`, `espeakng-loader` trên PyPI).
- **Tiếng Nhật:** từ và cách đọc so với JMdict, âm on kun so với KANJIDIC (`jamdict-data` trên PyPI), câu tách bằng `fugashi` với `unidic-lite` rồi đọc soát lại. Tác phẩm lấy từ Aozora Bunko (mã thẻ: 蜘蛛の糸 92, 羅生門 127, 坊っちゃん 752, 吾輩は猫である 789, 夢十夜 799, 注文の多い料理店 43754, 方丈記 975), furigana của nguyên tác thắng cách đọc của bộ tách từ.
- Chỉ dùng từ điển để đối chiếu, không chép dữ liệu của họ vào repo.
- Nghĩa tiếng Việt, câu ví dụ, câu hỏi và giải thích là tự soạn, **chưa có người bản ngữ xem lại**.

## Nhật ký

### 2027-01-02: Bài nghe dài có câu hỏi
- **Nội dung thêm:** 105 bài nghe (21 mỗi thứ tiếng, 3 mỗi bậc), 315 câu hỏi. Bài học mới `<bậc>-listening` ngay trước bài kinh điển đầu tiên của bậc. Thể loại: tự giới thiệu, thông báo, tin nhắn thoại, thời tiết, bản tin, phỏng vấn, tranh luận.
- **Cách học:** tab **Bài nghe**. Nghe cả bài hoặc nghe chậm, trả lời ba câu, trả lời hết mới hiện chữ (có nút xem chữ luôn). Câu hỏi không vào lịch ôn và sổ câu sai vì cần nghe cả bài.
- **Giọng đọc:** giọng của máy, `speakLines` trong `src/core/speech.js` đọc từng câu. Hai vai dùng chung một giọng ở hai cao độ. Chuyển trang thì `stopPlaying`. Chưa nghe thử trên điện thoại thật.
- **Code dời chỗ:** `rubyHtml` từ `src/ui/languages/reading.js` sang `src/ui/markup.js`, chỉ nhận chữ Hán trước `[ ]`. Đã so trên mọi bài đọc tiếng Nhật, kết quả như cũ.
- **Đáp án đúng không được hay dài hơn hẳn** phương án sai, `tests/listening.test.mjs` kiểm tra.
- **Công cụ soạn:** `/mnt/project-files/ba-thu-tieng/cong-cu-nghe/` (ngoài repo): `<mã>.txt` là nguồn, `build.py` tạo lại `listening.json`, `words-zh.txt`, `fix-zh.txt`, `fix-ja.txt` sửa cách đọc. Chạy `build.py` nhiều lần được, lần sau thay lần trước. Cần `CEDICT` trỏ tới file CC-CEDICT dạng JSON của gói npm `cedict-json`.
- **Đã soát:** chính tả Nga, Anh, Pháp bằng từ điển; pinyin và furigana đọc lại từng câu. Chưa có người bản ngữ xem lại. Bài Nhập môn ngắn, khoảng 15 tới 20 giây.

### 2027-01-02: Thêm 793 từ A2 và B1
- **Nội dung thêm:** Trung 162, Nga 163, Anh 156, Pháp 156, Nhật 156 từ. Bài học mới: Trung `hsk2-10`, `hsk3-11` tới `hsk3-20`; Nga `a2-10` tới `a2-15`, `b1-9` tới `b1-14`; Anh `a2-9` tới `a2-14`, `b1-10` tới `b1-15`; Pháp và Nhật `a2-9` tới `a2-14`, `b1-9` tới `b1-14`. Đều nằm ngay trước bài kinh điển của bậc.
- **Tiếng Trung giờ đủ từ HSK 2.0 cấp 1 tới 3**, trừ các cặp như 虽然……但是…… thì học từng từ. Còn thiếu 509 từ cấp 4. Kỳ thi đã chuyển sang HSK 3.0 từ tháng 12/2026 với danh sách từ khác, chưa đối chiếu theo danh sách đó.
- **Công cụ soạn:** `/mnt/project-files/ba-thu-tieng/cong-cu-tu-vung/` (ngoài repo). Nguồn là `<mã>.txt`, `gan-nghia.txt` (nhóm gần nghĩa). `chk.py` soát từ điển, `build.py` chèn vào `data/`, `ids.mjs` thêm mã. `build.py` chỉ chạy được một lần trên bản chưa có các từ này.
- **Đã soát:** pinyin với CC-CEDICT, trọng âm và dạng từ Nga với OpenRussian, chính tả Anh và Pháp, giống với Lefff, cách đọc tiếng Nhật với JMdict và UniDic. Chưa có người bản ngữ xem lại.

### 2026-12-31: Tiếng Nhật B1 tới C2, đủ bảy bậc
- **Nội dung thêm:** 384 từ, 284 kanji, chủ điểm `jg8` tới `jg19`, hội thoại `jd5` tới `jd12`, bài đọc `jr5` tới `jr12`, bốn thể `passive`, `causative`, `causativepassive`, `imperative`. Bỏ `isGrowing` của tiếng Nhật.
- **Tác phẩm `c3` tới `c17`:** B1 注文の多い料理店 (trích, 2 phần); B2 蜘蛛の糸 (trọn vẹn, 5 phần); C1 坊っちゃん, 吾輩は猫である (mở đầu), 羅生門 (mở đầu và kết); C2 夢十夜 第一夜 (trọn vẹn cả đêm, 3 phần), 方丈記 (mở đầu, văn cổ, tách từ bằng tay).
- **Sửa lỗi:** câu nghe kana đôi khi có hai lựa chọn đọc giống nhau (じ và ぢ, ず và づ). `askKana` trong `src/languages/ja.js` giờ lọc theo âm.
- **Một từ có hai cách đọc trong cùng bài** (下 là した và もと): chú giải ghi cả hai, furigana trong bài ghi đúng chỗ đó.
- **Dấu ゝ ゞ** hiện trống nếu máy chỉ có font WenQuanYi (máy ảo Linux). Thử với IPAGothic thì hiện đủ; điện thoại dùng font CJK riêng, chưa kiểm tra trên máy thật.
- **Công cụ soạn** (`cong-cu-nhat/`): thêm `w2.txt`, `w3.txt`, `c2.py`, `c3.py`, `g2.txt`, `cut.py` (chọn đoạn trích), `patch.txt` và `fix.txt` (sửa cách đọc), `src/*.txt` (nguyên văn có furigana), `show.py` (in ra để soát).

### 2026-12-31: Tiếng Nhật, đợt 1 (Nhập môn tới A2)
- **Nội dung:** `data/ja/`: 208 kana, 161 kanji, 240 từ, 8 chủ điểm (`jg0` tới `jg7`), 5 hội thoại, 5 bài đọc, 3 tác phẩm: 桃太郎 và 浦島太郎 (kể lại), ba bài haiku. Đợt 2 là B1 tới C2 (N3 tới N1), khi đó bỏ `isGrowing`.
- **`isUnspaced`** trong `language.json` của Trung và Nhật: chữ viết liền, ghép câu không có dấu cách, bàn phím không có phím cách, danh sách dùng cỡ chữ lớn. Dùng cờ này thay cho so sánh `lang === 'zh'`.
- **Furigana:** `paragraph.furigana` chép lại `text`, sau mỗi cụm kanji có `[cách đọc]`. `createReadings` gắn vào từng mảnh (`ruby`), `reading.js` vẽ bằng `<ruby>`, tắt được bằng nút "Chỉ bài đọc".
- **Giọng đọc** nhận kana (`say`, `voiceOf`) để máy không đọc nhầm kanji. Câu ví dụ và bài đọc thì đưa nguyên câu.
- **Tập viết:** `hanzi-pad.js` nhận `strokesOf` để lấy nét của Nhật, vì một số chữ khác nét chữ Trung.
- **Bàn phím kana:** phím ゛ và ゜ đổi chữ ngay trước con trỏ (`KANA_MARKS` trong `quiz-run.js`). Gõ hiragana hay katakana đều được chấp nhận (`comparable`).
- **Kế hoạch mỗi ngày** có bước Kana riêng, học hết kana thì chuyển sang kanji.
- **Công cụ soạn:** `/mnt/project-files/ba-thu-tieng/cong-cu-nhat/` (ngoài repo): `w1.txt`, `kanji.txt`, `c1.py`, `g1.txt` là nguồn, `build.py` tạo `data/ja/*.json`. Đường dẫn trỏ tới `/tmp/ja`.
- **Test mới:** `tests/japanese.test.mjs`.

### 2026-12-31: Tiếng Pháp B1 tới C2, đủ bảy bậc
- **Nội dung thêm:** 384 từ; ngữ pháp `8` tới `19`; hội thoại `5` tới `12`; bài đọc `5` tới `12`; 11 bài kinh điển `c3` tới `c13`; bốn thì `futursimple`, `conditionnel` (B1), `subjonctif`, `plusqueparfait` (B2). Passé simple là chủ điểm ngữ pháp ở C1, không có bảng chia.
- **Kinh điển và số sách Gutenberg:** Chanson d'automne (15112), Le Petit Chaperon rouge (33931, đổi chính tả cổ, có lược), Le Dormeur du val (29302), Les Misérables (17489), La Parure (14790), L'Albatros (6099), Candide (4650, có lược), Madame Bovary (14155), Proust (2650). Đã so từng cụm ba từ với bản gốc.
- **Code:** `simple`, `compound` trong `src/languages/fr.js`; subjonctif luôn hiện kèm "que". Bỏ `isGrowing` của tiếng Pháp.
- **Công cụ soạn:** `/mnt/project-files/ba-thu-tieng/cong-cu-phap/` (ngoài repo). `build.mjs` tạo `data/fr/*.json` từ `words*.txt`, `content*.mjs`, `gloss*.txt`; `homo.py` tạo lại `homophones.json`; `chk.mjs` soát chính tả và giống. Đường dẫn trong đó trỏ tới `/tmp/fr`. Nếu sửa thẳng file JSON thì đừng chạy lại `build.mjs`, vì nó ghi đè.

### 2026-12-31: Tiếng Pháp, đợt đầu (Nhập môn tới A2)
- **Người dùng chọn làm tiếng Pháp trước tiếng Nhật.** Đợt sau của tiếng Pháp là B1 tới C2.
- **Nội dung:** `data/fr/`: 240 từ, 8 chủ điểm ngữ pháp (`fg0` tới `fg7`), 5 hội thoại, 5 bài đọc, 3 tác phẩm: Le Corbeau et le Renard (kể lại), Demain dès l'aube (Gutenberg 29844), La Cigale et la Fourmi (Gutenberg 56327, đổi chính tả cổ: paîrai, oût, chantois).
- **Code:** `src/languages/fr.js`, `src/ui/languages/fr.js`. Bàn phím có hàng chữ có dấu, ở `keyboard` trong `data/fr/language.json`. `comparable` coi nháy thẳng và nháy cong như nhau.
- **Ngang hàng với ba thứ tiếng kia:** có ô màu trên màn hình chính và bật sẵn trong kế hoạch, theo yêu cầu của người dùng (bản đầu tiên để tắt sẵn và gom vào mục riêng, đã bỏ). Quiz trộn chỉ lấy thứ tiếng đang bật, Tiến độ chỉ hiện thứ tiếng đang bật hoặc đã học.
- **Luyện nói:** `data/fr/homophones.json` gom các từ đọc giống nhau (parle, parles, parlent), tạo bằng eSpeak. Thêm từ Pháp mới thì phải tạo lại file này.
- **Chưa làm:** tải riêng dữ liệu từng thứ tiếng. Dữ liệu tiếng Pháp còn nhỏ nên chưa cần.
- **Test mới:** `tests/french.test.mjs`.

### 2026-12-31: Bậc ngang nhau, tên Muôn Tiếng, kế hoạch Nhật và Pháp
- **Cùng bảy bậc:** Anh thêm `a0`, `a1`; Nga thêm `c2`; tên bậc tiếng Trung ghi "A1 (HSK 1)" tới "C2 (HSK 6)". Mã bậc cũ giữ nguyên.
- **Nội dung mới:** 84 từ Trung, 160 từ Nga, 192 từ Anh; ngữ pháp Trung `19` tới `21`, Nga `18` tới `21`, Anh `23` tới `26`; hội thoại Trung `12` tới `15`, Nga `11` tới `15`, Anh `0` tới `12`; bài đọc Trung `14` tới `16`, Nga `13` tới `15`, Anh `15` tới `17`; hai ngụ ngôn Aesop kể lại `c32`, `c33` (Anh, `a1-classics`).
- **Chuyển bậc:** thì `eu0`, `eu1` từ A2 xuống A1. Nga `c2-classics` (Анна Каренина, Шинель) và `c2-crime` (Преступление и наказание) lấy từ C1; `c1-dostoevsky` còn Мальчик у Христа на ёлке và Белые ночи; `c1-classics` của tiếng Nga không còn.
- **Hội thoại tiếng Anh:** `data/en/dialogues.json`, nhóm `dialogue` trong `data/en/language.json`, nối trong `src/languages/en.js` và `src/ui/languages/en.js`. Tab "Luyện đề" đổi thành "Thực hành".
- **Đề Part 5** bỏ qua chủ điểm có `examWeight: 0` (`examSources` trong `src/languages/en.js`), dùng cho ngữ pháp nhập môn và A1.
- **Tên và ảnh:** ảnh gốc `assets/icons/muon-tieng.svg`, thêm bản `maskable` cho Android.
- **Test mới:** "các ngôn ngữ có cùng số bậc" trong `tests/path.test.mjs`.

### 2026-12-27: HSK 5, HSK 6, Nga C1, Anh C2 và luyện nói
- **Mức mới:** `hsk5`, `hsk6`, Nga `c1`, Anh `c2`. Thêm 132 từ Trung, 72 từ Nga, 60 từ và 12 idiom Anh; ngữ pháp Trung `15` tới `18`, Nga `15` tới `17`, Anh `20` tới `22`; bài đọc Trung `10` tới `13`, Nga `10` tới `12`, Anh `13`, `14`; hội thoại Trung `9` tới `11`, Nga `9`, `10`.
- **Chia lại tác phẩm** (mã tác phẩm giữ nguyên, chỉ đổi bài học chứa nó):

| Bài học | Tác phẩm |
|---|---|
| `hsk4-classics` | 落花生, 背影, 一件小事 |
| `hsk5-classics`, `hsk5-luxun` | 匆匆, 再别康桥, 荷塘月色; 故乡, 孔乙己 |
| `hsk6-classics` | 论语, 狂人日记, 阿Q正传, 祝福 |
| Nga `b2-classics`, `b2-chekhov` | Парус, Русский язык, Смерть чиновника; Ванька, Хамелеон |
| Nga `c1-classics`, `c1-dostoevsky` | Анна Каренина, Шинель; toàn bộ Dostoevsky |
| Anh `c1-classics` | Gettysburg Address, The Tell-Tale Heart, Sonnet 18 |
| Anh `c2-classics`, `c2-novels` | A Tale of Two Cities, Walden, Hamlet; Gatsby, Jane Eyre, Frankenstein, Moby-Dick |

- Các bài `hsk4-luxun`, `b2-dostoevsky`, `b2-chekhov-gogol`, `c1-novels` nhắc ở các mục cũ bên dưới không còn nữa.
- **Luyện nói:** đọc câu ví dụ vào micro, app tô từ sai hoặc sót. Có ở trang bài học, trang từ vựng, tab Thực hành, quiz dạng Nói, một bước trong kế hoạch, và trả lời hội thoại bằng giọng nói. Khi đã quen (qua ô 1) thì giấu câu mẫu.
- **Giới hạn:** nhận giọng nói là dịch vụ của trình duyệt, cần micro và thường cần mạng; trình duyệt không có thì app báo. Chỉ chấm từ nghe được, không chấm thanh điệu hay trọng âm. Mới thử bằng bộ nhận giọng nói giả lập, **chưa thử bằng giọng người thật**.
- `data/zh/sounds.json` (chữ đồng âm) tạo bằng `pypinyin`. Khi thêm từ mới mà câu đọc đúng vẫn bị báo sai vì chữ đồng âm thì thêm vào đây.
- **Test mới:** `tests/speaking.test.mjs`.

### 2026-12-27: Ba truyện ngắn trọn vẹn
- **Toàn văn thay cho trích đoạn**, vẫn là 69 tác phẩm nhưng thành 93 bài đọc:

| Truyện | Bài học | Mã theo thứ tự phần |
|---|---|---|
| 孔乙己 (Khổng Ất Kỷ) | `hsk4-luxun` | `c27, c19, c20, c28, c21, c29, c22` |
| Ванька (Vanka) | `b2-chekhov-gogol` | `c24, c28, c29, c30, c25` |
| The Last Leaf (Chiếc lá cuối cùng) | `b2-classics` | `c28, c29, c18, c30, c31, c19` |

- **Mã không theo thứ tự phần** vì phần cũ giữ nguyên mã và câu hỏi (tiến độ không mất), phần mới lấy mã nối tiếp. Thứ tự đọc do `readings` trong `levels.json` và thứ tự trong `classics.json` quyết định, hai nơi phải giống nhau. Số phần nằm trong `name` và `summary` ("phần 2/7").
- **Nguồn và đối chiếu:** 吶喊 (Gutenberg 27166), Wikisource tiếng Nga, The Trimmed Lamp (Gutenberg). Đã ghép mọi đoạn lại và so với nguồn từ câu đầu tới câu cuối: không thiếu, không thừa chữ nào. Chỉ khác dấu hai chấm, dấu ё và chính tả hiện nay (著 thành 着, 钞 thành 抄).
- **Muốn làm trọn vẹn truyện khác:** cắt thẳng từ nguồn thành đoạn dài tới khoảng 1.000 chữ cái, chia 5 tới 7 phần, mỗi phần ít nhất 3 câu hỏi. Chú giải Trung và Nga phải đủ mọi từ, `tests/classics.test.mjs` báo từ còn thiếu.
- Từ nói sai chuẩn trong Ванька (ихний, вчерась) và giọng Đức của cụ Behrman (vill, bose) được chú giải kèm dạng chuẩn.

### 2026-12-24: Truyện vừa của Dostoevsky, Lỗ Tấn và 41 tác phẩm mới
- **Thêm 41 tác phẩm, 55 bài đọc** (cột Kinh điển ở bảng Hiện trạng đếm số bài đọc). Truyện dài chia thành nhiều bài, tên có số phần: `孔乙己 (1)` tới `(4)`. Mã nối tiếp: Trung `c9` tới `c26`, Nga `c9` tới `c27`, Anh `c10` tới `c27`.
- **Bài học chỉ có tác phẩm:** `hsk4-luxun`, `b2-dostoevsky`, `b2-chekhov-gogol`, `c1-novels`. Các tác phẩm khác nằm trong `<mức>-classics`.
- **Bài học mới:** 24 từ mỗi thứ tiếng (`hsk4-5`, `hsk4-6`, `b2-5`, `b2-6`, `c1-7`, `c1-8`) và mỗi thứ tiếng một chủ điểm ngữ pháp (Trung `14`, Nga `14`, Anh `19`).
- **Nguồn:** cắt thẳng từ văn bản gốc, Lỗ Tấn từ Gutenberg 27166 (吶喊) và Wikisource (祝福), Nga từ Wikisource, Anh từ Gutenberg. Đổi 著 thành 着, 罢 thành 吧, thêm dấu ё theo từ điển. Đoạn trích có thể bỏ bớt đoạn giữa. 塞翁失马 và 愚公移山 là kể lại (`isRetold`).
- **Lưu ý:** khóa trong `glossary` phải viết thường (`阿q`), vì `readings.js` tra bằng chữ thường. Tiếng Trung cắt từ bằng dấu `|`, mỗi mảnh phải có trong chú giải.
- **Bản quyền:** chỉ nhận tác giả mất đã lâu và sách in trước 1931. Chưa đưa vào: Hemingway, Lão Xá, Robert Frost.

### 2026-12-24: Tác phẩm kinh điển, HSK 4, tiếng Nga B2, thêm tiếng Anh C1
- **Kinh điển:** 28 tác phẩm ở `data/{zh,ru,en}/classics.json`, có tab riêng (`classics` trong `SECTIONS`) và nằm trong bài cuối của mỗi mức, mã bài `<mức>-classics`. Bài này không có thẻ từ nên trang bài học ẩn nút Học và Quiz.
- **Nguồn:** chỉ lấy tác phẩm đã hết bản quyền, nguyên văn theo Wikisource (Trung, Nga) và Project Gutenberg (Anh). Diễn văn Gettysburg theo bản Bliss. Ba truyện 守株待兔, 画蛇添足, Репка là kể lại (`isRetold`). Chữ Trung theo chính tả hiện nay (罢 thành 吧, 狠 thành 很). Không dùng bản dịch của người khác, bản dịch tự soạn.
- **Code:** `createReadings(file, classics, words)` gộp bài đọc và tác phẩm (`isClassic`), `lookUp(form, reading)` tra trong chú giải của chính bài đó. `isPlain` trong `src/ui/languages/reading.js` lọc bài đọc thường.
- **Bài học mới:** 56 từ HSK 4 (chủ điểm ngữ pháp `12`, `13`), 48 từ Nga B2 (`12`, `13`), 24 từ Anh C1 (`17`, `18`).
- **Test mới:** `tests/classics.test.mjs`: đủ tác giả, bản dịch, và từ nào cũng tra được nghĩa.

### 2026-12-24: App tự chuyển sang bản mới
- Trước đây bản mới chỉ hiện sau khi đóng rồi mở lại app, và app mở sẵn thì không hỏi bản mới. Giờ `checkForUpdate` trong `src/core/offline.js` hỏi mỗi lần người học quay lại app; tải xong thì `src/main.js` tự tải lại trang nếu `isIdle()` (trong `src/ui/ui-state.js`), còn đang làm bài thì chỉ nhắn.

### 2026-12-24: Bảng chữ cái Nga đọc tên chữ
- Nút **Nghe chữ cái** ở thẻ chữ cái đọc `name` trong `data/ru/letters.json` (ví dụ "бэ"), không đọc từ ví dụ nữa. Từ ví dụ có nút **Nghe ví dụ** riêng ngay dưới (`details.letter` trong `src/ui/languages/ru.js`).
- `askLetter` trong `src/languages/ru.js`: câu hỏi về chữ cái đọc tên chữ, dạng nghe là nghe tên rồi chọn chữ. Riêng câu điền chữ còn thiếu vẫn đọc cả từ.

### 2026-12-24: Báo rõ khi máy không đọc được
- Người dùng báo tiếng Nga không nghe được. App dùng giọng đọc của máy (Web Speech API) nên máy phải có giọng Nga. Trang web không tự cài giọng vào máy được.
- `src/core/speech.js`: `speak` giờ là hàm bất đồng bộ, chờ tới khi máy thật sự đọc, quá `CONFIG.speech.startTimeout` mà im lặng thì trả về `'no-voice'`. Không gọi `cancel()` khi không có gì đang đọc.
- `src/ui/say.js` hiện lời nhắn `speech.noVoice` trong `i18n/vi.json`. Kiểm tra ở `tests/speech.test.mjs`.
- Phương án dự phòng nếu máy không cài được giọng: kèm sẵn âm thanh tạo bằng RHVoice (giọng `aleksandr-hq`, CC BY-SA 4.0). Chưa làm, chờ người dùng chọn.

### 2026-12-24: Lộ trình theo mức độ, thêm nội dung nâng cao
- **Nội dung mới:** 139 từ HSK 3, 99 từ Nga B1, 96 từ Anh (48 A2, 48 C1), 18 chủ điểm ngữ pháp (120 câu), 6 hội thoại, 13 bài đọc.
- **File mới:** `data/{zh,ru,en}/levels.json`, `src/languages/path.js`, `src/ui/languages/path.js`, `tests/path.test.mjs`, `PROJECT_NOTES.md`, `CLAUDE.md`.
- **Thay đổi hành vi:** tab **Lộ trình** đứng đầu mỗi ngôn ngữ; quiz lọc được theo mức; Tiến độ có bảng theo mức; kế hoạch lấy mục mới theo lộ trình và cho chọn mức bắt đầu; ngữ pháp trong kế hoạch không vượt mức của từ đang học.
- **Sửa trong code cũ:** `catalog.js` (lọc `level`), `plan.js` (`startLevel`, `setStartLevel`), `schema.js` (`set.sl`), `practice.js`, `zh.js`, `ru.js` (thêm `baseId` cho bài gõ), `en.js` (`newItems` theo mức), các trang trong `src/ui/languages/`, `quiz-setup.js`, `stats.js`, `home.js`.
- **Đổi tên:** tab "Từ TOEIC" thành "Từ vựng", vì giờ có cả từ cơ bản và nâng cao.

### 2026-12-23
- `57b6941`: sổ câu sai, ghép câu, đề Part 5 có giờ, hội thoại, đọc hiểu.
- `41a64a6`: từ HSK 2, thêm từ Nga và TOEIC, ngữ pháp cho cả ba ngôn ngữ.
- `4d95d7d`: thứ tự nét chữ Nga viết tay, giao diện mới cho điện thoại, tối ưu tốc độ.
- `88baf67`: tách dữ liệu, chữ giao diện, cấu hình và code thành module riêng.
- `720b39a`: bản đầu tiên.

## Việc còn lại
- Chưa thử trên điện thoại thật: viết bằng ngón tay, giọng đọc Trung và Nga.
- Tiếng Nhật và tiếng Pháp chưa thử giọng đọc và micro trên điện thoại thật.
- Luyện nói chưa thử với giọng người thật trên điện thoại.
- Ý tưởng chưa làm: ghi âm rồi nghe lại, tự thêm từ của riêng mình.
