import type { Language } from '../types/typing';

const LAST_PASSAGE_STORAGE_KEY: Record<Language, string> = {
  vi: 'ontop-last-passage-vi',
  en: 'ontop-last-passage-en',
};

export const PASSAGES: Record<Language, readonly string[]> = {
  vi: [
    // 1–5: Văn hóa doanh nghiệp ONTOP
    'tập đoàn ontop hướng tới môi trường làm việc minh bạch tốc độ và chuẩn xác trong từng quy trình vận hành số hóa mỗi thành viên luôn chủ động phối hợp để mang lại giá trị thiết thực cho khách hàng và đối tác',
    'văn hóa doanh nghiệp tại ontop đề cao tinh thần trách nhiệm cá nhân gắn liền với mục tiêu chung của tập thể khi mọi người sẵn sàng chia sẻ kinh nghiệm và hỗ trợ lẫn nhau hiệu quả công việc sẽ tăng lên rõ rệt',
    'sự tin tưởng và tôn trọng là nền tảng giúp đội ngũ ontop duy trì động lực sáng tạo mỗi ngày chúng tôi khuyến khích việc đặt câu hỏi thẳng thắn để tìm ra giải pháp tối ưu nhất cho từng bài toán thực tế',
    'tại đại gia đình ontop mọi ý kiến đóng góp dù nhỏ nhất đều được lắng nghe và trân trọng tinh thần cởi mở giúp tập thể nhanh chóng thích nghi với những thay đổi tích cực trên thị trường hiện đại',
    'đội ngũ nhân sự ontop luôn giữ thái độ cầu thị và không ngừng học hỏi để nâng cao năng lực chuyên môn sự gắn kết bền chặt giữa các thành viên tạo nên sức mạnh vượt trội cho toàn bộ tổ chức',

    // 6–10: Kỹ năng giao tiếp khách hàng
    'lắng nghe chủ động là bước đầu tiên giúp nhân viên tư vấn thấu hiểu trọn vẹn nhu cầu của khách hàng một câu hỏi đúng trọng tâm sẽ giúp cuộc trao đổi trở nên ngắn gọn thân thiện và đi thẳng vào giải pháp',
    'khi phản hồi yêu cầu qua thư điện tử hoặc tin nhắn ngôn từ lịch sự và cấu trúc rõ ràng luôn tạo ấn tượng chuyên nghiệp hãy tóm tắt lại những điểm đã thống nhất để khách hàng dễ dàng theo dõi tiến độ xử lý',
    'trong các tình huống phát sinh sự cố giữ thái độ bình tĩnh và cung cấp thông tin minh bạch sẽ giúp củng cố niềm tin nơi khách hàng việc đưa ra phương án khắc phục kèm thời gian dự kiến cụ thể thể hiện sự tận tâm',
    'chăm sóc khách hàng chu đáo không chỉ dừng lại ở lúc ký kết hợp đồng mà còn kéo dài trong suốt quá trình sử dụng dịch vụ sự quan tâm đúng lúc sẽ biến người mua hàng lần đầu thành đối tác trung thành',
    'giọng điệu chân thành kết hợp cùng kiến thức sản phẩm vững vàng giúp người tư vấn tự tin giải đáp mọi thắc mắc của khách hàng sự rõ ràng ngay từ đầu sẽ hạn chế tối đa hiểu lầm phát sinh về sau',

    // 11–15: Quy trình làm việc nhóm
    'một quy trình làm việc nhóm hiệu quả bắt đầu từ việc phân công vai trò và trách nhiệm rõ ràng cho từng thành viên khi ai cũng nắm vững đầu việc của mình cả nhóm sẽ tránh được sự chồng chéo không đáng có',
    'những buổi họp ngắn đầu ngày giúp các thành viên nhanh chóng cập nhật tiến độ và tháo gỡ vướng mắc kịp thời việc ghi chú lại các quyết định quan trọng ngay sau cuộc họp giúp mọi người thống nhất hành động',
    'phối hợp nhịp nhàng giữa các phòng ban đòi hỏi tài liệu bàn giao phải đầy đủ chính xác và đúng thời hạn một hệ thống lưu trữ chung được sắp xếp khoa học sẽ tiết kiệm rất nhiều thời gian tìm kiếm thông tin',
    'phản hồi mang tính xây dựng giúp đồng nghiệp nhận ra điểm cần cải thiện mà vẫn giữ được tinh thần hợp tác vui vẻ khi góp ý tập trung vào công việc thay vì cá nhân cả tập thể sẽ cùng tiến bộ rất nhanh',
    'mỗi dự án thành công đều là kết quả của sự chuẩn bị kỹ lưỡng và tinh thần đồng đội bền bỉ giữa các bộ phận việc chia sẻ thông tin kịp thời giúp mọi người chủ động điều chỉnh kế hoạch khi cần thiết',

    // 16–20: Quản lý thời gian
    'quản lý thời gian thông minh không phải là cố gắng làm thật nhiều việc cùng một lúc mà là biết chọn đúng việc quan trọng nhất để ưu tiên hãy bắt đầu buổi sáng bằng nhiệm vụ đòi hỏi sự tập trung cao nhất',
    'chia nhỏ các dự án lớn thành từng cột mốc ngắn giúp bạn dễ dàng kiểm soát tiến độ và giảm bớt áp lực tâm lý hoàn thành trọn vẹn từng bước nhỏ mỗi ngày sẽ tạo ra những bước tiến vững chắc cho cả tháng',
    'duy trì khoảng thời gian làm việc tập trung sâu kết hợp với những phút nghỉ ngơi ngắn giúp não bộ luôn minh mẫn tắt bớt các thông báo không cần thiết trong giờ cao điểm là cách đơn giản để bảo vệ hiệu suất cá nhân',
    'lập danh sách công việc cần làm vào cuối mỗi buổi chiều giúp bạn khởi đầu ngày hôm sau một cách nhẹ nhàng và chủ động hơn khi mọi thứ đã được sắp xếp gọn gàng bạn sẽ không còn cảm giác bị quá tải',
    'biết nói lời từ chối khéo léo với những yêu cầu nằm ngoài kế hoạch giúp bạn bảo vệ quỹ thời gian quý báu của bản thân sự kỷ luật trong từng khung giờ làm việc là chìa khóa tạo nên kết quả vượt mong đợi',

    // 21–25: Kinh doanh và chiến lược
    'hiểu rõ xu hướng thị trường và hành vi người tiêu dùng giúp doanh nghiệp xây dựng chiến lược tiếp cận đúng đắn mọi kế hoạch kinh doanh bền vững đều cần dựa trên số liệu thực tế thay vì chỉ dựa vào cảm tính',
    'xây dựng mối quan hệ hợp tác lâu dài với đối tác luôn mang lại giá trị lớn hơn nhiều so với lợi ích ngắn hạn sự uy tín trong cam kết chất lượng và tiến độ giao hàng chính là lợi thế cạnh tranh mạnh mẽ nhất',
    'tối ưu hóa chi phí vận hành song song với việc nâng cao trải nghiệm sử dụng giúp sản phẩm giữ được sức hút trên thị trường doanh nghiệp biết lắng nghe phản hồi sẽ luôn tìm thấy cơ hội cải tiến kịp thời',
    'thương hiệu vững mạnh được tạo nên từ chất lượng dịch vụ ổn định và lời hứa luôn được thực hiện trọn vẹn qua từng năm tháng khách hàng sẽ tự động giới thiệu sản phẩm tốt đến với những người xung quanh họ',
    'đánh giá hiệu quả chiến dịch định kỳ giúp đội ngũ kinh doanh nhận diện rõ kênh tiếp cận nào đang mang lại giá trị cao nhất từ đó phân bổ nguồn lực hợp lý để đạt mục tiêu tăng trưởng bền vững',

    // 26–30: Công nghệ và chuyển đổi số
    'chuyển đổi số giúp doanh nghiệp tự động hóa các tác vụ lặp lại và giảm thiểu sai sót trong quá trình nhập liệu thủ công nhờ vậy đội ngũ nhân sự có thêm thời gian để tập trung vào những công việc sáng tạo hơn',
    'bảo mật thông tin là yếu tố sống còn đối với mọi hệ thống công nghệ hiện đại trong môi trường kết nối trực tuyến thói quen sử dụng mật khẩu mạnh và kiểm tra kỹ liên kết trước khi truy cập giúp phòng ngừa nhiều rủi ro',
    'thành thạo kỹ năng gõ phím nhanh và chính xác là nền tảng hỗ trợ đắc lực cho mọi công việc văn phòng lẫn lập trình khi ngón tay di chuyển tự nhiên trên bàn phím dòng suy nghĩ của bạn sẽ được ghi lại liền mạch',
    'lưu trữ dữ liệu trên nền tảng đám mây cho phép nhân viên truy cập tài liệu an toàn từ bất kỳ đâu trong những chuyến công tác xa việc sao lưu định kỳ giúp doanh nghiệp luôn an tâm trước mọi sự cố phần cứng',
    'giao diện phần mềm đơn giản và trực quan giúp người dùng mới làm quen nhanh chóng mà không cần mất nhiều thời gian đào tạo công nghệ tốt nhất luôn phục vụ con người một cách nhẹ nhàng và hiệu quả',
  ].map((text) => text.toLocaleLowerCase('vi').normalize('NFC')),

  en: [
    'ontop builds reliable digital workflows where speed clarity and accuracy empower every team member to deliver great work clear written communication keeps projects moving smoothly across departments without unnecessary delays',
    'consistent keyboard fluency improves communication velocity and reduces friction across internal engineering and operations teams when typing feels effortless your mind stays focused on solving meaningful problems every single day',
    'great software products emerge from disciplined execution thoughtful design and continuous attention to detail every small improvement in daily workflow compounds into measurable productivity gains over months and years',
    'accurate typing is not just about moving your fingers faster across the keyboard it is about building steady rhythm minimizing avoidable corrections and expressing complex ideas with confidence and precision',
    'modern remote teams depend on concise documentation and timely updates to stay aligned across different time zones writing clean notes during meetings saves hours of follow up questions later in the week',
    'developing proper posture and keeping your fingers anchored on the home row creates lasting comfort during long work sessions focus on accuracy first because steady precision naturally unlocks higher speed',
    'active listening during client calls helps support specialists uncover the root cause of an issue within minutes responding with empathy and clear next steps builds lasting customer trust across every region',
    'effective time management starts with identifying the two or three outcomes that truly matter before opening your inbox protecting uninterrupted blocks on your calendar leads to deeper and higher quality output',
    'strong workplace culture encourages open feedback without blame when unexpected mistakes occur teams that treat errors as learning opportunities adapt much faster to changing market demands and customer expectations',
    'clean workspace design removes visual clutter so your attention remains anchored on the task right in front of you simplicity in daily tools often leads directly to greater clarity in thought and execution',
  ].map((text) => text.toLowerCase().normalize('NFC')),
};

export function getStoredPassageIndex(language: Language): number | null {
  try {
    const raw = window.localStorage.getItem(LAST_PASSAGE_STORAGE_KEY[language]);
    if (raw === null) return null;
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed < 0 || parsed >= PASSAGES[language].length) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredPassageIndex(language: Language, index: number): void {
  try {
    window.localStorage.setItem(LAST_PASSAGE_STORAGE_KEY[language], String(index));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function pickNextPassageIndex(
  language: Language,
  excludeIndex?: number | null
): number {
  const list = PASSAGES[language];
  if (list.length <= 1) return 0;

  const excluded =
    excludeIndex !== undefined && excludeIndex !== null
      ? excludeIndex
      : getStoredPassageIndex(language);

  const candidates: number[] = [];
  for (let i = 0; i < list.length; i++) {
    if (i !== excluded) {
      candidates.push(i);
    }
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  return chosen;
}
