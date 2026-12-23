// 214 bộ thủ: số | chữ (giản thể) | biến thể | phồn thể | pinyin | Hán Việt | nghĩa | chữ ví dụ | nhóm phổ biến (1 cao nhất)
const ZH_DATA = `1|一|||yī|Nhất|số một|三 ba, 上 trên, 不 không|1
2|丨|||gǔn|Cổn|nét sổ|中 giữa, 个 cái, 串 xâu|3
3|丶|||zhǔ|Chủ|nét chấm|主 chủ, 丸 viên, 为 làm|3
4|丿|乀 ⺄||piě|Phiệt|nét phẩy|久 lâu, 乐 vui, 乘 đi (xe)|3
5|乙|乚 乛||yǐ|Ất|can thứ hai|九 chín, 乱 loạn|3
6|亅|||jué|Quyết|nét móc|了 rồi, 事 việc, 争 tranh|3
7|二|||èr|Nhị|số hai|于 ở, 五 năm, 些 vài|2
8|亠|||tóu|Đầu|nắp, phần đỉnh|京 kinh đô, 亮 sáng, 交 giao|2
9|人|亻||rén|Nhân|người|你 bạn, 他 anh ấy, 休 nghỉ|1
10|儿|||ér|Nhi|chân người, trẻ con|先 trước, 光 ánh sáng, 兄 anh trai|2
11|入|||rù|Nhập|vào|全 toàn bộ, 汆 chần|3
12|八|丷||bā|Bát|số tám, chia ra|六 sáu, 公 công, 分 chia|1
13|冂|||jiōng|Quynh|vùng biên xa|再 lại, 同 cùng, 网 lưới|3
14|冖|||mì|Mịch|khăn trùm|写 viết, 军 quân đội, 冠 mũ|2
15|冫|||bīng|Băng|nước đá|冷 lạnh, 冰 băng, 冻 đông cứng|2
16|几|||jī|Kỷ|ghế nhỏ|凳 ghế đẩu, 凯 khải hoàn, 凭 dựa vào|3
17|凵|||kǎn|Khảm|há miệng, cái hố|出 ra, 画 vẽ, 凶 hung dữ|3
18|刀|刂 ⺈||dāo|Đao|con dao|分 chia, 切 cắt, 别 đừng|1
19|力|||lì|Lực|sức mạnh|动 động, 男 nam, 努 gắng sức|1
20|勹|||bāo|Bao|bao bọc|包 bao, 勺 cái muỗng, 句 câu|2
21|匕|||bǐ|Chủy|cái thìa, dao găm|北 bắc, 化 biến hóa, 匙 chìa, thìa|3
22|匚|||fāng|Phương|hộp đựng|医 y, 匠 thợ, 匣 hộp nhỏ|3
23|匸|||xì|Hễ|che đậy|区 khu, 匹 con (ngựa)|3
24|十|||shí|Thập|số mười|千 nghìn, 午 trưa, 半 nửa|1
25|卜|⺊||bǔ|Bốc|xem bói|占 chiếm, bói, 卡 thẻ, 卦 quẻ|3
26|卩|㔾||jié|Tiết|đốt, con dấu|印 in, 却 lại, 危 nguy|2
27|厂|||hǎn|Hán|sườn núi, vách đá|厅 sảnh, 原 nguyên, 厚 dày|2
28|厶|||sī|Tư|riêng tư|去 đi, 参 tham gia, 县 huyện|3
29|又|||yòu|Hựu|lại, bàn tay phải|友 bạn, 双 đôi, 取 lấy|1
30|口|||kǒu|Khẩu|cái miệng|吃 ăn, 叫 gọi, 喝 uống|1
31|囗|||wéi|Vi|vây quanh|国 nước, 回 về, 园 vườn|1
32|土|||tǔ|Thổ|đất|地 đất, 在 ở, 坐 ngồi|1
33|士|||shì|Sĩ|kẻ sĩ|声 tiếng, 壮 khỏe mạnh, 壶 cái ấm|3
34|夂|||zhǐ|Truy|theo sau mà đến|处 nơi, 备 chuẩn bị, 冬 mùa đông|3
35|夊|||suī|Tuy|đi chậm rãi|夏 mùa hè, 夔 con quỳ|3
36|夕|||xī|Tịch|buổi tối|多 nhiều, 外 ngoài, 夜 đêm|2
37|大|||dà|Đại|to lớn|天 trời, 太 quá, 头 đầu|1
38|女|||nǚ|Nữ|phụ nữ|好 tốt, 妈 mẹ, 她 cô ấy|1
39|子|||zǐ|Tử|con, đứa con|学 học, 孩 đứa trẻ, 字 chữ|1
40|宀|||mián|Miên|mái nhà|家 nhà, 安 yên, 字 chữ|1
41|寸|||cùn|Thốn|tấc (đo dài)|对 đúng, 导 dẫn, 寺 chùa|2
42|小|⺌ ⺍||xiǎo|Tiểu|nhỏ bé|少 ít, 尖 nhọn, 尘 bụi|2
43|尢|尣||wāng|Uông|què chân|尤 đặc biệt, 就 thì, 尴 lúng túng|3
44|尸|||shī|Thi|xác chết, thân người|屋 nhà, 层 tầng, 局 cục|2
45|屮|||chè|Triệt|mầm cây|屯 đồn trú|3
46|山|||shān|Sơn|núi|岁 tuổi, 岛 đảo, 岸 bờ|1
47|巛|川 巜||chuān|Xuyên|dòng sông|川 sông, 州 châu, 巢 tổ|3
48|工|||gōng|Công|người thợ, công việc|左 trái, 巧 khéo, 差 kém|2
49|己|已 巳||jǐ|Kỷ|bản thân|已 đã, 巷 ngõ, 巴 mong, dính|3
50|巾|||jīn|Cân|khăn vải|帮 giúp, 常 thường, 帽 mũ|1
51|干|||gān|Can|khô, can dự|平 bằng phẳng, 年 năm, 幸 may mắn|3
52|幺|||yāo|Yêu|nhỏ nhắn, con út|幼 non trẻ, 幻 ảo, 幽 u tối|3
53|广|||guǎng|Nghiễm|mái hiên rộng|店 tiệm, 床 giường, 库 kho|1
54|廴|||yǐn|Dẫn|bước dài|建 xây, 延 kéo dài, 廷 triều đình|3
55|廾|||gǒng|Củng|chắp hai tay|开 mở, 弄 làm, 弃 bỏ|3
56|弋|||yì|Dặc|bắn tên có dây|式 kiểu, 贰 hai (viết kép)|3
57|弓|||gōng|Cung|cái cung|张 tờ, 弟 em trai, 强 mạnh|2
58|彐|彑||jì|Ký|đầu con heo|归 về, 录 ghi, 当 đương|3
59|彡|||shān|Sam|lông, tóc dài|形 hình, 彩 màu sắc, 影 bóng|2
60|彳|||chì|Xích|bước chân trái|行 đi, 很 rất, 得 được|1
61|心|忄 ⺗||xīn|Tâm|trái tim|想 nghĩ, 忙 bận, 快 nhanh|1
62|戈|||gē|Qua|cây mác|我 tôi, 成 thành, 战 chiến|2
63|户|||hù|Hộ|cửa một cánh|房 phòng, 所 nơi, 扇 quạt|2
64|手|扌 龵||shǒu|Thủ|bàn tay|打 đánh, 找 tìm, 拿 cầm|1
65|支|||zhī|Chi|cành, chống đỡ|翅 cánh, 鼓 trống|3
66|攴|攵||pū|Phộc|đánh khẽ|教 dạy, 放 đặt, 收 nhận|1
67|文|||wén|Văn|văn chương, chữ viết|斋 thư phòng, 斑 vằn, 斐 văn vẻ|3
68|斗|||dǒu|Đẩu|cái đấu đong|料 vật liệu, 斜 nghiêng, 斟 rót|3
69|斤|||jīn|Cân|cái rìu, cân (nửa ký)|新 mới, 断 đứt, 斧 búa rìu|2
70|方|||fāng|Phương|vuông, phương hướng|旅 du lịch, 旁 bên cạnh, 族 tộc|2
71|无|旡||wú|Vô|không có|既 đã, 抚 vỗ về|3
72|日|||rì|Nhật|mặt trời, ngày|明 sáng, 时 giờ, 早 sớm|1
73|曰|||yuē|Viết|nói rằng|曲 khúc nhạc, 更 càng, 曾 từng|3
74|月|||yuè|Nguyệt|mặt trăng, tháng|有 có, 朋 bạn, 期 kỳ|1
75|木|||mù|Mộc|cây gỗ|本 gốc, 林 rừng, 树 cây|1
76|欠|||qiàn|Khiếm|thiếu, há miệng ngáp|歌 bài hát, 欢 vui, 次 lần|2
77|止|||zhǐ|Chỉ|dừng lại|正 đúng, 步 bước, 此 này|2
78|歹|歺||dǎi|Đãi|xấu, xương tàn|死 chết, 残 tàn, 殊 đặc biệt|2
79|殳|||shū|Thù|binh khí dài|段 đoạn, 毁 hủy, 殿 điện (cung)|3
80|毋|母||wú|Vô|chớ, đừng|母 mẹ, 每 mỗi, 毒 độc|3
81|比|||bǐ|Tỷ|so sánh|毕 xong, 毙 chết|3
82|毛|||máo|Mao|lông|毯 thảm, 毫 mảy may, 笔 bút|2
83|氏|||shì|Thị|họ (dòng họ)|纸 giấy|3
84|气|||qì|Khí|hơi, không khí|氧 ô-xy, 氢 hy-đrô, 氛 bầu không khí|2
85|水|氵 氺||shuǐ|Thủy|nước|海 biển, 河 sông, 洗 rửa|1
86|火|灬||huǒ|Hỏa|lửa|热 nóng, 灯 đèn, 点 điểm|1
87|爪|爫||zhǎo|Trảo|móng vuốt|爬 bò, leo, 爱 yêu, 采 hái|2
88|父|||fù|Phụ|cha|爸 bố, 爷 ông, 爹 cha|2
89|爻|||yáo|Hào|hào trong quẻ|爽 sảng khoái|3
90|丬||爿|pán|Tường|mảnh gỗ, tấm ván|壮 khỏe mạnh, 状 trạng thái, 将 sắp|3
91|片|||piàn|Phiến|mảnh, tấm mỏng|版 bản in, 牌 thẻ bài, 牍 thư từ|2
92|牙|||yá|Nha|răng nanh|呀 a, nhé, 芽 mầm, 鸦 quạ|3
93|牛|牜 ⺧||niú|Ngưu|con bò|物 vật, 特 đặc biệt, 牧 chăn nuôi|2
94|犬|犭||quǎn|Khuyển|con chó|狗 chó, 猫 mèo, 状 trạng thái|1
95|玄|||xuán|Huyền|đen huyền, huyền bí|率 dẫn, tỷ lệ, 弦 dây đàn|3
96|玉|王 ⺩||yù|Ngọc|đá quý|玩 chơi, 球 quả bóng, 现 hiện|1
97|瓜|||guā|Qua|quả dưa|瓢 gáo bầu, 瓣 múi, cánh hoa|3
98|瓦|||wǎ|Ngõa|ngói|瓶 bình, 瓷 sứ, 瓮 vò|2
99|甘|||gān|Cam|vị ngọt|甜 ngọt, 某 nào đó|3
100|生|||shēng|Sinh|sinh ra, sống|星 ngôi sao, 姓 họ, 甥 cháu ngoại|2
101|用|甩||yòng|Dụng|sử dụng|甩 vung, 甬 đường hẻm|3
102|田|||tián|Điền|ruộng|男 nam, 画 vẽ, 界 giới hạn|2
103|疋|⺪||pǐ|Sơ|tấm vải, cái chân|蛋 trứng, 疏 thưa, 楚 rõ ràng|3
104|疒|||nè|Nạch|bệnh tật|病 bệnh, 疼 đau, 瘦 gầy|1
105|癶|||bō|Bát|gạt ra, hai chân dang|登 leo lên, 癸 can Quý|3
106|白|||bái|Bạch|màu trắng|百 trăm, 的 của, 皇 vua|2
107|皮|||pí|Bì|da|皱 nhăn, 皴 nứt nẻ, 皲 nẻ da|3
108|皿|||mǐn|Mãnh|bát đĩa|盘 đĩa, 盒 hộp, 盆 chậu|2
109|目|⺫||mù|Mục|con mắt|看 nhìn, 眼 mắt, 睡 ngủ|1
110|矛|||máo|Mâu|cái giáo|矜 kiêng dè, 柔 mềm mại|3
111|矢|||shǐ|Thỉ|mũi tên|知 biết, 短 ngắn, 矮 lùn|2
112|石|||shí|Thạch|đá|破 vỡ, 碗 bát, 研 nghiên cứu|1
113|示|礻||shì|Thị|thần linh, chỉ bảo|礼 lễ, 祝 chúc, 票 vé|1
114|禸|||róu|Nhựu|vết chân thú|禹 vua Vũ, 离 rời, 禽 gia cầm|3
115|禾|||hé|Hòa|cây lúa|和 và, 秋 mùa thu, 种 trồng|1
116|穴|||xué|Huyệt|hang lỗ|空 trống, 穿 mặc, 窗 cửa sổ|1
117|立|||lì|Lập|đứng|站 đứng, 童 trẻ em, 竞 cạnh tranh|2
118|竹|⺮||zhú|Trúc|cây tre|笔 bút, 笑 cười, 等 đợi|1
119|米|||mǐ|Mễ|gạo|粉 bột, 糖 đường, 精 tinh|2
120|糸|纟 糹||mì|Mịch|sợi tơ|红 đỏ, 给 cho, 紧 chặt|1
121|缶|||fǒu|Phẫu|đồ sành|缺 thiếu, 罐 lon, hũ, 缸 vại|3
122|网|罒 ⺳||wǎng|Võng|cái lưới|罗 lưới bắt chim, 罚 phạt, 罪 tội|2
123|羊|⺶ ⺷||yáng|Dương|con dê, cừu|美 đẹp, 群 bầy, 羡 ngưỡng mộ|2
124|羽|||yǔ|Vũ|lông vũ|翅 cánh, 翻 lật, 翔 bay lượn|2
125|老|耂||lǎo|Lão|già|考 thi, 者 người (mà)|2
126|而|||ér|Nhi|mà, và|耐 chịu đựng, 耍 đùa nghịch|3
127|耒|||lěi|Lỗi|cái cày|耕 cày, 耗 hao tốn, 耙 bừa|3
128|耳|||ěr|Nhĩ|cái tai|闻 ngửi, nghe, 聊 tán gẫu|2
129|聿|⺻||yù|Duật|cây bút lông|肆 bừa bãi, 肇 gây ra|3
130|肉|⺼ 月||ròu|Nhục|thịt|脸 mặt, 脚 chân, 胖 béo|1
131|臣|||chén|Thần|bề tôi|卧 nằm|3
132|自|||zì|Tự|tự mình|臭 hôi, 鼻 mũi, 息 hơi thở|3
133|至|||zhì|Chí|đến nơi|到 đến, 致 dẫn đến, 室 phòng|3
134|臼|||jiù|Cữu|cối giã|舅 cậu, 舀 múc|3
135|舌|||shé|Thiệt|cái lưỡi|舔 liếm, 甜 ngọt, 话 lời nói|2
136|舛|||chuǎn|Suyễn|trái ngược, sai lầm|舞 múa, 舜 vua Thuấn|3
137|舟|||zhōu|Chu|cái thuyền|船 thuyền, 般 loại, 航 hàng hải|2
138|艮|||gèn|Cấn|quẻ Cấn, bền cứng|良 tốt, 很 rất, 根 rễ|3
139|色|||sè|Sắc|màu sắc|艳 rực rỡ, 绝 tuyệt|3
140|艸|艹||cǎo|Thảo|cỏ|花 hoa, 茶 trà, 菜 rau|1
141|虍|||hū|Hô|vằn hổ|虎 hổ, 虚 hư, 虑 lo nghĩ|3
142|虫|||chóng|Trùng|sâu bọ|虾 tôm, 蛇 rắn, 蜂 ong|1
143|血|||xuè|Huyết|máu|衅 gây hấn, 恤 thương xót|3
144|行|||xíng|Hành|đi, thi hành|街 phố, 衔 ngậm, 衡 cân bằng|3
145|衣|衤||yī|Y|quần áo|裤 quần, 裙 váy, 袋 túi|1
146|西|覀||xī|Tây|phía tây, che trùm|要 muốn, 票 vé, 覆 che phủ|2
147|见||見|jiàn|Kiến|trông thấy|视 nhìn, 觉 cảm thấy, 观 quan sát|2
148|角|||jiǎo|Giác|sừng, góc|解 giải, 触 chạm, 觞 chén rượu|2
149|讠|言|言|yán|Ngôn|lời nói|说 nói, 请 mời, 语 ngôn ngữ|1
150|谷|||gǔ|Cốc|thung lũng|欲 ham muốn, 豁 khoát, thủng, 俗 tục|3
151|豆|||dòu|Đậu|hạt đậu|豌 đậu Hà Lan, 登 leo lên, 豉 đậu chao|3
152|豕|||shǐ|Thỉ|con heo|象 voi, 豪 hào kiệt, 家 nhà|3
153|豸|||zhì|Trãi|thú không chân, loài sâu|豹 báo, 貌 dáng vẻ, 豺 chó sói|3
154|贝||貝|bèi|Bối|vỏ sò, của cải|贵 đắt, 贺 chúc mừng|1
155|赤|||chì|Xích|màu đỏ|赫 hiển hách, 赦 tha tội|3
156|走|||zǒu|Tẩu|đi, chạy|起 dậy, 超 siêu, 越 vượt|2
157|足|⻊||zú|Túc|bàn chân|跑 chạy, 跳 nhảy, 路 đường|1
158|身|||shēn|Thân|thân thể|躺 nằm, 躲 trốn, 躯 thân mình|2
159|车||車|chē|Xa|xe|轻 nhẹ, 辆 chiếc (xe), 输 thua|1
160|辛|||xīn|Tân|cay, vất vả|辣 cay, 辞 từ biệt, 辜 tội|2
161|辰|||chén|Thần|chi Thìn, buổi sớm|辱 nhục, 晨 sáng sớm, 唇 môi|3
162|辵|辶||chuò|Sước|đi rồi dừng|这 này, 进 vào, 远 xa|1
163|邑|阝||yì|Ấp|vùng đất, thành ấp|都 đều, đô, 那 kia, 邮 bưu|1
164|酉|||yǒu|Dậu|bình rượu, chi Dậu|酒 rượu, 醉 say, 酸 chua|2
165|釆|||biàn|Biện|phân biệt|释 giải thích, 釉 men sứ|3
166|里|||lǐ|Lý|dặm, làng xóm|重 nặng, 野 hoang dã, 量 lượng|3
167|钅|金|金|jīn|Kim|vàng, kim loại|钱 tiền, 银 bạc, 铁 sắt|1
168|长||長|cháng|Trường|dài|张 tờ, 账 sổ sách, 胀 phình|3
169|门||門|mén|Môn|cửa hai cánh|问 hỏi, 间 gian, 闹 ồn ào|1
170|阜|阝||fù|Phụ|gò đất|院 viện, 阳 dương, 附 kèm|1
171|隶|||lì|Đãi|kịp đến, nô lệ|逮 bắt giữ, 棣 cây đường đệ|3
172|隹|||zhuī|Chuy|chim đuôi ngắn|难 khó, 集 tập hợp, 雀 chim sẻ|2
173|雨|⻗||yǔ|Vũ|mưa|雪 tuyết, 零 số không, 雷 sấm|1
174|青|靑||qīng|Thanh|màu xanh|静 yên tĩnh, 情 tình, 请 mời|2
175|非|||fēi|Phi|không phải, trái|靠 dựa, 靡 xa hoa, 悲 buồn|3
176|面|||miàn|Diện|khuôn mặt, bề mặt|靥 lúm đồng tiền, 缅 xa xăm|3
177|革|||gé|Cách|da thuộc|鞋 giày, 鞭 roi, 靴 ủng|2
178|韦||韋|wéi|Vi|da đã thuộc mềm|韧 dẻo dai, 围 vây, 伟 vĩ đại|3
179|韭|||jiǔ|Cửu|rau hẹ|齑 dưa băm|3
180|音|||yīn|Âm|âm thanh|韵 vần, 章 chương, 意 ý|2
181|页||頁|yè|Hiệt|đầu, trang giấy|题 đề, 颜 màu, 顶 đỉnh|1
182|风||風|fēng|Phong|gió|飘 bay phấp phới, 飙 vọt lên, 疯 điên|2
183|飞||飛|fēi|Phi|bay||3
184|饣|食 飠|食|shí|Thực|ăn|饭 cơm, 饿 đói, 馆 quán|1
185|首|||shǒu|Thủ|cái đầu, đứng đầu|道 đường, 馗 ngã chín|3
186|香|||xiāng|Hương|mùi thơm|馨 thơm ngát, 馥 ngào ngạt|3
187|马||馬|mǎ|Mã|con ngựa|骑 cưỡi, 妈 mẹ, 驾 lái|1
188|骨|||gǔ|Cốt|xương|骼 bộ xương, 髓 tủy, 骰 xúc xắc|2
189|高|||gāo|Cao|cao|搞 làm, 稿 bản thảo, 敲 gõ|3
190|髟|||biāo|Bưu|tóc dài|鬓 tóc mai, 鬃 bờm, 髦 tóc trái đào|3
191|鬥|斗||dòu|Đấu|đánh nhau||3
192|鬯|||chàng|Sưởng|rượu cúng|鬱 uất (chữ phồn thể)|3
193|鬲|||lì|Cách|cái vạc nấu ăn|融 tan chảy, 隔 ngăn cách, 鬻 bán|3
194|鬼|||guǐ|Quỷ|ma quỷ|魂 hồn, 魔 ma, 魅 mị|2
195|鱼||魚|yú|Ngư|con cá|鲜 tươi, 鲸 cá voi, 鲨 cá mập|1
196|鸟||鳥|niǎo|Điểu|con chim|鸡 gà, 鸭 vịt, 鹅 ngỗng|1
197|卤||鹵|lǔ|Lỗ|đất mặn, muối mỏ|鹾 mặn|3
198|鹿|||lù|Lộc|con hươu|麒 kỳ (lân), 麓 chân núi, 麝 xạ hương|3
199|麦||麥|mài|Mạch|lúa mì|麸 cám mì|3
200|麻|||má|Ma|cây gai, tê|嘛 mà, 魔 ma, 麾 cờ lệnh|3
201|黄||黃|huáng|Hoàng|màu vàng|横 ngang, 簧 lò xo|3
202|黍|||shǔ|Thử|lúa nếp, kê|黏 dính, 黎 lê (dân)|3
203|黑|||hēi|Hắc|màu đen|墨 mực, 默 im lặng, 黔 Kiềm (Quý Châu)|2
204|黹|||zhǐ|Chỉ|may vá, thêu|黻 hoa văn thêu, 黼 hoa văn lễ phục|3
205|黾||黽|mǐn|Mãnh|con ếch, cố gắng|绳 dây thừng, 蝇 ruồi, 鼋 con giải|3
206|鼎|||dǐng|Đỉnh|cái đỉnh ba chân|鼐 đỉnh lớn|3
207|鼓|||gǔ|Cổ|cái trống|瞽 mù, 鼙 trống trận|3
208|鼠|||shǔ|Thử|con chuột|鼬 chồn, 鼹 chuột chũi|3
209|鼻|||bí|Tỵ|cái mũi|鼾 ngáy|3
210|齐||齊|qí|Tề|ngang bằng, cùng lúc|济 giúp, 挤 chen, 剂 liều thuốc|3
211|齿||齒|chǐ|Xỉ|răng|龄 tuổi, 龈 lợi, 啮 gặm|2
212|龙||龍|lóng|Long|con rồng|龚 họ Cung, 聋 điếc, 笼 lồng|3
213|龟||龜|guī|Quy|con rùa|阄 cái thăm|3
214|龠|||yuè|Dược|ống sáo|籥 ống sáo cổ|3`;
