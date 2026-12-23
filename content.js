// Nội dung tiếng Nga và tiếng Anh. Sửa hoặc thêm bài ngay trong file này.
// Chữ | tên | cách đọc gần đúng | IPA | từ ví dụ | nghĩa | nhóm
const RU_GROUPS = ['Giống chữ Latin', 'Dễ nhầm với Latin', 'Lạ hình, quen âm', 'Chữ hoàn toàn mới'];
const RU_LETTERS = `А а|а|a|a|а́дрес|địa chỉ|1
Б б|бэ|b (rung)|b|банк|ngân hàng|3
В в|вэ|v|v|вода́|nước|2
Г г|гэ|g (gờ)|ɡ|го́род|thành phố|3
Д д|дэ|đ|d|дом|ngôi nhà|3
Е е|е|ie (ye)|je|е́сли|nếu|2
Ё ё|ё|iô (yo)|jo|ёлка|cây thông|3
Ж ж|жэ|gi, cong lưỡi|ʐ|жена́|vợ|4
З з|зэ|d (z)|z|зима́|mùa đông|3
И и|и|i|i|и́мя|tên|3
Й й|и краткое|i ngắn|j|май|tháng năm|3
К к|ка|c, k|k|кот|con mèo|1
Л л|эль|l|l|ла́мпа|cái đèn|3
М м|эм|m|m|ма́ма|mẹ|1
Н н|эн|n|n|нос|cái mũi|2
О о|о|ô|o|о́сень|mùa thu|1
П п|пэ|p|p|папа|bố|3
Р р|эр|r rung lưỡi|r|рука́|bàn tay|2
С с|эс|x (s nhẹ)|s|сын|con trai|2
Т т|тэ|t|t|там|ở đó|1
У у|у|u|u|у́тро|buổi sáng|2
Ф ф|эф|ph (f)|f|фильм|bộ phim|3
Х х|ха|kh|x|хлеб|bánh mì|2
Ц ц|цэ|ts|ts|центр|trung tâm|4
Ч ч|че|ch, mềm|tɕ|час|giờ|4
Ш ш|ша|s, cong lưỡi|ʂ|шко́ла|trường học|4
Щ щ|ща|x kéo dài, mềm|ɕː|борщ|súp củ dền|4
Ъ ъ|твёрдый знак|dấu cứng, không có âm|–|объе́кт|đối tượng|4
Ы ы|ы|ư lai i|ɨ|ты|bạn (cậu)|4
Ь ь|мягкий знак|dấu mềm, không có âm|ʲ|день|ngày|4
Э э|э|e|e|э́то|đây là|3
Ю ю|ю|iu (yu)|ju|юг|phía nam|4
Я я|я|ia (ya)|ja|я́блоко|quả táo|4`.replace('папа', 'па́па');
const RU_NOTES = {
  'В': 'Trông như B Latin nhưng đọc là v.', 'Н': 'Trông như H nhưng đọc là n.', 'Р': 'Trông như P nhưng đọc là r rung.',
  'С': 'Trông như C, luôn đọc là s.', 'У': 'Trông như Y nhưng đọc là u.', 'Х': 'Trông như X nhưng đọc là kh.',
  'Е': 'Đầu từ hoặc sau nguyên âm đọc là ye. Sau phụ âm, nó làm mềm phụ âm đó.', 'О': 'Chỉ đọc rõ là ô khi có trọng âm. Không trọng âm thì ngả về a.',
  'Ё': 'Luôn mang trọng âm. Sách báo Nga hay viết thành е.', 'Ъ': 'Tách phụ âm phía trước khỏi nguyên âm phía sau.', 'Ь': 'Làm mềm phụ âm đứng ngay trước.',
  'Ы': 'Không đứng đầu từ thuần Nga. Giữ khẩu hình i rồi kéo lưỡi lùi lại.', 'Г': 'Trong đuôi -ого, -его đọc là v, ví dụ его́ (yivô).',
  'Ш': 'Không có dạng mềm.', 'Щ': 'Khác Ш: mềm hơn và kéo dài hơn.', 'Б': 'Cuối từ đọc thành p.', 'Д': 'Cuối từ đọc thành t.', 'З': 'Cuối từ đọc thành x (s).', 'Ж': 'Cuối từ đọc thành ш.'
};
// nguyên thể | nghĩa | 6 ngôi hiện tại (я, ты, он/она, мы, вы, они) | nhóm chia
const RU_VERBS = `чита́ть|đọc|чита́ю чита́ешь чита́ет чита́ем чита́ете чита́ют|1
рабо́тать|làm việc|рабо́таю рабо́таешь рабо́тает рабо́таем рабо́таете рабо́тают|1
знать|biết|зна́ю зна́ешь зна́ет зна́ем зна́ете зна́ют|1
де́лать|làm|де́лаю де́лаешь де́лает де́лаем де́лаете де́лают|1
игра́ть|chơi|игра́ю игра́ешь игра́ет игра́ем игра́ете игра́ют|1
ду́мать|suy nghĩ|ду́маю ду́маешь ду́мает ду́маем ду́маете ду́мают|1
говори́ть|nói|говорю́ говори́шь говори́т говори́м говори́те говоря́т|2
смотре́ть|xem|смотрю́ смо́тришь смо́трит смо́трим смо́трите смо́трят|2
учи́ть|học (thuộc)|учу́ у́чишь у́чит у́чим у́чите у́чат|2
люби́ть|yêu, thích|люблю́ лю́бишь лю́бит лю́бим лю́бите лю́бят|2
звони́ть|gọi điện|звоню́ звони́шь звони́т звони́м звони́те звоня́т|2
по́мнить|nhớ|по́мню по́мнишь по́мнит по́мним по́мните по́мнят|2`;
const RU_LESSONS = [
  { id: 'present', name: 'Thì hiện tại', sum: 'Đổi đuôi động từ theo 6 ngôi', points: [
    'Tiếng Nga chỉ có một thì hiện tại. Я чита́ю vừa là "tôi đọc" vừa là "tôi đang đọc".',
    'Nhóm 1 (thường là đuôi -ать): bỏ -ть rồi thêm -ю, -ешь, -ет, -ем, -ете, -ют.',
    'Nhóm 2 (thường là đuôi -ить): bỏ -ить rồi thêm -ю, -ишь, -ит, -им, -ите, -ят. Sau ч, ш, щ, ж viết -у và -ат: я учу́, они́ у́чат.',
    'Смотре́ть có đuôi -еть nhưng chia theo nhóm 2. Люби́ть thêm л ở ngôi я: люблю́.',
    'Động từ "là" (быть) bỏ trống ở hiện tại: Я студе́нт = Tôi là sinh viên.'] },
  { id: 'past', name: 'Thì quá khứ', sum: 'Đổi đuôi theo giống và số, không theo ngôi', points: [
    'Bỏ -ть của nguyên thể rồi thêm đuôi quá khứ.',
    'Chủ ngữ giống đực: -л (он чита́л). Giống cái: -ла (она́ чита́ла). Giống trung: -ло (письмо́ лежа́ло).',
    'Số nhiều mọi giống: -ли (они́ чита́ли). Вы luôn dùng -ли, kể cả khi nói lịch sự với một người.',
    'Với я và ты, đuôi theo giới tính người đó: nam nói я чита́л, nữ nói я чита́ла.'] },
  { id: 'future', name: 'Thì tương lai', sum: 'бу́ду + nguyên thể', points: [
    'Với động từ chưa hoàn thành: chia быть ở tương lai rồi thêm nguyên thể. Я бу́ду чита́ть = Tôi sẽ đọc.',
    'я бу́ду, ты бу́дешь, он/она́ бу́дет, мы бу́дем, вы бу́дете, они́ бу́дут.',
    'Động từ hoàn thành không dùng бу́ду. Dạng chia của nó tự mang nghĩa tương lai: я прочита́ю = tôi sẽ đọc xong.',
    'Nên học động từ theo cặp: чита́ть (quá trình) và прочита́ть (có kết quả).'] }
];
const RU_SUBJ = ['я', 'ты', 'он', 'мы', 'вы', 'они́'];
const RU_BE = ['бу́ду', 'бу́дешь', 'бу́дет', 'бу́дем', 'бу́дете', 'бу́дут'];

// Tiếng Anh: 12 thì. q = [câu, đáp án đúng, 3 đáp án sai, giải thích]
const EN = [
 { name: 'Present simple', vi: 'Hiện tại đơn', g: 0, f: ['S + V(s/es)', 'S + do/does not + V', 'Do/Does + S + V?'], use: 'Thói quen, sự thật, lịch trình cố định',
   sign: 'always, usually, every day, on Mondays', ex: 'The store opens at 9 a.m. every day.', trap: 'Lịch tàu xe, lịch họp dùng hiện tại đơn dù nói về tương lai: The train leaves at 6 tomorrow.',
   q: [['Our accountant ___ the expense reports every Friday.', 'reviews', ['review', 'is reviewing', 'has reviewed'], 'every Friday là thói quen, chủ ngữ số ít nên thêm -s.'],
       ['The office ___ on national holidays.', "doesn't open", ["don't open", "isn't opening", "hasn't opened"], 'Quy định cố định, chủ ngữ số ít dùng doesn’t.'],
       ['How often ___ the committee meet?', 'does', ['is', 'has', 'do'], 'Hỏi tần suất thì dùng do/does. The committee đi với does.'],
       ['Water ___ at 100 degrees Celsius at sea level.', 'boils', ['is boiling', 'boiled', 'has boiled'], 'Sự thật khoa học dùng hiện tại đơn.']] },
 { name: 'Present continuous', vi: 'Hiện tại tiếp diễn', g: 0, f: ['S + am/is/are + V-ing', 'S + am/is/are not + V-ing', 'Am/Is/Are + S + V-ing?'], use: 'Việc đang diễn ra lúc nói, việc tạm thời, kế hoạch đã sắp xếp',
   sign: 'now, right now, at the moment, currently', ex: 'She is talking to a client right now.', trap: 'Động từ chỉ trạng thái (know, want, need, belong) thường không dùng tiếp diễn.',
   q: [['Please be quiet. The director ___ on the phone right now.', 'is talking', ['talks', 'talked', 'has talked'], 'right now cho biết việc đang diễn ra.'],
       ['The technicians ___ the server at the moment.', 'are repairing', ['repair', 'is repairing', 'repaired'], 'at the moment, chủ ngữ số nhiều dùng are.'],
       ['I ___ in a hotel this week while my apartment is being painted.', 'am staying', ['stay', 'have been stayed', 'stays'], 'Tình huống tạm thời dùng hiện tại tiếp diễn.'],
       ['Look! It ___ outside.', 'is snowing', ['snows', 'snowed', 'has snowed'], 'Look! báo hiệu việc đang xảy ra trước mắt.']] },
 { name: 'Present perfect', vi: 'Hiện tại hoàn thành', g: 0, f: ['S + have/has + V3', 'S + have/has not + V3', 'Have/Has + S + V3?'], use: 'Việc đã xảy ra nhưng còn liên quan đến hiện tại, trải nghiệm, việc kéo dài đến nay',
   sign: 'since, for, already, yet, just, ever, so far', ex: 'We have worked together since 2019.', trap: 'Có mốc quá khứ cụ thể (yesterday, last week, in 2020) thì phải dùng quá khứ đơn.',
   q: [['Ms. Lee ___ for this company since 2018.', 'has worked', ['works', 'worked', 'is working'], 'since + mốc thời gian, việc còn kéo dài đến nay.'],
       ["We haven't received the shipment ___.", 'yet', ['already', 'since', 'ago'], 'Câu phủ định với hiện tại hoàn thành dùng yet ở cuối câu.'],
       ['Sales ___ by 12 percent so far this year.', 'have increased', ['increase', 'increased', 'had increased'], 'so far this year tính đến hiện tại, dùng hiện tại hoàn thành.'],
       ['___ you ever been to Singapore?', 'Have', ['Did', 'Do', 'Are'], 'ever + been hỏi trải nghiệm, dùng Have.']] },
 { name: 'Present perfect continuous', vi: 'Hiện tại hoàn thành tiếp diễn', g: 0, f: ['S + have/has been + V-ing', 'S + have/has not been + V-ing', 'Have/Has + S + been + V-ing?'], use: 'Nhấn mạnh việc kéo dài liên tục đến hiện tại, hoặc vừa dừng và còn để lại dấu vết',
   sign: 'for two hours, all day, how long, lately', ex: 'I have been waiting for an hour.', trap: 'Đếm số lần hoặc số lượng đã xong thì dùng hiện tại hoàn thành: I have written three emails.',
   q: [['They ___ for a new office since March, and they are still looking.', 'have been looking', ['are looking', 'looked', 'had looked'], 'since March + still: việc liên tục đến hiện tại.'],
       ['Her eyes are tired because she ___ at a screen all day.', 'has been staring', ['stares', 'is staring', 'will be staring'], 'Hành động kéo dài vừa qua để lại dấu vết ở hiện tại.'],
       ['How long ___ English?', 'have you been learning', ['are you learning', 'do you learn', 'were you learning'], 'How long hỏi độ dài đến nay, dùng hoàn thành tiếp diễn.'],
       ['It ___ for three days, and the streets are still flooded.', 'has been raining', ['is raining', 'rains', 'was raining'], 'for three days và kết quả còn ở hiện tại.']] },
 { name: 'Past simple', vi: 'Quá khứ đơn', g: 1, f: ['S + V2/V-ed', 'S + did not + V', 'Did + S + V?'], use: 'Việc đã kết thúc tại một thời điểm xác định trong quá khứ',
   sign: 'yesterday, last week, two days ago, in 2020', ex: 'We signed the contract last Monday.', trap: 'Sau did và did not, động từ về nguyên thể: did not go, không phải did not went.',
   q: [['The company ___ its headquarters to Da Nang in 2020.', 'moved', ['has moved', 'moves', 'had been moving'], 'in 2020 là mốc quá khứ cụ thể.'],
       ['Mr. Tran ___ the meeting yesterday because he was ill.', "didn't attend", ["hasn't attended", "doesn't attend", "didn't attended"], 'yesterday, và sau didn’t là động từ nguyên thể.'],
       ['When ___ the package arrive?', 'did', ['has', 'was', 'is'], 'Hỏi thời điểm của việc đã xong dùng When did.'],
       ['She ___ an email to all staff two hours ago.', 'sent', ['has sent', 'sends', 'was sent'], 'ago luôn đi với quá khứ đơn.']] },
 { name: 'Past continuous', vi: 'Quá khứ tiếp diễn', g: 1, f: ['S + was/were + V-ing', 'S + was/were not + V-ing', 'Was/Were + S + V-ing?'], use: 'Việc đang diễn ra tại một thời điểm trong quá khứ, hoặc đang diễn ra thì việc khác xen vào',
   sign: 'while, when, at 8 p.m. last night', ex: 'I was cooking when the phone rang.', trap: 'Việc dài dùng quá khứ tiếp diễn, việc ngắn xen vào dùng quá khứ đơn.',
   q: [['I ___ a report when the power went out.', 'was writing', ['wrote', 'have written', 'am writing'], 'Việc đang diễn ra thì việc ngắn xen vào.'],
       ['At 9 p.m. last night, we ___ dinner with clients.', 'were having', ['had had', 'have had', 'are having'], 'Thời điểm cụ thể trong quá khứ, việc đang diễn ra.'],
       ['While Anna was answering calls, Ben ___ the files.', 'was sorting', ['sorts', 'has sorted', 'is sorting'], 'Hai việc song song trong quá khứ.'],
       ['They ___ attention when the manager explained the new rule, so they missed it.', "weren't paying", ["aren't paying", "haven't paid", "don't pay"], 'Đang không chú ý tại lúc việc khác xảy ra.']] },
 { name: 'Past perfect', vi: 'Quá khứ hoàn thành', g: 1, f: ['S + had + V3', 'S + had not + V3', 'Had + S + V3?'], use: 'Việc xảy ra trước một việc khác trong quá khứ',
   sign: 'before, after, by the time, already', ex: 'The train had left before we arrived.', trap: 'By the time + quá khứ đơn thì mệnh đề kia dùng quá khứ hoàn thành.',
   q: [['By the time we arrived, the presentation ___.', 'had already started', ['has already started', 'already starts', 'will have started'], 'By the time + quá khứ đơn: việc kia xảy ra trước.'],
       ['She realized that she ___ her laptop at home.', 'had left', ['has left', 'leaves', 'was leaving'], 'Để quên xảy ra trước lúc nhận ra.'],
       ['He was nervous because he ___ in public before.', 'had never spoken', ['has never spoken', 'never speaks', 'is never speaking'], 'Trải nghiệm tính đến một lúc trong quá khứ.'],
       ['After they ___ the budget, they hired two more engineers.', 'had approved', ['have approved', 'approve', 'were approving'], 'Duyệt ngân sách xong rồi mới tuyển người.']] },
 { name: 'Past perfect continuous', vi: 'Quá khứ hoàn thành tiếp diễn', g: 1, f: ['S + had been + V-ing', 'S + had not been + V-ing', 'Had + S + been + V-ing?'], use: 'Nhấn mạnh việc kéo dài liên tục trước một thời điểm trong quá khứ',
   sign: 'for two hours before, since, by the time', ex: 'They had been waiting for an hour when the bus came.', trap: 'Khác hiện tại hoàn thành tiếp diễn ở mốc: mốc là một thời điểm quá khứ, không phải bây giờ.',
   q: [['They ___ for two hours before the taxi finally came.', 'had been waiting', ['have been waiting', 'are waiting', 'wait'], 'Kéo dài hai tiếng trước một mốc quá khứ.'],
       ['He was exhausted because he ___ since dawn.', 'had been driving', ['has been driving', 'drives', 'is driving'], 'Mốc là lúc was exhausted trong quá khứ.'],
       ['The ground was wet because it ___.', 'had been raining', ['has been raining', 'rains', 'is raining'], 'Dấu vết trong quá khứ của việc kéo dài trước đó.'],
       ['How long ___ there before she was promoted?', 'had she been working', ['has she been working', 'is she working', 'does she work'], 'Độ dài tính đến mốc was promoted.']] },
 { name: 'Future simple', vi: 'Tương lai đơn', g: 2, f: ['S + will + V', 'S + will not + V', 'Will + S + V?'], use: 'Quyết định ngay lúc nói, dự đoán, lời hứa, lời đề nghị',
   sign: 'tomorrow, next week, I think, probably', ex: 'I will call you back in five minutes.', trap: 'Sau when, if, as soon as không dùng will: I will call you when I arrive.',
   q: [['The phone is ringing. I ___ it!', 'will get', ['get', 'got', 'have got'], 'Quyết định ngay tại lúc nói.'],
       ['I will email you as soon as I ___ the results.', 'receive', ['will receive', 'received', 'am going to receive'], 'Sau as soon as dùng hiện tại, không dùng will.'],
       ['I think prices ___ next year.', 'will rise', ['rise', 'rose', 'have risen'], 'I think + next year là dự đoán tương lai.'],
       ['Don’t worry, I ___ anyone your secret.', "won't tell", ["don't tell", "didn't tell", "haven't told"], 'Lời hứa dùng will/won’t.']] },
 { name: 'Future continuous', vi: 'Tương lai tiếp diễn', g: 2, f: ['S + will be + V-ing', 'S + will not be + V-ing', 'Will + S + be + V-ing?'], use: 'Việc sẽ đang diễn ra tại một thời điểm trong tương lai',
   sign: 'at 10 a.m. tomorrow, this time next week', ex: 'This time tomorrow, I will be flying to Hanoi.', trap: 'at + giờ cụ thể trong tương lai thường là dấu hiệu của thì này, còn by + mốc là tương lai hoàn thành.',
   q: [['This time next week, we ___ on the beach.', 'will be lying', ['lie', 'will have lain', 'are lain'], 'This time next week: đang diễn ra tại thời điểm tương lai.'],
       ["Don't call me at 10 tomorrow. I ___ an interview then.", 'will be having', ['have had', 'will have had', 'had'], 'Đang phỏng vấn đúng lúc 10 giờ ngày mai.'],
       ['When you arrive at the airport, Mr. Kim ___ for you at Gate 3.', 'will be waiting', ['waited', 'has waited', 'was waiting'], 'Lúc bạn tới nơi thì việc chờ đang diễn ra.'],
       ['At 8 p.m. tonight, the team ___ the software, so the system will be offline.', 'will be updating', ['updates', 'updated', 'has updated'], 'At 8 p.m. tonight, việc đang diễn ra.']] },
 { name: 'Future perfect', vi: 'Tương lai hoàn thành', g: 2, f: ['S + will have + V3', 'S + will not have + V3', 'Will + S + have + V3?'], use: 'Việc sẽ hoàn tất trước một mốc trong tương lai',
   sign: 'by Friday, by the end of the month, by the time', ex: 'We will have finished the project by Friday.', trap: 'By the time + hiện tại đơn thì mệnh đề kia dùng tương lai hoàn thành.',
   q: [['By the end of this month, we ___ over 500 orders.', 'will have shipped', ['ship', 'have shipped', 'shipped'], 'By + mốc tương lai.'],
       ['By the time you get home, I ___ dinner.', 'will have cooked', ['cooked', 'have cooked', 'had cooked'], 'By the time + hiện tại đơn: việc kia xong trước.'],
       ['She ___ the training by next Monday, so she can start then.', 'will have completed', ['completed', 'has completed', 'was completing'], 'by next Monday, đào tạo xong trước mốc đó.'],
       ['The contractors ___ the renovation by June; they need until August.', "won't have finished", ["didn't finish", "haven't finished", "hadn't finished"], 'Chưa xong tính đến mốc by June trong tương lai.']] },
 { name: 'Future perfect continuous', vi: 'Tương lai hoàn thành tiếp diễn', g: 2, f: ['S + will have been + V-ing', 'S + will not have been + V-ing', 'Will + S + have been + V-ing?'], use: 'Nhấn mạnh độ dài của việc tính đến một mốc trong tương lai',
   sign: 'by next year + for ten years', ex: 'By June, I will have been working here for ten years.', trap: 'Cần đủ hai yếu tố: mốc tương lai (by) và độ dài (for).',
   q: [['By next April, Mr. Hoang ___ here for twenty years.', 'will have been working', ['will be working', 'has been working', 'works'], 'by + mốc tương lai và for + độ dài.'],
       ['By 5 p.m., they ___ for eight hours straight.', 'will have been negotiating', ['are negotiating', 'have been negotiated', 'negotiated'], 'Độ dài tám tiếng tính đến 5 giờ chiều.'],
       ['When she graduates next year, she ___ Russian for five years.', 'will have been studying', ['studies', 'is studying', 'had been studying'], 'Độ dài năm năm tính đến mốc năm sau.'],
       ['By midnight, it ___ for a full day.', 'will have been snowing', ['is snowing', 'snows', 'was snowing'], 'Mốc nửa đêm và độ dài cả ngày.']] }
];
const EN_G = ['Hiện tại', 'Quá khứ', 'Tương lai'];
const EN_PAIRS = [
  ['Present simple và Present continuous', 'I work in Hanoi.', 'Nơi làm việc cố định', 'I am working in Hanoi this month.', 'Chỉ tạm thời tháng này'],
  ['Past simple và Present perfect', 'I lost my key yesterday.', 'Có mốc quá khứ, chuyện đã qua', 'I have lost my key.', 'Không nói lúc nào, giờ vẫn chưa có chìa'],
  ['Present perfect và Present perfect continuous', 'I have read three books.', 'Nhấn mạnh số lượng đã xong', 'I have been reading all day.', 'Nhấn mạnh quá trình kéo dài'],
  ['Past simple và Past perfect', 'When I came, she left.', 'Tôi đến rồi cô ấy mới đi', 'When I came, she had left.', 'Cô ấy đã đi trước khi tôi đến'],
  ['Future continuous và Future perfect', 'At 6, I will be eating.', 'Lúc 6 giờ đang ăn', 'By 6, I will have eaten.', 'Đến 6 giờ đã ăn xong']
];
// Dáng chữ viết tay khác chữ in ở chỗ nào
const RU_HAND = {
  'Б': 'Thân tròn như chữ o, nét trên vòng lên rồi ngả sang phải.', 'В': 'Vòng cao phía trên, bụng tròn ở dưới, gần giống chữ b.', 'Г': 'Khác hẳn chữ in: giống chữ s lật ngược.',
  'Д': 'Giống chữ g Latin.', 'З': 'Có đuôi vòng xuống dưới dòng kẻ.', 'И': 'Giống chữ u Latin.', 'Й': 'Giống chữ u Latin, thêm dấu cong trên đầu.', 'К': 'Thấp bằng các chữ thường khác, không cao như k Latin.',
  'Л': 'Bắt đầu bằng một móc nhỏ dưới chân.', 'М': 'Bắt đầu bằng một móc nhỏ dưới chân, nhờ vậy không lẫn với т.', 'П': 'Giống chữ n Latin.', 'Т': 'Giống chữ m Latin.', 'Р': 'Giống chữ p Latin.', 'У': 'Giống chữ y Latin.',
  'Ц': 'Như и, thêm một đuôi nhỏ dưới góc phải.', 'Ч': 'Gần giống chữ r viết tay.', 'Ш': 'Như и thêm một chân nữa.', 'Щ': 'Như ш, thêm một đuôi nhỏ dưới góc phải.', 'Я': 'Bắt đầu bằng một móc nhỏ dưới chân.'
};
