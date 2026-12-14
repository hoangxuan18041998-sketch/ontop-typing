import type { Language } from '../types/typing';

export const PASSAGES: Record<Language, readonly string[]> = {
  vi: [
    'Tập đoàn ONTOP hướng tới môi trường làm việc minh bạch, tốc độ và chuẩn xác trong từng quy trình vận hành số hóa. Mỗi thành viên luôn chủ động phối hợp để mang lại giá trị thiết thực cho khách hàng và đối tác.',
    'Kỹ năng soạn thảo văn bản nhanh và chính xác giúp đội ngũ nhân sự nâng cao hiệu suất trao đổi thông tin mỗi ngày. Khi giảm thiểu sai sót từ những dòng chữ đầu tiên, toàn bộ quy trình xử lý công việc trở nên trôi chảy hơn.',
    'Công nghệ hiện đại không chỉ thay đổi cách chúng ta lưu trữ dữ liệu mà còn định hình lại tư duy cộng tác từ xa. Một hệ thống vận hành tốt luôn bắt đầu từ sự kỷ luật, rõ ràng và tinh thần trách nhiệm của từng cá nhân.',
    'Trong kỷ nguyên chuyển đổi số, khả năng truyền đạt ý tưởng mạch lạc qua văn bản là lợi thế cạnh tranh quan trọng. Luyện tập đánh máy đều đặn mỗi ngày giúp phản xạ ngón tay tự nhiên và duy trì sự tập trung cao độ.',
    'Chất lượng sản phẩm được xây dựng từ những chi tiết nhỏ nhất trong quá trình thiết kế và kiểm thử. Đội ngũ kỹ thuật của ONTOP luôn đặt trải nghiệm người dùng làm trọng tâm cho mọi quyết định cải tiến hệ thống.',
    'Quản trị thời gian hiệu quả bắt đầu từ việc sắp xếp thứ tự ưu tiên rõ ràng cho từng đầu việc trong ngày. Khi mọi nhiệm vụ được ghi chú đầy đủ và cập nhật kịp thời, tiến độ chung của cả tập thể sẽ luôn được đảm bảo.',
    'Sự phối hợp nhịp nhàng giữa bộ phận nhân sự, vận hành và công nghệ tạo nên nền tảng phát triển bền vững cho doanh nghiệp. Mỗi cuộc họp ngắn gọn và bản báo cáo súc tích đều góp phần tiết kiệm hàng giờ làm việc quý giá.',
    'Thói quen đặt tay đúng vị trí hàng phím cơ sở giúp người gõ đạt tốc độ ổn định mà không cần nhìn xuống bàn phím. Khi độ chính xác đạt mức cao, tốc độ gõ tự nhiên sẽ tăng lên một cách bền vững theo thời gian.',
    'Dữ liệu chính xác là cơ sở vững chắc cho mọi quyết định chiến lược trong doanh nghiệp hiện đại. Việc nhập liệu cẩn thận và kiểm tra chéo thông tin giúp hạn chế tối đa rủi ro phát sinh trong khâu vận hành thực tế.',
    'Văn hóa học hỏi liên tục khuyến khích mỗi cá nhân không ngừng trau dồi kỹ năng chuyên môn và công cụ làm việc mới. Sự tiến bộ từng ngày của từng nhân sự chính là động lực giúp tập thể bứt phá mạnh mẽ.',
    'Giao tiếp hiệu quả trong môi trường số đòi hỏi thông điệp phải ngắn gọn, lịch sự và đúng trọng tâm vấn đề. Một bức thư điện tử rõ ràng giúp người nhận nắm bắt nhanh yêu cầu và phản hồi kịp thời hơn.',
    'Khi đối mặt với khối lượng thông tin lớn, bình tĩnh phân tích và xử lý từng bước là chìa khóa dẫn tới kết quả tốt. Sự kiên nhẫn kết hợp với kỹ năng thành thạo sẽ biến những công việc phức tạp trở nên nhẹ nhàng.',
  ].map((text) => text.normalize('NFC')),

  en: [
    'ONTOP builds reliable digital workflows where speed, clarity, and accuracy empower every team member to deliver great work. Clear written communication keeps projects moving smoothly across departments without unnecessary delays.',
    'Consistent keyboard fluency improves communication velocity and reduces friction across internal engineering and operations teams. When typing feels effortless, your mind stays focused on solving meaningful problems.',
    'Great software products emerge from disciplined execution, thoughtful design, and continuous attention to detail. Every small improvement in daily workflow compounds into measurable productivity gains over months and years.',
    'Accurate typing is not just about moving your fingers faster across the keyboard. It is about building steady rhythm, minimizing avoidable corrections, and expressing complex ideas with confidence and precision.',
    'Modern remote teams depend on concise documentation and timely updates to stay aligned across time zones. Writing clean notes during meetings saves hours of follow-up questions later in the week.',
    'Developing proper posture and keeping your fingers anchored on the home row creates lasting comfort during long work sessions. Focus on accuracy first, because steady precision naturally unlocks higher speed.',
    'High-performing organizations turn complex operational challenges into repeatable systems that anyone on the team can follow. Reliable tools and transparent metrics give leaders the clarity needed to make timely decisions.',
    'Strong analytical thinking paired with swift written expression helps professionals turn raw data into actionable insights. Taking a brief moment to review key figures ensures every report remains trustworthy.',
    'Daily practice builds muscle memory so common words and punctuation flow without conscious hesitation. Even ten minutes of focused typing exercise each morning can noticeably sharpen your focus for the rest of the day.',
    'Seamless collaboration thrives when every team member respects deadlines and documents decisions clearly. Simple checklists and well-structured summaries keep complex launches calm, predictable, and rewarding.',
    'Technology serves people best when interfaces remain uncluttered, responsive, and intuitive under real-world pressure. Thoughtful ergonomics allow users to accomplish more with less mental fatigue.',
    'Attention to craft transforms routine tasks into opportunities for continuous improvement. By measuring progress honestly and refining weak spots, any dedicated learner can reach remarkable fluency.',
  ].map((text) => text.normalize('NFC')),
};

export function pickNextPassageIndex(
  language: Language,
  currentIndex: number
): number {
  const list = PASSAGES[language];
  if (list.length <= 1) return 0;
  let next = Math.floor(Math.random() * list.length);
  if (next === currentIndex) {
    next = (currentIndex + 1) % list.length;
  }
  return next;
}
