import type { Language } from '../types/typing';

const LAST_PASSAGE_STORAGE_KEY: Record<Language, string> = {
  vi: 'ontop-last-passage-vi',
  en: 'ontop-last-passage-en',
};

export const PASSAGES: Record<Language, readonly string[]> = {
  vi: [
    // 1. Văn hóa doanh nghiệp ONTOP
    'Tập đoàn ONTOP hướng tới môi trường làm việc minh bạch, tốc độ và chuẩn xác trong từng quy trình vận hành số hóa. Mỗi thành viên luôn chủ động phối hợp để mang lại giá trị thiết thực cho khách hàng và đối tác.',
    'Văn hóa doanh nghiệp tại ONTOP đề cao tinh thần trách nhiệm cá nhân gắn liền với mục tiêu chung của tập thể. Khi mọi người sẵn sàng chia sẻ kinh nghiệm và hỗ trợ lẫn nhau, hiệu quả công việc sẽ tăng lên rõ rệt.',
    'Sự tin tưởng và tôn trọng là nền tảng giúp đội ngũ ONTOP duy trì động lực sáng tạo mỗi ngày. Chúng tôi khuyến khích việc đặt câu hỏi thẳng thắn để tìm ra giải pháp tối ưu nhất cho từng bài toán thực tế.',

    // 2. Kỹ năng giao tiếp khách hàng
    'Lắng nghe chủ động là bước đầu tiên giúp nhân viên tư vấn thấu hiểu trọn vẹn nhu cầu của khách hàng. Một câu hỏi đúng trọng tâm sẽ giúp cuộc trao đổi trở nên ngắn gọn, thân thiện và đi thẳng vào giải pháp.',
    'Khi phản hồi yêu cầu qua thư điện tử hoặc tin nhắn, ngôn từ lịch sự và cấu trúc rõ ràng luôn tạo ấn tượng chuyên nghiệp. Hãy tóm tắt lại những điểm đã thống nhất để khách hàng dễ dàng theo dõi tiến độ xử lý.',
    'Trong các tình huống phát sinh sự cố, giữ thái độ bình tĩnh và cung cấp thông tin minh bạch sẽ giúp củng cố niềm tin nơi khách hàng. Việc đưa ra phương án khắc phục kèm thời gian dự kiến cụ thể thể hiện sự tận tâm.',

    // 3. Quy trình làm việc nhóm
    'Một quy trình làm việc nhóm hiệu quả bắt đầu từ việc phân công vai trò và trách nhiệm rõ ràng cho từng thành viên. Khi ai cũng nắm vững đầu việc của mình, cả nhóm sẽ tránh được sự chồng chéo không đáng có.',
    'Những buổi họp ngắn đầu ngày giúp các thành viên nhanh chóng cập nhật tiến độ và tháo gỡ vướng mắc kịp thời. Việc ghi chú lại các quyết định quan trọng ngay sau cuộc họp giúp mọi người thống nhất hành động.',
    'Phối hợp nhịp nhàng giữa các phòng ban đòi hỏi tài liệu bàn giao phải đầy đủ, chính xác và đúng thời hạn. Một hệ thống lưu trữ chung được sắp xếp khoa học sẽ tiết kiệm rất nhiều thời gian tìm kiếm thông tin.',

    // 4. Quản lý thời gian
    'Quản lý thời gian thông minh không phải là cố gắng làm thật nhiều việc cùng một lúc mà là biết chọn đúng việc quan trọng nhất để ưu tiên. Hãy bắt đầu buổi sáng bằng nhiệm vụ đòi hỏi sự tập trung cao nhất.',
    'Chia nhỏ các dự án lớn thành từng cột mốc ngắn giúp bạn dễ dàng kiểm soát tiến độ và giảm bớt áp lực tâm lý. Hoàn thành trọn vẹn từng bước nhỏ mỗi ngày sẽ tạo ra những bước tiến vững chắc cho cả tháng.',
    'Duy trì khoảng thời gian làm việc tập trung sâu kết hợp với những phút nghỉ ngơi ngắn giúp não bộ luôn minh mẫn. Tắt bớt các thông báo không cần thiết trong giờ cao điểm là cách đơn giản để bảo vệ hiệu suất cá nhân.',

    // 5. Kinh doanh
    'Hiểu rõ xu hướng thị trường và hành vi người tiêu dùng giúp doanh nghiệp xây dựng chiến lược tiếp cận đúng đắn. Mọi kế hoạch kinh doanh bền vững đều cần dựa trên số liệu thực tế thay vì chỉ dựa vào cảm tính.',
    'Xây dựng mối quan hệ hợp tác lâu dài với đối tác luôn mang lại giá trị lớn hơn nhiều so với lợi ích ngắn hạn. Sự uy tín trong cam kết chất lượng và tiến độ giao hàng chính là lợi thế cạnh tranh mạnh mẽ nhất.',
    'Tối ưu hóa chi phí vận hành song song với việc nâng cao trải nghiệm sử dụng giúp sản phẩm giữ được sức hút trên thị trường. Doanh nghiệp biết lắng nghe phản hồi sẽ luôn tìm thấy cơ hội cải tiến kịp thời.',

    // 6. Công nghệ
    'Chuyển đổi số giúp doanh nghiệp tự động hóa các tác vụ lặp lại và giảm thiểu sai sót trong quá trình nhập liệu thủ công. Nhờ vậy, đội ngũ nhân sự có thêm thời gian để tập trung vào những công việc sáng tạo hơn.',
    'Bảo mật thông tin là yếu tố sống còn đối với mọi hệ thống công nghệ hiện đại trong môi trường kết nối trực tuyến. Thói quen sử dụng mật khẩu mạnh và kiểm tra kỹ liên kết trước khi truy cập giúp phòng ngừa nhiều rủi ro.',
    'Thành thạo kỹ năng gõ phím nhanh và chính xác là nền tảng hỗ trợ đắc lực cho mọi công việc văn phòng lẫn lập trình. Khi ngón tay di chuyển tự nhiên trên bàn phím, dòng suy nghĩ của bạn sẽ được ghi lại liền mạch.',
  ].map((text) => text.normalize('NFC')),

  en: [
    'ONTOP builds reliable digital workflows where speed, clarity, and accuracy empower every team member to deliver great work. Clear written communication keeps projects moving smoothly across departments.',
    'Consistent keyboard fluency improves communication velocity and reduces friction across internal engineering and operations teams. When typing feels effortless, your mind stays focused on solving real problems.',
    'Great software products emerge from disciplined execution, thoughtful design, and continuous attention to detail. Every small improvement in daily workflow compounds into measurable productivity gains over time.',
    'Accurate typing is not just about moving your fingers faster across the keyboard. It is about building steady rhythm, minimizing avoidable corrections, and expressing complex ideas with confidence.',
    'Modern remote teams depend on concise documentation and timely updates to stay aligned across time zones. Writing clean notes during meetings saves hours of follow-up questions later in the week.',
    'Developing proper posture and keeping your fingers anchored on the home row creates lasting comfort during long work sessions. Focus on accuracy first, because steady precision naturally unlocks higher speed.',
    'High-performing organizations turn complex operational challenges into repeatable systems that anyone on the team can follow. Reliable tools and transparent metrics give leaders the clarity needed for smart decisions.',
    'Strong analytical thinking paired with swift written expression helps professionals turn raw data into actionable insights. Taking a brief moment to review key figures ensures every report remains trustworthy.',
    'Daily practice builds muscle memory so common words and punctuation flow without conscious hesitation. Even ten minutes of focused typing exercise each morning can sharpen your focus for the entire day.',
    'Seamless collaboration thrives when every team member respects deadlines and documents decisions clearly. Simple checklists and well-structured summaries keep complex launches calm and predictable.',
    'Technology serves people best when interfaces remain uncluttered, responsive, and intuitive under pressure. Thoughtful ergonomics allow users to accomplish more work with noticeably less mental fatigue.',
    'Attention to craft transforms routine tasks into opportunities for continuous improvement. By measuring progress honestly and refining weak spots, any dedicated learner can reach remarkable fluency.',
    'Active listening during client calls helps support specialists uncover the root cause of an issue within minutes. Responding with empathy and clear next steps builds lasting customer trust.',
    'Effective time management starts with identifying the two or three outcomes that truly matter before opening your inbox. Protecting uninterrupted blocks on your calendar leads to deeper, higher-quality output.',
    'Breaking ambitious goals into weekly milestones makes large projects feel manageable and transparent. Celebrating steady progress keeps team morale high even during demanding delivery cycles.',
    'Clear subject lines and concise bullet points make internal emails much easier to read on busy mornings. Putting the key request in the first sentence respects everyone else on the thread.',
    'Automated testing and continuous integration catch subtle bugs long before new features reach production users. Investing early in code quality saves countless hours of emergency maintenance later.',
    'Strong workplace culture encourages open feedback without blame when unexpected mistakes occur. Teams that treat errors as learning opportunities adapt much faster to changing market demands.',
    'Digital security begins with everyday habits such as locking workstations, verifying senders, and updating software promptly. Small precautions across an entire company prevent costly disruptions.',
    'Well-organized shared folders and consistent file naming rules help new hires find essential resources on their first day. Good information architecture quietly supports every department.',
    'Customer feedback offers the clearest roadmap for deciding which product enhancements deserve priority next quarter. Listening closely to real users prevents teams from building features nobody needs.',
    'Short daily standups keep everyone informed about current priorities and potential blockers without dragging on. Respecting meeting end times shows consideration for your teammates and their schedules.',
    'Financial discipline and careful resource planning allow growing companies to invest confidently in long-term innovation. Tracking operational metrics weekly helps spot subtle trends before they become urgent.',
    'Readable code reads like well-written prose, making it straightforward for colleagues to review and extend months later. Choosing clear variable names is one of the highest-return habits in engineering.',
    'Taking brief screen breaks every hour keeps your eyes relaxed and preserves steady concentration throughout the afternoon. Stepping away for water or a quick stretch often sparks fresh ideas.',
    'Reliable backup routines ensure critical business documents stay safe even when hardware fails unexpectedly. Testing recovery steps periodically gives technical teams genuine peace of mind.',
    'Constructive code reviews strengthen both software reliability and shared knowledge across engineering squads. Asking thoughtful questions helps junior and senior developers grow together.',
    'Transparent project dashboards allow stakeholders to check current status without interrupting builders for manual updates. Visibility reduces status meetings and creates more time for creative work.',
    'Learning keyboard shortcuts for common editing actions pairs naturally with fast touch typing to double daily efficiency. Mastering your core tools pays dividends across every future project.',
    'Calm preparation before a product presentation helps speakers deliver their message clearly and handle tough questions with ease. Rehearsing key transitions ensures the story flows smoothly from start to finish.',
    'Sustainable growth balances ambitious sales targets with dependable onboarding and attentive post-sale support. Happy customers frequently become the strongest advocates for any modern brand.',
    'Clean workspace design removes visual clutter so your attention remains anchored on the task right in front of you. Simplicity in tools often leads directly to clarity in thought.',
  ].map((text) => text.normalize('NFC')),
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
