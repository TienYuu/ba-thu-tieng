# Muôn Tiếng

App tự học tiếng Trung, Nga, Anh, Pháp và Nhật cho người Việt, chạy offline trên điện thoại (PWA), không cần máy chủ.

- **Tiếng Trung:** pinyin, 214 bộ thủ, tập viết theo thứ tự nét, 723 từ HSK 1 đến 6, ngữ pháp, hội thoại và bài đọc
- **Tiếng Nga:** chữ cái, viết tay có thứ tự nét, gõ từ, ba thì, 652 từ từ nhập môn tới C2, các cách và thể động từ, hội thoại và bài đọc
- **Tiếng Anh:** 462 từ từ nhập môn tới C2, 12 thì, hội thoại, ngữ pháp và từ TOEIC, phrasal verb, idiom, đề Part 5 có tính giờ, bài đọc Part 6 và 7
- **Tiếng Pháp:** phát âm, 624 từ kèm mạo từ từ nhập môn tới C2, tám thì với bảng chia động từ, ngữ pháp, bàn phím chữ có dấu, hội thoại và bài đọc
- **Tiếng Nhật:** hiragana, katakana, 445 kanji kèm âm Hán Việt, tập viết theo thứ tự nét, 624 từ từ nhập môn tới C2 (N5 tới N1 và hơn), mười một thể động từ, bàn phím kana, ngữ pháp, hội thoại, bài đọc có furigana
- **Kinh điển:** 94 bài thơ, truyện và đoạn văn nổi tiếng đã hết bản quyền (Lỗ Tấn, Dostoevsky, Chekhov, Shakespeare, Maupassant, Proust, Akutagawa, Sōseki...), có bản dịch, chú giải từng từ và câu hỏi
- **Bài nghe dài:** 105 bài nghe có ba câu hỏi, ba bài mỗi bậc cho mỗi thứ tiếng, đọc bằng giọng của máy
- **Chung:** lộ trình bài học theo mức độ (cả năm thứ tiếng đủ bảy bậc, từ nhập môn tới C2), ôn ngắt quãng, ghép câu, luyện nói qua micro, sổ câu sai

Bản đồ file, các hàm chính, dạng dữ liệu và nhật ký thay đổi: [PROJECT_NOTES.md](PROJECT_NOTES.md).

## Cấu trúc

```
data/<ngôn ngữ>/   Nội dung bài học, chỉ là JSON
i18n/vi.json       Mọi chữ hiện trên giao diện
css/               tokens (màu, font), base, components, screens
src/
  config.js        Mọi con số chỉnh được: lịch ôn, mức học, ngưỡng chấm...
  core/            Lõi: danh mục, tiến độ, kế hoạch, phiên học, lưu trữ. Không biết gì về giao diện
  languages/       Biến dữ liệu của từng ngôn ngữ thành mục học và câu hỏi
  writing/         Khung viết và cách chấm
  ui/              Màn hình và điều khiển
vendor/            Thư viện ngoài
tools/, tests/     Tạo danh sách offline, kiểm tra tự động
```

Chiều phụ thuộc: `ui` → `languages`, `writing` → `core` → `config`. Phần bên phải không bao giờ gọi ngược lại `ui`, có kiểm tra tự động cho việc này.

## Hay sửa gì thì vào đâu

| Muốn | Sửa |
|---|---|
| Sửa nghĩa, thêm từ, thêm câu | `data/<ngôn ngữ>/*.json` |
| Xếp bài học vào mức độ | `data/<ngôn ngữ>/levels.json` |
| Đổi chữ trên nút, tiêu đề, lời hỏi | `i18n/vi.json` |
| Đổi lịch ôn, số mục mỗi ngày, độ khắt khe khi chấm chữ | `src/config.js` |
| Đổi màu của một ngôn ngữ | `color` trong `data/<ngôn ngữ>/language.json` |
| Thêm ngôn ngữ | Thư mục trong `data/`, một file trong `src/languages/`, một file trong `src/ui/languages/`, rồi thêm vào hai file `index.js` |

**Không đổi `id` của mục đã có**, vì tiến độ của người học được ghi theo `id`. Mục mới thì đặt `id` mới.

Trong dữ liệu: `{ }` đánh dấu cụm đang học trong câu ví dụ, `**đậm**` để in đậm.

## Sau mỗi lần sửa

```
npm run build   # cập nhật danh sách file tải trước, file offline và mã phiên bản
npm test        # 51 kiểm tra: nội dung, lộ trình, thứ tự nét, tiến độ, cấu trúc
npm start       # mở thử ở http://localhost:8000
```

Cần Node.js 22 trở lên, không phải cài thêm thư viện nào. Quên chạy `build` thì điện thoại đã cài app sẽ không nhận bản mới.

## Đưa lên GitHub Pages

**Settings > Pages > Deploy from a branch**, nhánh `main`, thư mục `/ (root)`. Mở địa chỉ bằng Chrome trên điện thoại, chờ dòng "Đã lưu xong", rồi chọn **Cài lên màn hình chính**.

## Nguồn dùng lại

Giấy phép nằm trong `licenses/`.

- Hanzi Writer (MIT), dữ liệu nét chữ từ Make Me a Hanzi (Arphic Public License)
- Nét kana và kanji trong `data/ja/strokes.json` lấy từ [AnimCJK](https://github.com/parsimonhi/animCJK) qua gói `@k1low/hanzi-writer-data-jp` (Arphic Public License, LGPL 3), đã đổi định dạng và gộp các đoạn thuộc cùng một nét kana
- Nguyên văn và furigana các tác phẩm Nhật (đã hết bản quyền) lấy từ [Aozora Bunko](https://www.aozora.gr.jp/)
- Font Unbounded (đã rút gọn còn một độ đậm) và Marck Script (SIL Open Font License)
- Thứ tự nét chữ Nga trong `data/ru/strokes.json` tự dựng trên hình chữ của Marck Script, đối chiếu với mô tả của [BYU Script Tutorial](https://script.byu.edu/russian-handwriting/alphabet/letters)
