// Từ vựng. Cụm trong { } là từ đang học.
// HSK 1: từ | pinyin | Hán Việt | nghĩa | câu | dịch | pinyin cả câu | số bộ thủ của từng chữ
const HZ_TOPICS = ["Người và xưng hô", "Số và lượng từ", "Thời gian", "Nơi chốn", "Đồ vật và ăn uống", "Động từ", "Tính từ và phó từ", "Câu hỏi, từ nối, lời chào"];
const HZ_DATA = [`我|wǒ|ngã|tôi|{我}是学生。|Tôi là học sinh.|Wǒ shì xuésheng.|62
你|nǐ|nhĩ|bạn|{你}好吗？|Bạn khỏe không?|Nǐ hǎo ma?|9
他|tā|tha|anh ấy|{他}是我爸爸。|Ông ấy là bố tôi.|Tā shì wǒ bàba.|9
她|tā|tha|cô ấy|{她}很漂亮。|Cô ấy rất đẹp.|Tā hěn piàoliang.|38
我们|wǒmen|ngã môn|chúng tôi, chúng ta|{我们}去学校。|Chúng tôi đi đến trường.|Wǒmen qù xuéxiào.|62,9
人|rén|nhân|người|他是中国{人}。|Anh ấy là người Trung Quốc.|Tā shì Zhōngguó rén.|9
爸爸|bàba|ba ba|bố|我{爸爸}在医院工作。|Bố tôi làm việc ở bệnh viện.|Wǒ bàba zài yīyuàn gōngzuò.|88,88
妈妈|māma|ma ma|mẹ|{妈妈}做饭。|Mẹ nấu cơm.|Māma zuò fàn.|38,38
儿子|érzi|nhi tử|con trai|他{儿子}三岁。|Con trai anh ấy ba tuổi.|Tā érzi sān suì.|10,39
女儿|nǚ'ér|nữ nhi|con gái|她有一个{女儿}。|Cô ấy có một con gái.|Tā yǒu yí gè nǚ'ér.|38,10
朋友|péngyou|bằng hữu|bạn bè|他是我的{朋友}。|Anh ấy là bạn của tôi.|Tā shì wǒ de péngyou.|74,29
老师|lǎoshī|lão sư|giáo viên|{老师}在学校。|Giáo viên ở trường.|Lǎoshī zài xuéxiào.|125,50
学生|xuésheng|học sinh|học sinh, sinh viên|我不是{学生}。|Tôi không phải là học sinh.|Wǒ bú shì xuésheng.|39,100
同学|tóngxué|đồng học|bạn cùng lớp|她是我{同学}。|Cô ấy là bạn cùng lớp của tôi.|Tā shì wǒ tóngxué.|30,39
医生|yīshēng|y sinh|bác sĩ|我妈妈是{医生}。|Mẹ tôi là bác sĩ.|Wǒ māma shì yīshēng.|23,100
先生|xiānsheng|tiên sinh|ông, ngài|王{先生}，你好！|Chào ông Vương!|Wáng xiānsheng, nǐ hǎo!|10,100
小姐|xiǎojiě|tiểu thư|cô (gọi lịch sự)|李{小姐}在吗？|Cô Lý có ở đây không?|Lǐ xiǎojiě zài ma?|42,38
名字|míngzi|danh tự|tên|你叫什么{名字}？|Bạn tên là gì?|Nǐ jiào shénme míngzi?|30,39`,
`一|yī|nhất|một|我有{一}本书。|Tôi có một quyển sách.|Wǒ yǒu yì běn shū.|1
二|èr|nhị|hai|今天是{二}月九号。|Hôm nay là mùng 9 tháng 2.|Jīntiān shì èr yuè jiǔ hào.|7
三|sān|tam|ba|他有{三}个苹果。|Anh ấy có ba quả táo.|Tā yǒu sān gè píngguǒ.|1
四|sì|tứ|bốn|现在{四}点。|Bây giờ là bốn giờ.|Xiànzài sì diǎn.|31
五|wǔ|ngũ|năm (số 5)|我家有{五}个人。|Nhà tôi có năm người.|Wǒ jiā yǒu wǔ gè rén.|7
六|liù|lục|sáu|今天星期{六}。|Hôm nay thứ Bảy.|Jīntiān xīngqī liù.|12
七|qī|thất|bảy|我{七}点吃饭。|Tôi ăn cơm lúc bảy giờ.|Wǒ qī diǎn chī fàn.|1
八|bā|bát|tám|她女儿{八}岁。|Con gái cô ấy tám tuổi.|Tā nǚ'ér bā suì.|12
九|jiǔ|cửu|chín|我{九}点去学校。|Chín giờ tôi đi đến trường.|Wǒ jiǔ diǎn qù xuéxiào.|5
十|shí|thập|mười|这本书{十}块钱。|Quyển sách này mười tệ.|Zhè běn shū shí kuài qián.|24
个|gè|cá|cái (lượng từ chung)|我有一{个}儿子。|Tôi có một con trai.|Wǒ yǒu yí gè érzi.|2
本|běn|bản|quyển (sách)|我买了三{本}书。|Tôi đã mua ba quyển sách.|Wǒ mǎi le sān běn shū.|75
块|kuài|khối|đồng, tệ|这个杯子五{块}钱。|Cái cốc này năm tệ.|Zhège bēizi wǔ kuài qián.|32
些|xiē|ta|một vài, những|我买了一{些}水果。|Tôi đã mua một ít trái cây.|Wǒ mǎi le yìxiē shuǐguǒ.|7
岁|suì|tuế|tuổi|你几{岁}？|Cháu mấy tuổi?|Nǐ jǐ suì?|46
多|duō|đa|nhiều|学校里人很{多}。|Trong trường có rất nhiều người.|Xuéxiào lǐ rén hěn duō.|36
少|shǎo|thiểu|ít|这儿的人很{少}。|Người ở đây rất ít.|Zhèr de rén hěn shǎo.|42
一点儿|yìdiǎnr|nhất điểm nhi|một chút|我会说{一点儿}汉语。|Tôi biết nói một chút tiếng Trung.|Wǒ huì shuō yìdiǎnr Hànyǔ.|1,86,10`,
`今天|jīntiān|kim thiên|hôm nay|{今天}很冷。|Hôm nay rất lạnh.|Jīntiān hěn lěng.|9,37
明天|míngtiān|minh thiên|ngày mai|{明天}见！|Mai gặp nhé!|Míngtiān jiàn!|72,37
昨天|zuótiān|tạc thiên|hôm qua|{昨天}下雨了。|Hôm qua trời mưa.|Zuótiān xiàyǔ le.|72,37
现在|xiànzài|hiện tại|bây giờ|{现在}几点？|Bây giờ mấy giờ?|Xiànzài jǐ diǎn?|96,32
上午|shàngwǔ|thượng ngọ|buổi sáng|我{上午}工作。|Buổi sáng tôi làm việc.|Wǒ shàngwǔ gōngzuò.|1,24
中午|zhōngwǔ|trung ngọ|buổi trưa|{中午}你吃什么？|Buổi trưa bạn ăn gì?|Zhōngwǔ nǐ chī shénme?|2,24
下午|xiàwǔ|hạ ngọ|buổi chiều|{下午}我去商店。|Buổi chiều tôi đi cửa hàng.|Xiàwǔ wǒ qù shāngdiàn.|1,24
年|nián|niên|năm (thời gian)|我在北京住了三{年}。|Tôi đã sống ở Bắc Kinh ba năm.|Wǒ zài Běijīng zhù le sān nián.|51
月|yuè|nguyệt|tháng|现在是八{月}。|Bây giờ là tháng Tám.|Xiànzài shì bā yuè.|74
星期|xīngqī|tinh kỳ|tuần, thứ|今天{星期}几？|Hôm nay thứ mấy?|Jīntiān xīngqī jǐ?|72,74
号|hào|hiệu|ngày (trong tháng), số|今天几{号}？|Hôm nay ngày mấy?|Jīntiān jǐ hào?|30
点|diǎn|điểm|giờ|我八{点}睡觉。|Tôi đi ngủ lúc tám giờ.|Wǒ bā diǎn shuìjiào.|86
分钟|fēnzhōng|phân chung|phút|请等五{分钟}。|Xin đợi năm phút.|Qǐng děng wǔ fēnzhōng.|18,167
时候|shíhou|thời hậu|lúc, khi|你什么{时候}来？|Khi nào bạn đến?|Nǐ shénme shíhou lái?|72,9`,
`家|jiā|gia|nhà|我想回{家}。|Tôi muốn về nhà.|Wǒ xiǎng huí jiā.|40
学校|xuéxiào|học hiệu|trường học|我们的{学校}很大。|Trường của chúng tôi rất lớn.|Wǒmen de xuéxiào hěn dà.|39,75
医院|yīyuàn|y viện|bệnh viện|{医院}在哪儿？|Bệnh viện ở đâu?|Yīyuàn zài nǎr?|23,163
商店|shāngdiàn|thương điếm|cửa hàng|这个{商店}很小。|Cửa hàng này rất nhỏ.|Zhège shāngdiàn hěn xiǎo.|30,53
饭店|fàndiàn|phạn điếm|nhà hàng, khách sạn|我们去{饭店}吃饭。|Chúng tôi đi nhà hàng ăn cơm.|Wǒmen qù fàndiàn chī fàn.|184,53
中国|Zhōngguó|Trung Quốc|Trung Quốc|我想去{中国}。|Tôi muốn đi Trung Quốc.|Wǒ xiǎng qù Zhōngguó.|2,31
北京|Běijīng|Bắc Kinh|Bắc Kinh|他住在{北京}。|Anh ấy sống ở Bắc Kinh.|Tā zhù zài Běijīng.|21,8
上|shàng|thượng|trên|书在桌子{上}。|Sách ở trên bàn.|Shū zài zhuōzi shàng.|1
下|xià|hạ|dưới|猫在椅子{下}。|Con mèo ở dưới ghế.|Māo zài yǐzi xià.|1
前面|qiánmiàn|tiền diện|phía trước|商店在学校{前面}。|Cửa hàng ở phía trước trường học.|Shāngdiàn zài xuéxiào qiánmiàn.|18,176
后面|hòumiàn|hậu diện|phía sau|医院在商店{后面}。|Bệnh viện ở phía sau cửa hàng.|Yīyuàn zài shāngdiàn hòumiàn.|30,176
里|lǐ|lý|bên trong|杯子{里}有水。|Trong cốc có nước.|Bēizi lǐ yǒu shuǐ.|166`,
`水|shuǐ|thủy|nước|我想喝{水}。|Tôi muốn uống nước.|Wǒ xiǎng hē shuǐ.|85
茶|chá|trà|trà|请喝{茶}。|Mời uống trà.|Qǐng hē chá.|140
米饭|mǐfàn|mễ phạn|cơm|我喜欢吃{米饭}。|Tôi thích ăn cơm.|Wǒ xǐhuan chī mǐfàn.|119,184
菜|cài|thái|món ăn, rau|妈妈做的{菜}很好吃。|Món mẹ nấu rất ngon.|Māma zuò de cài hěn hǎochī.|140
水果|shuǐguǒ|thủy quả|trái cây|我每天吃{水果}。|Ngày nào tôi cũng ăn trái cây.|Wǒ měi tiān chī shuǐguǒ.|85,75
苹果|píngguǒ|bình quả|quả táo|这个{苹果}很大。|Quả táo này rất to.|Zhège píngguǒ hěn dà.|140,75
杯子|bēizi|bôi tử|cái cốc|这是我的{杯子}。|Đây là cốc của tôi.|Zhè shì wǒ de bēizi.|75,39
桌子|zhuōzi|trác tử|cái bàn|电脑在{桌子}上。|Máy tính ở trên bàn.|Diànnǎo zài zhuōzi shàng.|75,39
椅子|yǐzi|ỷ tử|cái ghế|这儿有四个{椅子}。|Ở đây có bốn cái ghế.|Zhèr yǒu sì gè yǐzi.|75,39
书|shū|thư|sách|这是谁的{书}？|Đây là sách của ai?|Zhè shì shéi de shū?|2
字|zì|tự|chữ|这个{字}怎么写？|Chữ này viết thế nào?|Zhège zì zěnme xiě?|39
电脑|diànnǎo|điện não|máy tính|我想买{电脑}。|Tôi muốn mua máy tính.|Wǒ xiǎng mǎi diànnǎo.|73,130
电视|diànshì|điện thị|tivi|爸爸在看{电视}。|Bố đang xem tivi.|Bàba zài kàn diànshì.|73,147
电影|diànyǐng|điện ảnh|phim|我们去看{电影}吧。|Chúng ta đi xem phim đi.|Wǒmen qù kàn diànyǐng ba.|73,59
衣服|yīfu|y phục|quần áo|这件{衣服}很漂亮。|Bộ quần áo này rất đẹp.|Zhè jiàn yīfu hěn piàoliang.|145,74
钱|qián|tiền|tiền|我没有{钱}。|Tôi không có tiền.|Wǒ méiyǒu qián.|167
东西|dōngxi|đông tây|đồ vật|你买什么{东西}？|Bạn mua đồ gì?|Nǐ mǎi shénme dōngxi?|1,146
飞机|fēijī|phi cơ|máy bay|我坐{飞机}去北京。|Tôi đi máy bay đến Bắc Kinh.|Wǒ zuò fēijī qù Běijīng.|183,75
出租车|chūzūchē|xuất tô xa|xe taxi|我们坐{出租车}吧。|Chúng ta đi taxi đi.|Wǒmen zuò chūzūchē ba.|17,115,159
猫|māo|miêu|con mèo|我家有一只{猫}。|Nhà tôi có một con mèo.|Wǒ jiā yǒu yì zhī māo.|94
狗|gǒu|cẩu|con chó|那是他的{狗}。|Kia là con chó của anh ấy.|Nà shì tā de gǒu.|94
天气|tiānqì|thiên khí|thời tiết|今天{天气}很好。|Hôm nay thời tiết rất đẹp.|Jīntiān tiānqì hěn hǎo.|37,84
汉语|Hànyǔ|Hán ngữ|tiếng Trung|我在学习{汉语}。|Tôi đang học tiếng Trung.|Wǒ zài xuéxí Hànyǔ.|85,149`,
`是|shì|thị|là|我{是}越南人。|Tôi là người Việt Nam.|Wǒ shì Yuènán rén.|72
有|yǒu|hữu|có|你{有}时间吗？|Bạn có thời gian không?|Nǐ yǒu shíjiān ma?|74
没有|méiyǒu|một hữu|không có|我{没有}猫。|Tôi không có mèo.|Wǒ méiyǒu māo.|85,74
在|zài|tại|ở, đang|妈妈{在}家。|Mẹ ở nhà.|Māma zài jiā.|32
爱|ài|ái|yêu|我{爱}我的家。|Tôi yêu gia đình tôi.|Wǒ ài wǒ de jiā.|87
喜欢|xǐhuan|hỷ hoan|thích|我{喜欢}你。|Tôi thích bạn.|Wǒ xǐhuan nǐ.|30,76
想|xiǎng|tưởng|muốn, nhớ|我{想}睡觉。|Tôi muốn đi ngủ.|Wǒ xiǎng shuìjiào.|61
会|huì|hội|biết (kỹ năng), sẽ|你{会}写汉字吗？|Bạn biết viết chữ Hán không?|Nǐ huì xiě Hànzì ma?|9
能|néng|năng|có thể|你{能}来吗？|Bạn có thể đến không?|Nǐ néng lái ma?|130
去|qù|khứ|đi|你{去}哪儿？|Bạn đi đâu?|Nǐ qù nǎr?|28
来|lái|lai|đến|他明天{来}。|Ngày mai anh ấy đến.|Tā míngtiān lái.|75
回|huí|hồi|về, quay về|我下午{回}家。|Buổi chiều tôi về nhà.|Wǒ xiàwǔ huí jiā.|31
吃|chī|ngật|ăn|你想{吃}什么？|Bạn muốn ăn gì?|Nǐ xiǎng chī shénme?|30
喝|hē|hát|uống|他不{喝}茶。|Anh ấy không uống trà.|Tā bù hē chá.|30
看|kàn|khán|nhìn, xem|我在{看}书。|Tôi đang đọc sách.|Wǒ zài kàn shū.|109
看见|kànjiàn|khán kiến|nhìn thấy|你{看见}我的狗了吗？|Bạn có nhìn thấy con chó của tôi không?|Nǐ kànjiàn wǒ de gǒu le ma?|109,147
听|tīng|thính|nghe|请{听}老师说。|Hãy nghe giáo viên nói.|Qǐng tīng lǎoshī shuō.|30
说|shuō|thuyết|nói|他{说}什么？|Anh ấy nói gì?|Tā shuō shénme?|149
读|dú|độc|đọc|请{读}这个字。|Hãy đọc chữ này.|Qǐng dú zhège zì.|149
写|xiě|tả|viết|我在{写}字。|Tôi đang viết chữ.|Wǒ zài xiě zì.|14
学习|xuéxí|học tập|học tập|我们一起{学习}吧。|Chúng ta cùng học đi.|Wǒmen yìqǐ xuéxí ba.|39,15
工作|gōngzuò|công tác|làm việc, công việc|你在哪儿{工作}？|Bạn làm việc ở đâu?|Nǐ zài nǎr gōngzuò?|48,9
做|zuò|tố|làm|你在{做}什么？|Bạn đang làm gì?|Nǐ zài zuò shénme?|9
买|mǎi|mãi|mua|我想{买}衣服。|Tôi muốn mua quần áo.|Wǒ xiǎng mǎi yīfu.|37
开|kāi|khai|mở, lái (xe)|他会{开}车。|Anh ấy biết lái xe.|Tā huì kāichē.|55
坐|zuò|tọa|ngồi, đi (xe)|请{坐}！|Mời ngồi!|Qǐng zuò!|32
住|zhù|trú|ở, cư trú|你{住}在哪儿？|Bạn sống ở đâu?|Nǐ zhù zài nǎr?|9
叫|jiào|khiếu|gọi, tên là|我{叫}小明。|Tôi tên là Tiểu Minh.|Wǒ jiào Xiǎomíng.|30
认识|rènshi|nhận thức|quen biết|我{认识}他。|Tôi quen anh ấy.|Wǒ rènshi tā.|149,149
睡觉|shuìjiào|thụy giác|ngủ|孩子在{睡觉}。|Đứa trẻ đang ngủ.|Háizi zài shuìjiào.|109,147
打电话|dǎ diànhuà|đả điện thoại|gọi điện thoại|他在{打电话}。|Anh ấy đang gọi điện thoại.|Tā zài dǎ diànhuà.|64,73,149
下雨|xiàyǔ|hạ vũ|trời mưa|今天{下雨}。|Hôm nay trời mưa.|Jīntiān xiàyǔ.|1,173`,
`好|hǎo|hảo|tốt, khỏe|我很{好}。|Tôi rất khỏe.|Wǒ hěn hǎo.|38
大|dà|đại|to, lớn|他的家很{大}。|Nhà anh ấy rất to.|Tā de jiā hěn dà.|37
小|xiǎo|tiểu|nhỏ|这个杯子太{小}了。|Cái cốc này nhỏ quá.|Zhège bēizi tài xiǎo le.|42
冷|lěng|lãnh|lạnh|北京很{冷}。|Bắc Kinh rất lạnh.|Běijīng hěn lěng.|15
热|rè|nhiệt|nóng|今天太{热}了！|Hôm nay nóng quá!|Jīntiān tài rè le!|86
高兴|gāoxìng|cao hứng|vui mừng|认识你很{高兴}。|Rất vui được quen bạn.|Rènshi nǐ hěn gāoxìng.|189,12
漂亮|piàoliang|phiêu lượng|xinh đẹp|你的衣服很{漂亮}。|Quần áo của bạn rất đẹp.|Nǐ de yīfu hěn piàoliang.|85,8
很|hěn|ngận|rất|他{很}高兴。|Anh ấy rất vui.|Tā hěn gāoxìng.|60
太|tài|thái|quá, lắm|{太}好了！|Tốt quá!|Tài hǎo le!|37
都|dōu|đô|đều|我们{都}是学生。|Chúng tôi đều là học sinh.|Wǒmen dōu shì xuésheng.|163
不|bù|bất|không|我{不}喝茶。|Tôi không uống trà.|Wǒ bù hē chá.|1`,
`什么|shénme|thập ma|cái gì|这是{什么}？|Đây là cái gì?|Zhè shì shénme?|9,4
谁|shéi|thùy|ai|他是{谁}？|Anh ấy là ai?|Tā shì shéi?|149
哪|nǎ|na|nào|你是{哪}国人？|Bạn là người nước nào?|Nǐ shì nǎ guó rén?|30
哪儿|nǎr|na nhi|ở đâu|你在{哪儿}？|Bạn ở đâu?|Nǐ zài nǎr?|30,10
几|jǐ|kỷ|mấy|你家有{几}个人？|Nhà bạn có mấy người?|Nǐ jiā yǒu jǐ gè rén?|16
多少|duōshao|đa thiểu|bao nhiêu|这个{多少}钱？|Cái này bao nhiêu tiền?|Zhège duōshao qián?|36,42
怎么|zěnme|chẩm ma|thế nào, làm sao|你{怎么}去学校？|Bạn đi đến trường bằng cách nào?|Nǐ zěnme qù xuéxiào?|61,4
怎么样|zěnmeyàng|chẩm ma dạng|thế nào, ra sao|今天天气{怎么样}？|Hôm nay thời tiết thế nào?|Jīntiān tiānqì zěnmeyàng?|61,4,75
吗|ma|ma|phải không (trợ từ hỏi)|你是老师{吗}？|Bạn là giáo viên phải không?|Nǐ shì lǎoshī ma?|30
呢|ne|ni|còn … thì sao|我很好，你{呢}？|Tôi khỏe, còn bạn?|Wǒ hěn hǎo, nǐ ne?|30
这|zhè|giá|này, đây|{这}是我的书。|Đây là sách của tôi.|Zhè shì wǒ de shū.|162
那|nà|na|kia, đó|{那}是医院。|Kia là bệnh viện.|Nà shì yīyuàn.|163
的|de|đích|của|他是我{的}老师。|Anh ấy là thầy giáo của tôi.|Tā shì wǒ de lǎoshī.|106
了|le|liễu|rồi, đã|他去学校{了}。|Anh ấy đi học rồi.|Tā qù xuéxiào le.|6
和|hé|hòa|và|我{和}他是朋友。|Tôi và anh ấy là bạn.|Wǒ hé tā shì péngyou.|30
请|qǐng|thỉnh|mời, xin|{请}进！|Mời vào!|Qǐng jìn!|149
谢谢|xièxie|tạ tạ|cảm ơn|{谢谢}你！|Cảm ơn bạn!|Xièxie nǐ!|149,149
不客气|bú kèqi|bất khách khí|đừng khách sáo|A：谢谢！B：{不客气}！|A: Cảm ơn! B: Đừng khách sáo!|A: Xièxie! B: Bú kèqi!|1,40,84
对不起|duìbuqǐ|đối bất khởi|xin lỗi|{对不起}，我来晚了。|Xin lỗi, tôi đến muộn.|Duìbuqǐ, wǒ lái wǎn le.|41,1,156
没关系|méi guānxi|một quan hệ|không sao đâu|A：对不起！B：{没关系}。|A: Xin lỗi! B: Không sao đâu.|A: Duìbuqǐ! B: Méi guānxi.|85,12,120
再见|zàijiàn|tái kiến|tạm biệt|老师，{再见}！|Tạm biệt thầy!|Lǎoshī, zàijiàn!|13,147
喂|wèi|uy|a lô|{喂}，你好！|A lô, xin chào!|Wèi, nǐ hǎo!|30`];
// Tiếng Nga: từ | nghĩa | câu | dịch | lưu ý | giống
const RW_TOPICS = ["Chào hỏi", "Người và gia đình", "Số đếm và thời gian", "Nơi chốn", "Ăn uống", "Đồ vật", "Động từ", "Tính từ và trạng từ", "Câu hỏi và từ nối"];
const RW_DATA = [`приве́т|chào (thân mật)|{Привет}, Анна!|Chào Anna!||
здра́вствуйте|xin chào (lịch sự)|{Здравствуйте}, как дела?|Xin chào, bạn khỏe không?|Chữ в đầu tiên không đọc: zdrástvuyte.|
пока́|tạm biệt (thân mật)|{Пока}! До завтра!|Tạm biệt! Mai gặp nhé!||
до свида́ния|tạm biệt (lịch sự)|{До свидания}, Иван!|Tạm biệt Ivan!||giống trung
спаси́бо|cảm ơn|{Спасибо}, очень вкусно!|Cảm ơn, ngon lắm!||
пожа́луйста|làm ơn, không có gì|Чай, {пожалуйста}.|Làm ơn cho tôi trà.|Đọc gần như pazhálusta. Vừa là làm ơn, vừa đáp lại lời cảm ơn.|
извини́те|xin lỗi|{Извините}, где метро?|Xin lỗi, tàu điện ngầm ở đâu?||
да|vâng, có|{Да}, я студент.|Vâng, tôi là sinh viên.||
нет|không|{Нет}, это не мой дом.|Không, đây không phải nhà tôi.||
хорошо́|tốt, được|Всё {хорошо}.|Mọi thứ đều tốt.||
пло́хо|tệ, kém|Я {плохо} говорю по-русски.|Tôi nói tiếng Nga kém.||`,
`я|tôi|{Я} студент.|Tôi là sinh viên.||
ты|bạn, cậu (thân mật)|{Ты} дома?|Cậu có ở nhà không?||
он|anh ấy|{Он} врач.|Anh ấy là bác sĩ.||
она́|cô ấy|{Она} дома.|Cô ấy ở nhà.||
мы|chúng tôi, chúng ta|{Мы} друзья.|Chúng tôi là bạn bè.||
вы|các bạn, ông, bà (lịch sự)|{Вы} врач?|Ông là bác sĩ phải không?||
они́|họ|{Они} дома.|Họ ở nhà.||
челове́к|con người|Он хороший {человек}.|Anh ấy là người tốt.|Số nhiều là лю́ди.|giống đực
друг|bạn (nam)|Это мой {друг}.|Đây là bạn tôi.||giống đực
подру́га|bạn (nữ)|Это моя {подруга}.|Đây là bạn tôi (nữ).||giống cái
семья́|gia đình|Это моя {семья}.|Đây là gia đình tôi.||giống cái
брат|anh trai, em trai|Мой {брат} дома.|Anh trai tôi ở nhà.||giống đực
сестра́|chị gái, em gái|Моя {сестра} врач.|Chị gái tôi là bác sĩ.||giống cái
дочь|con gái (của ai)|Это наша {дочь}.|Đây là con gái chúng tôi.||giống cái
муж|chồng|Мой {муж} работает.|Chồng tôi làm việc.||giống đực
ребёнок|đứa trẻ|{Ребёнок} спит.|Đứa trẻ đang ngủ.|Số nhiều là де́ти.|giống đực
мужчи́на|đàn ông|Этот {мужчина} врач.|Người đàn ông này là bác sĩ.|Kết thúc bằng -а nhưng là giống đực.|giống đực
же́нщина|phụ nữ|Эта {женщина} врач.|Người phụ nữ này là bác sĩ.||giống cái
врач|bác sĩ|Где {врач}?|Bác sĩ ở đâu?||giống đực
студе́нт|sinh viên|Я {студент}.|Tôi là sinh viên.||giống đực
учи́тель|giáo viên|Он {учитель}.|Anh ấy là giáo viên.||giống đực`,
`оди́н|một (số)|У меня {один} брат.|Tôi có một anh trai.||
два|hai|Сейчас {два} часа.|Bây giờ là hai giờ.||
три|ba|У нас {три} билета.|Chúng tôi có ba tấm vé.||
четы́ре|bốn|Сейчас {четыре} часа.|Bây giờ là bốn giờ.||
пять|năm (số 5)|Сейчас {пять} часов.|Bây giờ là năm giờ.||
шесть|sáu|Мне {шесть} лет.|Cháu sáu tuổi.||
семь|bảy|Уже {семь} часов.|Đã bảy giờ rồi.||
во́семь|tám|Уже {восемь} часов.|Đã tám giờ rồi.||
де́вять|chín|Уже {девять} часов.|Đã chín giờ rồi.||
де́сять|mười|Это стоит {десять} рублей.|Cái này giá mười rúp.||
сего́дня|hôm nay|{Сегодня} холодно.|Hôm nay trời lạnh.|Chữ г đọc là v: sivódnya.|
за́втра|ngày mai|{Завтра} я работаю.|Ngày mai tôi làm việc.||
вчера́|hôm qua|{Вчера} я был дома.|Hôm qua tôi ở nhà.||
сейча́с|bây giờ|{Сейчас} я читаю.|Bây giờ tôi đang đọc.||
ве́чер|buổi tối|Добрый {вечер}!|Chào buổi tối!||giống đực
ночь|ban đêm|Спокойной ночи! Уже {ночь}.|Chúc ngủ ngon! Đêm rồi.||giống cái
неде́ля|tuần|Это трудная {неделя}.|Đây là một tuần vất vả.||giống cái
ме́сяц|tháng|Я здесь уже {месяц}.|Tôi ở đây đã một tháng.||giống đực
год|năm (thời gian)|Новый {год}!|Năm mới!||giống đực
вре́мя|thời gian|У тебя есть {время}?|Bạn có thời gian không?|Kết thúc bằng -мя nên là giống trung.|giống trung`,
`у́лица|đường phố|Это {улица} Пушкина.|Đây là phố Pushkin.||giống cái
магази́н|cửa hàng|Где {магазин}?|Cửa hàng ở đâu?||giống đực
метро́|tàu điện ngầm|{Метро} там.|Tàu điện ngầm ở kia.|Từ mượn, không biến đổi theo cách.|giống trung
рестора́н|nhà hàng|Это хороший {ресторан}.|Đây là nhà hàng ngon.||giống đực
гости́ница|khách sạn|Где {гостиница}?|Khách sạn ở đâu?||giống cái
больни́ца|bệnh viện|{Больница} недалеко.|Bệnh viện ở không xa.||giống cái
вокза́л|nhà ga|{Вокзал} рядом.|Nhà ga ở gần đây.||giống đực
аэропо́рт|sân bay|{Аэропорт} далеко.|Sân bay ở xa.||giống đực
страна́|đất nước|Россия — большая {страна}.|Nga là một đất nước rộng lớn.||giống cái
Росси́я|nước Nga|{Россия} — большая страна.|Nga là một đất nước rộng lớn.||giống cái
Вьетна́м|Việt Nam|{Вьетнам} — моя страна.|Việt Nam là đất nước tôi.||giống đực
ко́мната|căn phòng|Это моя {комната}.|Đây là phòng của tôi.||giống cái
здесь|ở đây|Я {здесь}.|Tôi ở đây.||
до́ма|ở nhà|Папа {дома}?|Bố có ở nhà không?||
мо́ре|biển|Я люблю {море}.|Tôi yêu biển.||giống trung
парк|công viên|{Парк} рядом.|Công viên ở gần đây.||giống đực`,
`чай|trà|Я люблю {чай}.|Tôi thích trà.||giống đực
ко́фе|cà phê|Я пью {кофе}.|Tôi uống cà phê.|Theo chuẩn là giống đực dù kết thúc bằng -е.|giống đực
молоко́|sữa|Где {молоко}?|Sữa ở đâu?|Ba chữ о đọc khác nhau, chỉ о cuối đọc rõ là ô.|giống trung
сок|nước ép|Я пью {сок}.|Tôi uống nước ép.||giống đực
пи́во|bia|Это {пиво}?|Đây là bia à?||giống trung
мя́со|thịt|Я не ем {мясо}.|Tôi không ăn thịt.||giống trung
ры́ба|cá|Это вкусная {рыба}.|Món cá này ngon.||giống cái
суп|món canh, súp|{Суп} очень горячий.|Món súp rất nóng.||giống đực
рис|gạo, cơm|Мы любим {рис}.|Chúng tôi thích cơm.||giống đực
карто́шка|khoai tây|Это {картошка}.|Đây là khoai tây.||giống cái
сыр|phô mai|Я люблю {сыр}.|Tôi thích phô mai.||giống đực
яйцо́|quả trứng|Это {яйцо}.|Đây là quả trứng.||giống trung
соль|muối|Где {соль}?|Muối ở đâu?|Kết thúc bằng -ь, là giống cái.|giống cái
са́хар|đường ăn|Вот {сахар}.|Đường đây.||giống đực
за́втрак|bữa sáng|{Завтрак} готов.|Bữa sáng xong rồi.||giống đực
обе́д|bữa trưa|{Обед} в час.|Bữa trưa lúc một giờ.||giống đực
у́жин|bữa tối|{Ужин} готов.|Bữa tối xong rồi.||giống đực`,
`кни́га|quyển sách|Это интересная {книга}.|Đây là quyển sách hay.||giống cái
ру́чка|cây bút|Чья это {ручка}?|Bút này của ai?||giống cái
телефо́н|điện thoại|Где мой {телефон}?|Điện thoại của tôi đâu?||giống đực
компью́тер|máy tính|Это новый {компьютер}.|Đây là máy tính mới.||giống đực
стол|cái bàn|Это большой {стол}.|Đây là cái bàn to.||giống đực
стул|cái ghế|Где мой {стул}?|Ghế của tôi đâu?||giống đực
окно́|cửa sổ|{Окно} открыто.|Cửa sổ đang mở.||giống trung
дверь|cánh cửa|{Дверь} закрыта.|Cửa đang đóng.||giống cái
ключ|chìa khóa|Где {ключ}?|Chìa khóa ở đâu?||giống đực
маши́на|ô tô|Это моя {машина}.|Đây là ô tô của tôi.||giống cái
по́езд|tàu hỏa|{Поезд} в пять часов.|Tàu chạy lúc năm giờ.||giống đực
самолёт|máy bay|{Самолёт} в десять часов.|Máy bay cất cánh lúc mười giờ.||giống đực
биле́т|tấm vé|Вот мой {билет}.|Vé của tôi đây.||giống đực
де́ньги|tiền|Где {деньги}?|Tiền ở đâu?|Luôn dùng ở số nhiều.|
соба́ка|con chó|Это моя {собака}.|Đây là con chó của tôi.||giống cái
сло́во|từ (ngữ)|Это новое {слово}.|Đây là một từ mới.||giống trung
язы́к|ngôn ngữ, cái lưỡi|Русский {язык} трудный.|Tiếng Nga khó.||giống đực
рабо́та|công việc|Это интересная {работа}.|Đây là công việc thú vị.||giống cái`,
`идти́|đi bộ (một hướng)|Я {иду} домой.|Tôi đang đi về nhà.|я иду́, ты идёшь, он идёт, они́ иду́т.|
е́хать|đi bằng xe (một hướng)|Мы {едем} в Москву.|Chúng tôi đang đi Moskva.|я е́ду, ты е́дешь, он е́дет, они́ е́дут.|
жить|sống, ở|Я {живу} во Вьетнаме.|Tôi sống ở Việt Nam.|я живу́, ты живёшь, он живёт, они́ живу́т.|
есть|ăn, có|У меня {есть} брат.|Tôi có anh trai.|Mang hai nghĩa: ăn (я ем) và có, tồn tại (у меня́ есть).|
пить|uống|Я {пью} воду.|Tôi uống nước.|я пью, ты пьёшь, он пьёт, они́ пьют.|
спать|ngủ|Ребёнок {спит}.|Đứa trẻ đang ngủ.|я сплю, ты спишь, он спит, они́ спят.|
хоте́ть|muốn|Я {хочу} чай.|Tôi muốn uống trà.|я хочу́, ты хо́чешь, он хо́чет, мы хоти́м, они́ хотя́т.|
мочь|có thể|Я не {могу}.|Tôi không thể.|я могу́, ты мо́жешь, он мо́жет, они́ мо́гут.|
понима́ть|hiểu|Я не {понимаю}.|Tôi không hiểu.||
писа́ть|viết|Она {пишет} письмо.|Cô ấy đang viết thư.|я пишу́, ты пи́шешь, он пи́шет, они́ пи́шут.|
слу́шать|nghe, lắng nghe|Я {слушаю} музыку.|Tôi nghe nhạc.||
ви́деть|nhìn thấy|Я {вижу} море.|Tôi nhìn thấy biển.|я ви́жу, ты ви́дишь, он ви́дит, они́ ви́дят.|
купи́ть|mua (xong)|Я хочу {купить} билет.|Tôi muốn mua vé.||
изуча́ть|học (một môn)|Я {изучаю} русский язык.|Tôi học tiếng Nga.||
отдыха́ть|nghỉ ngơi|Сегодня мы {отдыхаем}.|Hôm nay chúng tôi nghỉ ngơi.||`,
`большо́й|to, lớn|Это {большой} город.|Đây là thành phố lớn.||
ма́ленький|nhỏ|Это {маленький} дом.|Đây là ngôi nhà nhỏ.||
хоро́ший|tốt (tính từ)|Это {хороший} фильм.|Đây là bộ phim hay.||
плохо́й|xấu, dở|Это {плохой} кофе.|Cà phê này dở.||
но́вый|mới|Это {новый} дом.|Đây là ngôi nhà mới.||
ста́рый|cũ, già|Это {старый} парк.|Đây là công viên cũ.||
краси́вый|đẹp|Это {красивый} город.|Đây là thành phố đẹp.||
интере́сный|thú vị|Это {интересный} фильм.|Đây là bộ phim thú vị.||
дорого́й|đắt, thân mến|Это {дорогой} ресторан.|Đây là nhà hàng đắt.||
вку́сный|ngon|Это {вкусный} суп.|Món súp này ngon.||
ру́сский|thuộc về Nga, người Nga|Это {русский} чай.|Đây là trà Nga.||
о́чень|rất|Я {очень} люблю кофе.|Tôi rất thích cà phê.||
мно́го|nhiều|Он {много} работает.|Anh ấy làm việc nhiều.||
ма́ло|ít|Он {мало} спит.|Anh ấy ngủ ít.||
хо́лодно|(trời) lạnh|Мне {холодно}.|Tôi thấy lạnh.||
жа́рко|(trời) nóng|Сегодня {жарко}.|Hôm nay trời nóng.||`,
`что|cái gì|{Что} это?|Đây là cái gì?|Đọc là shto, không phải chto.|
кто|ai|{Кто} это?|Ai đây?||
где|ở đâu|{Где} метро?|Tàu điện ngầm ở đâu?||
куда́|đi đâu|{Куда} ты идёшь?|Bạn đi đâu đấy?|Где hỏi vị trí, куда́ hỏi hướng đi.|
когда́|khi nào|{Когда} обед?|Khi nào ăn trưa?||
почему́|tại sao|{Почему} ты не спишь?|Tại sao bạn không ngủ?||
как|như thế nào|{Как} тебя зовут?|Bạn tên là gì?||
ско́лько|bao nhiêu|{Сколько} это стоит?|Cái này bao nhiêu tiền?||
и|và|Чай {и} кофе.|Trà và cà phê.||
но|nhưng|Дорого, {но} вкусно.|Đắt nhưng ngon.||
и́ли|hoặc, hay|Чай {или} кофе?|Trà hay cà phê?||
мой|của tôi|Это {мой} друг.|Đây là bạn của tôi.|Giống cái моя́, giống trung моё, số nhiều мои́.|`];
// Pinyin: mỗi nhóm là các âm dễ nhầm, học bằng cách nghe đối chiếu. chữ pinyin nghĩa
const PY_SETS = [
  ['Bốn thanh với ma', '妈 mā mẹ, 麻 má cây gai, 马 mǎ con ngựa, 骂 mà mắng'], ['Bốn thanh với ba', '八 bā tám, 拔 bá nhổ, 把 bǎ cầm nắm, 爸 bà bố'],
  ['b và p', '爸 bà bố, 怕 pà sợ', 'b giống p không bật hơi (gần âm b tiếng Việt nhưng không rung). p là âm đó kèm một luồng hơi mạnh.'], ['Bốn thanh với tang', '汤 tāng canh, 糖 táng đường ăn, 躺 tǎng nằm, 烫 tàng bỏng'],
  ['d và t', '大 dà to, 踏 tà giẫm', 'd giống t tiếng Việt. t giống th tiếng Việt.'], ['Bốn thanh với yi', '衣 yī áo, 姨 yí dì, 椅 yǐ ghế, 易 yì dễ'],
  ['g và k', '哥 gē anh trai, 科 kē khoa', 'g giống c tiếng Việt. k là âm c bật hơi, không phải kh.'], ['Bốn thanh với mao', '猫 māo mèo, 毛 máo lông, 卯 mǎo chi Mão, 帽 mào mũ'],
  ['zh, z, j', '知 zhī biết, 资 zī tư (vốn), 鸡 jī gà', 'zh gần tr cong lưỡi, z gần ch nhưng đầu lưỡi chạm răng, j gần ch với lưỡi bẹt và miệng cười.'], ['Bốn thanh với qing', '青 qīng xanh, 情 qíng tình, 请 qǐng mời, 庆 qìng mừng'],
  ['ch, c, q', '吃 chī ăn, 疵 cī tì vết, 七 qī bảy', 'Là zh, z, j thêm bật hơi mạnh.'], ['Bốn thanh với shi', '诗 shī thơ, 十 shí mười, 使 shǐ khiến, 是 shì là'],
  ['sh, s, x', '是 shì là, 四 sì bốn, 细 xì nhỏ mịn', 'sh gần s cong lưỡi, s gần x tiếng Việt, x gần x nhưng lưỡi bẹt và miệng cười.'], ['Bốn thanh với chuang', '窗 chuāng cửa sổ, 床 chuáng giường, 闯 chuǎng xông vào, 创 chuàng sáng tạo'],
  ['n và l', '南 nán phía nam, 蓝 lán xanh lam'], ['i, u, ü', '你 nǐ bạn, 努 nǔ gắng, 女 nǚ phụ nữ', 'ü đọc như uy: chu môi như u nhưng lưỡi ở vị trí i. Sau j, q, x, y thì ü viết thành u.'], ['r và l', '热 rè nóng, 乐 lè vui', 'r gần r cong lưỡi miền Nam, không rung.']];
