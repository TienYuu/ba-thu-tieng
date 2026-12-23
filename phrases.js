// Phrasal verb và idiom. Mỗi dòng: cụm | nghĩa | câu ví dụ, cụm nằm trong { } | dịch câu | lưu ý (nếu có)
const PV_TOPICS = ['Công việc', 'Họp và trao đổi', 'Đi lại', 'Tiền và mua sắm', 'Đời sống'];
const PV_DATA = [`carry out|tiến hành, thực hiện|The team will {carry out} a safety inspection on Monday.|Nhóm sẽ tiến hành kiểm tra an toàn vào thứ Hai.
take over|tiếp quản|Ms. Park {took over} the sales department in May.|Cô Park tiếp quản phòng kinh doanh hồi tháng Năm.
take on|nhận thêm (việc, người)|We can't {take on} any new projects this month.|Tháng này chúng tôi không nhận thêm dự án mới được.
set up|thành lập, lắp đặt|They {set up} a branch office in Da Nang.|Họ lập một văn phòng chi nhánh ở Đà Nẵng.
lay off|cho nghỉ việc vì cắt giảm|The factory {laid off} 200 workers last year.|Năm ngoái nhà máy cho 200 công nhân nghỉ việc.|Khác fire: lay off là do công ty cắt giảm, không phải do lỗi của người lao động.
step down|từ chức, rời vị trí|The CEO will {step down} at the end of the year.|Tổng giám đốc sẽ rời vị trí vào cuối năm.
hand in|nộp|Please {hand in} your report by Friday.|Vui lòng nộp báo cáo trước thứ Sáu.
fill out|điền (đơn, biểu mẫu)|Visitors must {fill out} this form at the front desk.|Khách phải điền mẫu này ở quầy lễ tân.
deal with|xử lý, giải quyết|The manager {deals with} customer complaints.|Quản lý xử lý khiếu nại của khách hàng.
come up with|nghĩ ra (ý tưởng, cách làm)|She {came up with} a better solution.|Cô ấy nghĩ ra một giải pháp tốt hơn.
figure out|tìm hiểu ra, luận ra|We need to {figure out} why the printer keeps jamming.|Chúng ta cần tìm hiểu ra vì sao máy in cứ kẹt giấy.
draw up|soạn thảo (hợp đồng, kế hoạch)|The lawyer is {drawing up} a new contract.|Luật sư đang soạn thảo hợp đồng mới.
roll out|tung ra, triển khai|The bank will {roll out} its new app in June.|Ngân hàng sẽ tung ra ứng dụng mới vào tháng Sáu.
phase out|loại bỏ dần|The company is {phasing out} plastic packaging.|Công ty đang loại bỏ dần bao bì nhựa.
follow up on|theo dõi tiếp, hỏi lại về|I'm calling to {follow up on} my application.|Tôi gọi để hỏi lại về hồ sơ ứng tuyển của mình.
look into|điều tra, xem xét|We will {look into} the problem right away.|Chúng tôi sẽ xem xét vấn đề ngay.
keep up with|theo kịp|It's hard to {keep up with} demand in December.|Rất khó theo kịp nhu cầu trong tháng Mười Hai.
fall behind|tụt lại, chậm so với|The project has {fallen behind} schedule.|Dự án đã chậm so với tiến độ.
run into|gặp phải (khó khăn), tình cờ gặp|The engineers {ran into} a technical problem.|Các kỹ sư gặp phải một vấn đề kỹ thuật.
back up|sao lưu, ủng hộ|Remember to {back up} your files every day.|Nhớ sao lưu tệp của bạn mỗi ngày.
break down|hỏng (máy, xe)|The copier {broke down} again this morning.|Sáng nay máy photocopy lại hỏng.|Nghĩa khác: chia nhỏ để phân tích, như break down the costs.
sign up for|đăng ký tham gia|More than 50 employees {signed up for} the workshop.|Hơn 50 nhân viên đăng ký tham gia buổi tập huấn.`,
`put off|hoãn lại|They {put off} the meeting until next week.|Họ hoãn cuộc họp sang tuần sau.|Đồng nghĩa trong TOEIC: postpone.
call off|hủy bỏ|The picnic was {called off} because of rain.|Buổi dã ngoại bị hủy vì trời mưa.|Đồng nghĩa trong TOEIC: cancel. Đừng nhầm với put off (hoãn).
bring up|nêu ra, đề cập|He {brought up} the issue of overtime pay.|Anh ấy nêu ra vấn đề tiền làm thêm giờ.|Nghĩa khác: nuôi nấng một đứa trẻ.
point out|chỉ ra|She {pointed out} two errors in the invoice.|Cô ấy chỉ ra hai lỗi trong hóa đơn.
go over|xem lại, rà soát|Let's {go over} the agenda before we start.|Hãy xem lại chương trình họp trước khi bắt đầu.
turn down|từ chối|He {turned down} the job offer.|Anh ấy từ chối lời mời làm việc.|Nghĩa khác: vặn nhỏ, như turn down the volume.
wrap up|kết thúc, hoàn tất|Let's {wrap up} the meeting by noon.|Hãy kết thúc cuộc họp trước 12 giờ trưa.
get back to|trả lời lại sau|I'll {get back to} you with an answer tomorrow.|Ngày mai tôi sẽ trả lời lại bạn.
hold on|chờ một chút, giữ máy|Could you {hold on} a moment, please?|Bạn vui lòng chờ một chút được không?
hang up|cúp máy|She {hung up} before I could answer.|Cô ấy cúp máy trước khi tôi kịp trả lời.
put through|nối máy|The receptionist will {put through} your call.|Lễ tân sẽ nối máy cho cuộc gọi của bạn.
speak up|nói to lên, lên tiếng|Could you {speak up}? I can't hear you.|Bạn nói to lên được không? Tôi không nghe thấy.
pass on|chuyển lời, truyền lại|I'll {pass on} your message to Mr. Lim.|Tôi sẽ chuyển lời của bạn tới ông Lim.
settle on|chốt chọn|We finally {settled on} a date for the launch.|Cuối cùng chúng tôi đã chốt ngày ra mắt.
leave out|bỏ sót, bỏ ra ngoài|You {left out} the delivery address.|Bạn đã bỏ sót địa chỉ giao hàng.
stand for|là viết tắt của|HR {stands for} human resources.|HR là viết tắt của human resources (nhân sự).
bring about|gây ra, mang lại (thay đổi)|The new policy {brought about} big changes.|Chính sách mới mang lại những thay đổi lớn.
find out|biết được, phát hiện|I just {found out} that the office is closed tomorrow.|Tôi vừa biết được là mai văn phòng đóng cửa.
turn out|hóa ra|The rumor {turned out} to be false.|Hóa ra tin đồn là sai.
count on|trông cậy vào|You can {count on} our team.|Bạn có thể trông cậy vào nhóm chúng tôi.
look forward to|mong chờ|We {look forward to} meeting you.|Chúng tôi mong được gặp bạn.|Sau to là V-ing hoặc danh từ, không phải động từ nguyên thể. TOEIC hay hỏi điểm này.
stick to|giữ đúng, bám theo|Please {stick to} the schedule.|Vui lòng bám theo lịch trình.`,
`take off|cất cánh|The plane {took off} 20 minutes late.|Máy bay cất cánh trễ 20 phút.|Nghĩa khác: cởi ra (take off your shoes), thành công nhanh (her business took off), nghỉ làm (take a day off).
check in|làm thủ tục nhận phòng hoặc lên máy bay|We {checked in} at the hotel at 3 p.m.|Chúng tôi làm thủ tục nhận phòng khách sạn lúc 3 giờ chiều.
check out|trả phòng|Guests must {check out} by noon.|Khách phải trả phòng trước 12 giờ trưa.|Nghĩa khác: xem thử, như check out this app.
pick up|đón, lấy|Can you {pick up} our clients at the airport?|Bạn đón khách hàng của chúng ta ở sân bay được không?
drop off|đem gửi, thả xuống|I'll {drop off} the package at the post office.|Tôi sẽ đem gửi gói hàng ở bưu điện.
set off|khởi hành, lên đường|We {set off} early to avoid traffic.|Chúng tôi lên đường sớm để tránh kẹt xe.
get on|lên (xe buýt, tàu, máy bay)|Passengers are {getting on} the bus.|Hành khách đang lên xe buýt.|Với ô tô con thì dùng get in.
get off|xuống (xe buýt, tàu, máy bay)|You should {get off} at the next stop.|Bạn nên xuống ở trạm kế tiếp.|Với ô tô con thì dùng get out of.
see off|tiễn|The whole family went to the airport to {see off} their son.|Cả nhà ra sân bay tiễn con trai.
hold up|làm chậm trễ|We were {held up} by heavy traffic.|Chúng tôi bị chậm trễ vì kẹt xe.
slow down|giảm tốc, chậm lại|Please {slow down}; there is a school ahead.|Hãy giảm tốc, phía trước có trường học.
speed up|tăng tốc, đẩy nhanh|The new software will {speed up} the process.|Phần mềm mới sẽ đẩy nhanh quy trình.
pull over|tấp xe vào lề|The police officer asked him to {pull over}.|Cảnh sát yêu cầu anh ấy tấp xe vào lề.
fill up|đổ đầy|We need to {fill up} the tank before the trip.|Chúng ta cần đổ đầy bình xăng trước chuyến đi.
stop by|ghé qua|Could you {stop by} my office this afternoon?|Chiều nay bạn ghé qua văn phòng tôi được không?
get around|đi lại đây đó|It's easy to {get around} the city by metro.|Đi lại trong thành phố bằng tàu điện rất dễ.
show up|có mặt, xuất hiện|Only ten people {showed up} for the tour.|Chỉ có mười người có mặt cho chuyến tham quan.
line up|xếp hàng|Passengers are {lining up} at the gate.|Hành khách đang xếp hàng ở cửa ra máy bay.|Hay gặp trong tranh TOEIC Part 1.
end up|rốt cuộc lại|We took the wrong bus and {ended up} at the beach.|Chúng tôi đi nhầm xe buýt và rốt cuộc lại ra bãi biển.`,
`pay off|trả hết (nợ)|They {paid off} their loan in five years.|Họ trả hết khoản vay trong năm năm.|Nghĩa khác: được đền đáp, như your hard work will pay off.
pay back|hoàn lại tiền cho ai|I'll {pay back} the money next month.|Tháng sau tôi sẽ hoàn lại tiền.
cut back on|cắt giảm (chi tiêu, việc dùng)|We have to {cut back on} travel expenses.|Chúng ta phải cắt giảm chi phí đi lại.
run out of|hết, cạn|The printer has {run out of} ink.|Máy in hết mực rồi.
sell out|bán hết sạch|Tickets {sold out} within an hour.|Vé bán hết sạch trong vòng một giờ.
stock up on|mua trữ|Shoppers are {stocking up on} rice before the storm.|Người mua đang mua trữ gạo trước cơn bão.
add up|cộng dồn lại|Small expenses can {add up} quickly.|Các khoản chi nhỏ có thể cộng dồn lại rất nhanh.
make up for|bù đắp cho|This discount will {make up for} the delay.|Khoản giảm giá này sẽ bù đắp cho sự chậm trễ.
account for|chiếm (tỷ lệ)|Online orders {account for} 40 percent of our sales.|Đơn hàng trực tuyến chiếm 40 phần trăm doanh số.|Nghĩa khác: giải thích lý do cho điều gì.
shop around|so giá nhiều nơi|You should {shop around} before buying a laptop.|Bạn nên so giá nhiều nơi trước khi mua laptop.
try on|mặc thử|Would you like to {try on} this jacket?|Bạn có muốn mặc thử chiếc áo khoác này không?
throw away|vứt đi|Don't {throw away} the receipt.|Đừng vứt hóa đơn đi.
go up|tăng lên|Rent has {gone up} again.|Tiền thuê nhà lại tăng lên.
go down|giảm xuống|Fuel prices {went down} last month.|Tháng trước giá xăng dầu giảm xuống.
save up|để dành tiền|She is {saving up} for a new motorbike.|Cô ấy đang để dành tiền mua xe máy mới.
give away|tặng, phát miễn phí|The store is {giving away} free samples.|Cửa hàng đang phát hàng mẫu miễn phí.
close down|đóng cửa hẳn|The bookstore {closed down} after 30 years.|Hiệu sách đóng cửa hẳn sau 30 năm.
fall through|đổ bể, không thành|The deal {fell through} at the last minute.|Thương vụ đổ bể vào phút chót.`,
`get up|thức dậy, ra khỏi giường|I {get up} at six every morning.|Sáng nào tôi cũng dậy lúc sáu giờ.
give up|từ bỏ|He {gave up} smoking last year.|Anh ấy bỏ thuốc lá năm ngoái.
look after|chăm sóc, trông nom|My aunt {looks after} the children during the day.|Ban ngày dì tôi trông nom bọn trẻ.
look for|tìm kiếm|I'm {looking for} my glasses.|Tôi đang tìm kính của mình.
look up|tra cứu|I had to {look up} the word in a dictionary.|Tôi phải tra từ đó trong từ điển.
get along with|hòa hợp với|She {gets along with} all her neighbors.|Cô ấy hòa hợp với tất cả hàng xóm.
grow up|lớn lên|He {grew up} in a small village.|Anh ấy lớn lên ở một ngôi làng nhỏ.
put on|mặc vào, đội vào|You should {put on} a helmet before riding.|Bạn nên đội mũ bảo hiểm trước khi chạy xe.|Put on là hành động mặc, wear là trạng thái đang mặc. TOEIC Part 1 hay gài điểm này.
turn on|bật (đèn, máy)|Could you {turn on} the air conditioner?|Bạn bật máy lạnh được không?
turn off|tắt (đèn, máy)|Please {turn off} the lights when you leave.|Hãy tắt đèn khi bạn ra về.
work out|tập thể dục|I {work out} at the gym twice a week.|Tôi tập ở phòng gym hai lần một tuần.|Nghĩa khác: tính toán ra, hoặc mọi chuyện ổn thỏa.
get over|vượt qua, khỏi (bệnh)|It took him a week to {get over} the flu.|Anh ấy mất một tuần mới khỏi cúm.
calm down|bình tĩnh lại|Take a deep breath and {calm down}.|Hít sâu và bình tĩnh lại nào.
clean up|dọn dẹp|We {cleaned up} the kitchen after dinner.|Chúng tôi dọn dẹp bếp sau bữa tối.
hang out|tụ tập, đi chơi|They often {hang out} at the cafe near school.|Họ hay tụ tập ở quán cà phê gần trường.
catch up on|làm bù phần bị lỡ|I need to {catch up on} sleep this weekend.|Cuối tuần này tôi cần ngủ bù.
come across|vô tình thấy|I {came across} an old photo in a drawer.|Tôi vô tình thấy một tấm ảnh cũ trong ngăn kéo.
break up|chia tay|They {broke up} after two years.|Họ chia tay sau hai năm.
make up|bịa ra|He {made up} an excuse for being late.|Anh ấy bịa ra một lý do đi trễ.|Nghĩa khác: làm hòa, hoặc trang điểm.
eat out|ăn ngoài, ăn tiệm|We {eat out} on Fridays.|Chúng tôi ăn ngoài vào các thứ Sáu.
stay up|thức khuya|Don't {stay up} too late.|Đừng thức khuya quá.
take up|bắt đầu một sở thích|She {took up} painting after she retired.|Cô ấy bắt đầu học vẽ sau khi nghỉ hưu.
take after|giống (cha mẹ, người thân)|He {takes after} his father.|Cậu ấy giống bố.
put up with|chịu đựng|I can't {put up with} the noise anymore.|Tôi không chịu đựng nổi tiếng ồn nữa.
let down|làm thất vọng|He felt he had {let down} his team.|Anh ấy thấy mình đã làm cả nhóm thất vọng.
watch out|coi chừng|You should {watch out} for pickpockets in crowded places.|Bạn nên coi chừng móc túi ở nơi đông người.`];
const ID_TOPICS = ['Công việc', 'Thời gian và tiền', 'Cảm xúc và con người', 'Đời thường'];
const ID_DATA = [`on the same page|cùng hiểu giống nhau, thống nhất|Let's make sure we're all {on the same page}.|Hãy bảo đảm tất cả chúng ta đều thống nhất.
get the ball rolling|khởi động công việc|Let's {get the ball rolling} with a short introduction.|Hãy khởi động bằng một phần giới thiệu ngắn.
think outside the box|nghĩ khác lối mòn|We need people who {think outside the box}.|Chúng tôi cần những người biết nghĩ khác lối mòn.
call it a day|nghỉ, dừng việc hôm nay|It's late. Let's {call it a day}.|Muộn rồi. Hôm nay nghỉ ở đây thôi.
back to square one|quay lại từ đầu|The client rejected our plan, so we're {back to square one}.|Khách hàng bác kế hoạch nên chúng tôi phải quay lại từ đầu.
cut corners|làm ẩu cho nhanh, cho rẻ|We never {cut corners} on safety.|Chúng tôi không bao giờ làm ẩu về an toàn.
learn the ropes|học việc, làm quen công việc|It took me a month to {learn the ropes}.|Tôi mất một tháng để làm quen công việc.
go the extra mile|cố gắng hơn mức được yêu cầu|Our staff always {go the extra mile} for customers.|Nhân viên của chúng tôi luôn cố gắng hơn mức yêu cầu vì khách hàng.
by the book|làm đúng quy định|She does everything {by the book}.|Cô ấy làm mọi thứ đúng quy định.
in the loop|được cập nhật thông tin|Please keep me {in the loop}.|Hãy luôn cập nhật thông tin cho tôi.
get down to business|vào việc chính|Now that everyone is here, let's {get down to business}.|Mọi người đã đông đủ, ta vào việc chính thôi.
touch base|liên lạc nhanh để nắm tình hình|Let's {touch base} next Tuesday.|Thứ Ba tới mình liên lạc nhanh nhé.
up in the air|chưa chắc chắn, chưa ngã ngũ|Our travel plans are still {up in the air}.|Kế hoạch đi chơi của chúng tôi vẫn chưa chắc chắn.
a win-win situation|đôi bên cùng có lợi|The deal is {a win-win situation} for both companies.|Thỏa thuận này đôi bên cùng có lợi.
on the right track|đang đi đúng hướng|The latest results show we're {on the right track}.|Kết quả mới nhất cho thấy ta đang đi đúng hướng.
pull strings|dùng quan hệ|He {pulled strings} to get his son a job.|Ông ấy dùng quan hệ để xin việc cho con trai.
see eye to eye|đồng quan điểm|They don't always {see eye to eye} on budgets.|Họ không phải lúc nào cũng đồng quan điểm về ngân sách.
a long shot|chuyện khó thành|It's {a long shot}, but I'll apply anyway.|Chuyện này khó thành, nhưng tôi vẫn sẽ nộp đơn.`,
`in the nick of time|vừa kịp lúc|We reached the station {in the nick of time}.|Chúng tôi tới ga vừa kịp lúc.
around the clock|suốt ngày đêm|The staff worked {around the clock} to fix the system.|Nhân viên làm suốt ngày đêm để sửa hệ thống.
at the eleventh hour|vào phút chót|They signed the contract {at the eleventh hour}.|Họ ký hợp đồng vào phút chót.
once in a blue moon|rất hiếm khi|He visits us {once in a blue moon}.|Rất hiếm khi anh ấy ghé thăm chúng tôi.
better late than never|muộn còn hơn không|He finally replied to my email. {Better late than never}!|Cuối cùng anh ấy cũng trả lời email. Muộn còn hơn không!
cost an arm and a leg|đắt cắt cổ|That watch {cost an arm and a leg}.|Cái đồng hồ đó đắt cắt cổ.
break the bank|tốn quá nhiều tiền|You can eat well there without {breaking the bank}.|Bạn có thể ăn ngon ở đó mà không tốn quá nhiều tiền.
make ends meet|xoay xở đủ sống|He works two jobs to {make ends meet}.|Anh ấy làm hai công việc để xoay xở đủ sống.
save for a rainy day|để dành phòng lúc khó khăn|You should {save for a rainy day}.|Bạn nên để dành phòng lúc khó khăn.
time flies|thời gian trôi nhanh|{Time flies} when you're having fun.|Lúc vui thì thời gian trôi nhanh thật.
kill time|giết thời gian|We played cards to {kill time} at the airport.|Chúng tôi chơi bài giết thời gian ở sân bay.
on the dot|đúng giờ, không lệch phút nào|The bus left at seven {on the dot}.|Xe buýt rời bến đúng bảy giờ, không lệch phút nào.
in the long run|về lâu dài|Solar panels save money {in the long run}.|Về lâu dài, pin mặt trời giúp tiết kiệm tiền.
from scratch|từ con số không|She built the company {from scratch}.|Cô ấy gây dựng công ty từ con số không.
in full swing|đang vào lúc sôi nổi nhất|The party was {in full swing} when we arrived.|Khi chúng tôi đến, bữa tiệc đang vào lúc sôi nổi nhất.
on a shoestring|với rất ít tiền|They traveled around Asia {on a shoestring}.|Họ du lịch vòng quanh châu Á với rất ít tiền.`,
`under the weather|không khỏe, hơi ốm|I'm feeling a bit {under the weather} today.|Hôm nay tôi thấy hơi không khỏe.
on cloud nine|sung sướng lâng lâng|She was {on cloud nine} after the promotion.|Cô ấy sung sướng lâng lâng sau khi được thăng chức.
butterflies in your stomach|hồi hộp, bồn chồn|I always get {butterflies in my stomach} before a speech.|Tôi luôn hồi hộp trước khi phát biểu.
get cold feet|chùn bước vào phút chót|He {got cold feet} and canceled the wedding.|Anh ấy chùn bước vào phút chót và hủy đám cưới.
lose your temper|nổi nóng|Try not to {lose your temper} with the kids.|Cố đừng nổi nóng với bọn trẻ.
keep your chin up|giữ vững tinh thần|{Keep your chin up}! Things will get better.|Giữ vững tinh thần nhé! Mọi chuyện sẽ khá hơn.
a couch potato|người lười, chỉ nằm xem TV|My brother is {a couch potato} on weekends.|Cuối tuần anh tôi chỉ nằm lười xem TV.
a night owl|người hay thức khuya|I'm {a night owl}, so I do my best work after 10 p.m.|Tôi là người hay thức khuya nên sau 10 giờ tối làm việc tốt nhất.
an early bird|người hay dậy sớm|She's {an early bird} and jogs at five.|Cô ấy hay dậy sớm và chạy bộ lúc năm giờ.
give someone the cold shoulder|lạnh nhạt, phớt lờ ai|She {gave me the cold shoulder} all day.|Cô ấy lạnh nhạt với tôi cả ngày.
pull someone's leg|trêu đùa ai|Relax, I'm just {pulling your leg}.|Bình tĩnh, tôi chỉ trêu bạn thôi.
break the ice|xua đi sự ngại ngùng lúc mới gặp|A quick game helped {break the ice}.|Một trò chơi ngắn giúp mọi người bớt ngại ngùng.
hit it off|hợp nhau ngay từ đầu|We {hit it off} at the conference.|Chúng tôi hợp nhau ngay từ lần gặp ở hội nghị.
a shoulder to cry on|người để dựa vào lúc buồn|When I lost my job, she was {a shoulder to cry on}.|Lúc tôi mất việc, cô ấy là người để tôi dựa vào.
a heart of gold|tấm lòng vàng|My grandmother has {a heart of gold}.|Bà tôi có tấm lòng vàng.
bite your tongue|cố nhịn không nói|I had to {bite my tongue} during the meeting.|Tôi phải cố nhịn không nói trong cuộc họp.
jump to conclusions|vội vàng kết luận|Don't {jump to conclusions} before you hear the facts.|Đừng vội kết luận trước khi nghe sự thật.
in the same boat|cùng cảnh ngộ|We're all {in the same boat}, so let's help each other.|Tất cả chúng ta cùng cảnh ngộ, hãy giúp nhau.`,
`a piece of cake|dễ ợt, dễ như ăn bánh|The test was {a piece of cake}.|Bài kiểm tra dễ ợt.
break a leg|chúc diễn tốt, chúc may mắn|"{Break a leg}!" she said before the show.|"Chúc diễn tốt nhé!" cô ấy nói trước buổi diễn.|Chỉ dùng để chúc người sắp biểu diễn hoặc thi.
hit the books|học bài chăm chỉ|I have to {hit the books} tonight.|Tối nay tôi phải học bài chăm chỉ.
hit the sack|đi ngủ|I'm exhausted. I'm going to {hit the sack}.|Tôi mệt lử rồi. Tôi đi ngủ đây.
beat around the bush|nói vòng vo|Stop {beating around the bush} and tell me.|Đừng nói vòng vo nữa, nói tôi nghe đi.
let the cat out of the bag|lỡ miệng làm lộ bí mật|He {let the cat out of the bag} about the surprise party.|Anh ấy lỡ miệng làm lộ bữa tiệc bất ngờ.
spill the beans|kể ra điều bí mật|Come on, {spill the beans}! Who did you meet?|Thôi nào, kể bí mật ra đi! Bạn gặp ai thế?
kill two birds with one stone|một công đôi việc|Cycling to work {kills two birds with one stone}.|Đạp xe đi làm là một công đôi việc.
rain cats and dogs|mưa như trút|It was {raining cats and dogs}, so we stayed home.|Trời mưa như trút nên chúng tôi ở nhà.|Nên hiểu khi gặp. Người bản xứ thường nói it's pouring hơn.
the tip of the iceberg|phần nổi của tảng băng|These complaints are just {the tip of the iceberg}.|Những khiếu nại này chỉ là phần nổi của tảng băng.
add fuel to the fire|đổ thêm dầu vào lửa|His comment only {added fuel to the fire}.|Lời bình luận của anh ta chỉ đổ thêm dầu vào lửa.
a blessing in disguise|trong cái rủi có cái may|Losing that job was {a blessing in disguise}.|Mất công việc đó hóa ra trong cái rủi có cái may.
the last straw|giọt nước tràn ly|The third delay was {the last straw}.|Lần trễ thứ ba là giọt nước tràn ly.
turn over a new leaf|bắt đầu lại, sửa đổi bản thân|He promised to {turn over a new leaf} this year.|Anh ấy hứa năm nay sẽ sửa đổi bản thân.
speak of the devil|vừa nhắc đã xuất hiện|{Speak of the devil}! We were just talking about you.|Vừa nhắc đã xuất hiện! Chúng tôi đang nói về bạn đấy.
not rocket science|đâu có gì khó hiểu|Just follow the steps. It's {not rocket science}.|Cứ làm theo các bước. Đâu có gì khó hiểu.
a wild goose chase|cuộc tìm kiếm vô ích|He sent us on {a wild goose chase}.|Anh ta làm chúng tôi tìm kiếm vô ích.
miss the boat|bỏ lỡ cơ hội|Apply today, or you'll {miss the boat}.|Nộp đơn hôm nay đi, không là bỏ lỡ cơ hội.
bite off more than you can chew|ôm đồm quá sức|I think I {bit off more than I could chew} with three courses.|Tôi nghĩ mình đã ôm đồm quá sức khi học ba khóa.
the ball is in your court|giờ là lúc bạn quyết định|We've made our offer. {The ball is in your court}.|Chúng tôi đã đưa ra đề nghị. Giờ là lúc bạn quyết định.
face the music|chấp nhận hậu quả|He broke the window and had to {face the music}.|Cậu ấy làm vỡ cửa sổ và phải chấp nhận hậu quả.
a drop in the ocean|muối bỏ bể|Our donation is {a drop in the ocean}.|Khoản quyên góp của chúng tôi như muối bỏ bể.
cross that bridge when you come to it|tới đâu hay tới đó|We'll {cross that bridge when we come to it}.|Tới đâu hay tới đó.
take it with a grain of salt|đừng tin hoàn toàn|He exaggerates, so {take it with a grain of salt}.|Anh ta hay phóng đại, nên đừng tin hoàn toàn.`];
// Các cụm gần nghĩa: không dùng làm đáp án sai của nhau
const NEAR = [['figure out', 'find out', 'come up with', 'look into', 'look up'], ['look into', 'deal with', 'go over'], ['put off', 'hold up', 'call off'], ['run into', 'come across'], ['pay off', 'pay back'], ['take on', 'take over', 'take up'],
  ['set up', 'roll out'], ['keep up with', 'catch up on'], ['wrap up', 'end up'], ['throw away', 'give away'], ['get back to', 'pass on', 'follow up on'], ['get off', 'drop off'], ['set off', 'take off'], ['pick up', 'see off'], ['close down', 'break down', 'fall through', 'call off'], ['stick to', 'keep up with'], ['step down', 'give up'], ['run out of', 'sell out'], ['slow down', 'pull over'],
  ['on the same page', 'see eye to eye', 'in the loop', 'touch base'], ['get the ball rolling', 'get down to business'], ['back to square one', 'from scratch', 'turn over a new leaf'], ['in the nick of time', 'at the eleventh hour', 'on the dot'], ['cost an arm and a leg', 'break the bank'], ['let the cat out of the bag', 'spill the beans'], ['a piece of cake', 'not rocket science'], ['call it a day', 'hit the sack'], ['a long shot', 'up in the air', 'a wild goose chase'], ['go the extra mile', 'bite off more than you can chew'], ['a blessing in disguise', 'a win-win situation'], ['hit the books', 'learn the ropes'], ['get cold feet', 'butterflies in your stomach'], ['hit it off', 'break the ice'], ['kill two birds with one stone', 'a win-win situation'], ['make ends meet', 'on a shoestring', 'save for a rainy day']];
