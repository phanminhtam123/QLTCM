import { RecordItem } from '../types';
import { pad } from './modules';

export interface MinutesTemplateItem {
  order: number;
  month: number; // 9..12 or 1..5
  period: 1 | 2;
  hk: 'Học kỳ I' | 'Học kỳ II';
  title: string;
  nd1: string;
  nd2: string;
  nd3: string;
  kl: string;
  absentCount: number;
  absentReason: string;
  sampleLinkNote?: string;
}

export const ACADEMIC_YEAR_MINUTES_TEMPLATES: MinutesTemplateItem[] = [
  // THÁNG 9
  {
    order: 1,
    month: 9,
    period: 1,
    hk: 'Học kỳ I',
    title: 'Họp đầu năm: Triển khai nhiệm vụ năm học & phân công chuyên môn',
    nd1: 'Rà soát kết quả chuyên môn năm học trước; đánh giá thuận lợi, khó khăn về đội ngũ và cơ sở vật chất dạy học.',
    nd2: 'Phổ biến công văn hướng dẫn thực hiện nhiệm vụ năm học; thống nhất phân công lớp dạy, công tác kiêm nhiệm, lịch bồi dưỡng HSG và quy chế hồ sơ tổ.',
    nd3: 'Các thành viên thống nhất chỉ tiêu chất lượng từng khối lớp, đề xuất tăng cường học liệu số và phân công giáo viên phụ trách phòng bộ môn.',
    kl: 'Thống nhất 100% phân công giảng dạy và kiêm nhiệm. Giao các thành viên nộp kế hoạch giáo dục cá nhân và kế hoạch bài dạy tuần 1–4 đúng hạn.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 2,
    month: 9,
    period: 2,
    hk: 'Học kỳ I',
    title: 'Xây dựng kế hoạch giáo dục tổ & thống nhất kiểm tra thường xuyên',
    nd1: 'Kiểm tra tiến độ thực hiện chương trình 2 tuần đầu năm học và nề nếp học tập của học sinh các lớp.',
    nd2: 'Thông qua dự thảo Kế hoạch hoạt động chuyên môn năm học; thống nhất cấu trúc, hình thức và số lượng đầu điểm kiểm tra thường xuyên (KTTX) HK I.',
    nd3: 'Góp ý về phân phối chương trình điều chỉnh cho phù hợp năng lực học sinh khối 10; đề xuất tổ chức câu lạc bộ học thuật.',
    kl: 'Hoàn thiện Kế hoạch chuyên môn trình Ban Giám hiệu phê duyệt. Các giáo viên hoàn thành KTTX lần 1 trước tuần 6 và cập nhật minh chứng.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  // THÁNG 10
  {
    order: 3,
    month: 10,
    period: 1,
    hk: 'Học kỳ I',
    title: 'Sinh hoạt chuyên đề: Đổi mới phương pháp dạy học theo năng lực',
    nd1: 'Đánh giá kết quả thực hiện chương trình tháng 9, tình hình dự giờ thăm lớp và công tác chủ nhiệm/kiêm nhiệm.',
    nd2: 'Triển khai chuyên đề sinh hoạt chuyên môn theo nghiên cứu bài học; phân tích tiết dạy minh họa và thống nhất tiêu chí đánh giá học sinh.',
    nd3: 'Thảo luận giải pháp ứng dụng CNTT, bài tập tương tác số và kỹ thuật dạy học tích cực giúp tăng sự chủ động của học sinh.',
    kl: 'Mỗi nhóm chuyên môn đăng ký ít nhất 01 bài học nghiên cứu và hoàn thiện phiếu dự giờ góp ý theo tinh thần xây dựng.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 4,
    month: 10,
    period: 2,
    hk: 'Học kỳ I',
    title: 'Xây dựng ma trận, đặc tả & phản biện đề kiểm tra giữa kỳ I',
    nd1: 'Rà soát tiến độ dạy học, tình hình cập nhật điểm KTTX và hỗ trợ nhóm học sinh còn yếu.',
    nd2: 'Thống nhất ma trận, bản đặc tả và cấu trúc đề kiểm tra giữa kỳ I (KTGK I) theo đúng yêu cầu cần đạt; phân công ra đề và phản biện.',
    nd3: 'Đóng góp ý kiến điều chỉnh mức độ nhận biết – thông hiểu – vận dụng để đảm bảo tính phân hóa hợp lý giữa các khối lớp.',
    kl: 'Hoàn tất bộ đề chính thức, đề dự phòng và hướng dẫn chấm KTGK I nộp Tổ trưởng duyệt trước ngày kiểm tra 07 ngày.',
    absentCount: 1,
    absentReason: '01 đ/c đi công tác tập huấn chuyên môn (có phép)',
  },
  // THÁNG 11
  {
    order: 5,
    month: 11,
    period: 1,
    hk: 'Học kỳ I',
    title: 'Phân tích kết quả KTGK I & kế hoạch thao giảng chào mừng 20/11',
    nd1: 'Tổng hợp thống kê điểm kiểm tra giữa kỳ I theo từng lớp, từng giáo viên; so sánh với chỉ tiêu đầu năm.',
    nd2: 'Phát động đợt thao giảng, dự giờ chào mừng ngày Nhà giáo Việt Nam 20/11; rà soát kế hoạch bồi dưỡng HSG và phụ đạo học sinh chưa đạt.',
    nd3: 'Đề xuất phân nhóm học sinh cần hỗ trợ riêng sau KTGK I; chia sẻ kinh nghiệm ôn tập trọng tâm và chấm trả bài.',
    kl: 'Các lớp có tỉ lệ đạt dưới chỉ tiêu xây dựng biện pháp phụ đạo cụ thể. Hoàn thành lịch thao giảng trong nửa đầu tháng 11.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 6,
    month: 11,
    period: 2,
    hk: 'Học kỳ I',
    title: 'Đánh giá đợt thao giảng 20/11 & kiểm tra hồ sơ chuyên môn giữa kỳ',
    nd1: 'Tổng kết các tiết dự giờ, thao giảng đợt 20/11; nhận xét ưu điểm và những nội dung cần rút kinh nghiệm.',
    nd2: 'Rà soát tiến độ thực hiện hồ sơ sổ sách, kế hoạch bài dạy, biên bản và minh chứng cập nhật trên hệ thống.',
    nd3: 'Thảo luận định hướng viết sáng kiến kinh nghiệm (SKKN) và chuyên đề năm học của các thành viên trong tổ.',
    kl: 'Biểu dương các giáo viên có tiết dạy xếp loại Giỏi. Các thành viên đăng ký tên đề tài sáng kiến/chuyên đề trước đầu tháng 12.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  // THÁNG 12
  {
    order: 7,
    month: 12,
    period: 1,
    hk: 'Học kỳ I',
    title: 'Thống nhất ôn tập & duyệt đề kiểm tra cuối kỳ I (KTCK I)',
    nd1: 'Đánh giá tiến độ kết thúc chương trình học kỳ I và chất lượng phụ đạo học sinh yếu.',
    nd2: 'Xây dựng đề cương ôn tập cuối kỳ I; phân công biên soạn ma trận, đặc tả, đề kiểm tra cuối kỳ I và kiểm tra chéo đáp án.',
    nd3: 'Thảo luận quy trình coi kiểm tra, chấm chung thống nhất biểu điểm và đảm bảo bảo mật đề thi.',
    kl: 'Nộp toàn bộ đề cương ôn tập, ma trận và đề gốc KTCK I về Tổ trưởng rà soát và trình Ban Giám hiệu phê duyệt đúng tiến độ.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 8,
    month: 12,
    period: 2,
    hk: 'Học kỳ I',
    title: 'Rà soát coi chấm KTCK I & chuẩn bị sơ kết học kỳ I',
    nd1: 'Đánh giá công tác tổ chức kiểm tra cuối kỳ I, tiến độ chấm bài, nhập điểm và phản hồi học sinh.',
    nd2: 'Hướng dẫn thống kê kết quả chuyên môn học kỳ I (Giỏi, Khá, TB, Yếu, Kém) và hoàn thiện hồ sơ minh chứng HK I.',
    nd3: 'Góp ý báo cáo sơ kết chuyên môn tổ, nêu rõ bài học kinh nghiệm và các điều chỉnh cần thiết cho học kỳ II.',
    kl: '100% giáo viên hoàn tất vào điểm, đối chiếu kết quả chuyên môn và nộp minh chứng HK I trước khi nghỉ Tết Dương lịch.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  // THÁNG 1
  {
    order: 9,
    month: 1,
    period: 1,
    hk: 'Học kỳ I',
    title: 'Sơ kết chuyên môn học kỳ I & triển khai kế hoạch học kỳ II',
    nd1: 'Báo cáo tổng kết kết quả giảng dạy, dự giờ, kiêm nhiệm, điểm kiểm tra và đánh giá xếp loại cuối HK I.',
    nd2: 'Triển khai kế hoạch chuyên môn, thời khóa biểu và phân công nhiệm vụ học kỳ II; quán triệt tiến độ chương trình từ tuần 19.',
    nd3: 'Các giáo viên phân tích nguyên nhân điểm thấp ở một số lớp và thống nhất biện pháp nâng cao chất lượng HK II.',
    kl: 'Hoàn thiện báo cáo sơ kết HK I gửi Ban Giám hiệu. Bắt đầu thực hiện nghiêm túc chương trình học kỳ II đúng phân phối.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 10,
    month: 1,
    period: 2,
    hk: 'Học kỳ II',
    title: 'Kiểm tra nề nếp dạy học đầu HK II & kế hoạch ôn tập học kỳ II',
    nd1: 'Rà soát tình hình dạy học các tuần đầu học kỳ II, việc thực hiện KTTX đầu kỳ và công tác phụ đạo.',
    nd2: 'Triển khai kế hoạch bồi dưỡng HSG cấp trường/tỉnh và rà soát tiến độ thực hiện sáng kiến kinh nghiệm đợt 1.',
    nd3: 'Thảo luận giải pháp duy trì nề nếp học tập của học sinh trước và sau kỳ nghỉ Tết Nguyên đán.',
    kl: 'Đảm bảo dạy đủ, đúng tiết trước kỳ nghỉ; các giáo viên hướng dẫn bài tập ôn luyện vừa sức cho học sinh trong dịp Tết.',
    absentCount: 1,
    absentReason: '01 đ/c nghỉ phép việc gia đình (đã báo cáo)',
  },
  // THÁNG 2
  {
    order: 11,
    month: 2,
    period: 1,
    hk: 'Học kỳ II',
    title: 'Ổn định nề nếp sau Tết & sinh hoạt chuyên đề ứng dụng học liệu số',
    nd1: 'Đánh giá sĩ số, tinh thần học tập của học sinh và tiến độ giảng dạy ngay sau kỳ nghỉ Tết Nguyên đán.',
    nd2: 'Sinh hoạt chuyên đề về khai thác học liệu số, ngân hàng câu hỏi trực tuyến và thiết kế bài giảng e-learning.',
    nd3: 'Chia sẻ các công cụ chấm bài nhanh, trực quan hóa kiến thức và cách giao bài tập phân hóa theo nhóm năng lực.',
    kl: 'Khuyến khích mỗi thành viên xây dựng ít nhất 01 bài giảng số/ngân hàng câu hỏi dùng chung lưu trong kho minh chứng của tổ.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 12,
    month: 2,
    period: 2,
    hk: 'Học kỳ II',
    title: 'Rà soát KTTX HK II & thống nhất kế hoạch kiểm tra giữa kỳ II',
    nd1: 'Kiểm tra tiến độ nhập điểm KTTX HK II, hồ sơ dự giờ và tiến độ nghiên cứu sáng kiến của giáo viên.',
    nd2: 'Thống nhất lịch kiểm tra, cấu trúc ma trận, đặc tả đề KTGK II và phân công giáo viên ra đề – phản biện.',
    nd3: 'Thảo luận tăng cường bài tập vận dụng gắn thực tiễn và kế hoạch ôn tập cho khối 12 chuẩn bị thi tốt nghiệp.',
    kl: 'Hoàn thiện bộ đề KTGK II nộp Tổ trưởng thẩm định đúng hạn; cập nhật đầy đủ bảng điểm và minh chứng lên hệ thống.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  // THÁNG 3
  {
    order: 13,
    month: 3,
    period: 1,
    hk: 'Học kỳ II',
    title: 'Thao giảng tháng Thanh niên & hoàn thiện đề cương KTGK II',
    nd1: 'Đánh giá kết quả thực hiện chuyên môn tháng 2 và công tác bồi dưỡng đội tuyển HSG.',
    nd2: 'Triển khai lịch thao giảng, dự giờ chào mừng tháng Thanh niên 26/3; rà soát lần cuối bộ đề kiểm tra giữa kỳ II.',
    nd3: 'Đóng góp ý kiến về cách tổ chức hoạt động trải nghiệm STEM và câu lạc bộ học tập trong tháng 3.',
    kl: 'Hoàn thành kế hoạch thao giảng đúng tiến độ; đảm bảo 100% lớp được ôn tập hệ thống trước kỳ KTGK II.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 14,
    month: 3,
    period: 2,
    hk: 'Học kỳ II',
    title: 'Phân tích kết quả KTGK II & góp ý bản thảo sáng kiến kinh nghiệm',
    nd1: 'Tổng hợp và phân tích chất lượng điểm KTGK II theo từng khối, từng lớp; so sánh với HK I.',
    nd2: 'Nghe trình bày tóm tắt, góp ý hoàn thiện bản thảo sáng kiến kinh nghiệm / chuyên đề cấp trường năm học.',
    nd3: 'Nhận xét tính mới, khả năng áp dụng thực tế và cách trình bày số liệu minh chứng của từng đề tài.',
    kl: 'Các tác giả tiếp thu ý kiến, chỉnh sửa hoàn chỉnh hồ sơ sáng kiến nộp đúng hạn. Tăng cường phụ đạo học sinh còn yếu trước cuối kỳ.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  // THÁNG 4
  {
    order: 15,
    month: 4,
    period: 1,
    hk: 'Học kỳ II',
    title: 'Rà soát hoàn thành chương trình & tăng tốc ôn thi cuối cấp',
    nd1: 'Kiểm tra tiến độ thực hiện chương trình ở các khối lớp, đặc biệt là khối 12 và khối lớp chuyển cấp.',
    nd2: 'Triển khai kế hoạch ôn tập cuối năm, phân hóa nhóm học sinh và xây dựng đề tham khảo bám sát cấu trúc đề thi.',
    nd3: 'Trao đổi phương pháp hỗ trợ tâm lý, kỹ năng phân bổ thời gian làm bài cho học sinh cuối cấp.',
    kl: 'Thống nhất lịch ôn tập tăng cường, đảm bảo kết thúc chương trình đúng khung kế hoạch thời gian năm học.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 16,
    month: 4,
    period: 2,
    hk: 'Học kỳ II',
    title: 'Duyệt đề kiểm tra cuối kỳ II & kiểm tra hồ sơ minh chứng toàn năm',
    nd1: 'Rà soát số lượng đầu điểm KTTX HK II, sổ dự giờ, biên bản họp tổ và minh chứng đã đính kèm trong năm.',
    nd2: 'Phản biện, thống nhất và duyệt bộ đề chính thức, đề dự phòng và hướng dẫn chấm KTCK II.',
    nd3: 'Thảo luận các mục minh chứng còn thiếu cần bổ sung trước đợt kiểm tra hồ sơ chuyên môn cuối năm.',
    kl: 'Hoàn tất duyệt đề KTCK II; từng thành viên tự rà soát và bổ sung đầy đủ minh chứng cá nhân trước tuần 34.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  // THÁNG 5
  {
    order: 17,
    month: 5,
    period: 1,
    hk: 'Học kỳ II',
    title: 'Tổng hợp kết quả KTCK II & hoàn tất đánh giá xếp loại học sinh',
    nd1: 'Đánh giá công tác coi chấm kiểm tra cuối kỳ II, tiến độ nhập điểm và kiểm tra chéo kết quả môn học.',
    nd2: 'Tổng hợp số liệu chất lượng chuyên môn HK II và cả năm học (tỉ lệ Giỏi, Khá, TB, Yếu, Kém) theo từng lớp.',
    nd3: 'Thống nhất kế hoạch ôn tập thi lại (nếu có) và lịch bàn giao hồ sơ cuối năm cho nhà trường.',
    kl: '100% giáo viên hoàn thiện sổ điểm, nhận xét học bạ và báo cáo kết quả chuyên môn cá nhân đúng thời hạn quy định.',
    absentCount: 0,
    absentReason: 'Không có',
  },
  {
    order: 18,
    month: 5,
    period: 2,
    hk: 'Học kỳ II',
    title: 'Tổng kết công tác chuyên môn năm học & đề xuất thi đua, khen thưởng',
    nd1: 'Báo cáo tổng kết hoạt động của tổ chuyên môn cả năm học: giảng dạy, dự giờ, sáng kiến, kiêm nhiệm, hành chính và lưu trữ minh chứng.',
    nd2: 'Bình xét thi đua, đánh giá xếp loại chuẩn nghề nghiệp giáo viên, đề xuất danh hiệu và khen thưởng cuối năm.',
    nd3: 'Đóng góp ý kiến dự kiến phân công giảng dạy, bồi dưỡng hè và định hướng kế hoạch năm học mới.',
    kl: 'Hoàn thiện toàn bộ biên bản họp tổ (18/18 kỳ), báo cáo tổng kết và bộ hồ sơ minh chứng lưu trữ đầy đủ theo quy định.',
    absentCount: 0,
    absentReason: 'Không có',
  },
];

/**
 * Finds the N-th occurrence of a specific weekday (0=Sun..6=Sat) in a given month/year.
 */
function getNthWeekday(year: number, month1Based: number, weekday: number, nth: number): Date {
  const first = new Date(year, month1Based - 1, 1);
  const diff = (weekday - first.getDay() + 7) % 7;
  const day = 1 + diff + (nth - 1) * 7;
  return new Date(year, month1Based - 1, day);
}

export function formatIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export interface BatchMinutesConfig {
  startYear: number; // e.g., 2026 -> 2026-2027
  chutri: string;
  thuky: string;
  tong: number;
  diaDiem: string;
  gio: string;
  hinhThuc: 'Trực tiếp' | 'Trực tuyến' | 'Kết hợp';
  prefix: string; // e.g., 'BB-TCM'
  status: 'Đã ký duyệt' | 'Chờ ký' | 'Dự thảo';
  weekday: number; // 4 = Thứ 5, 5 = Thứ 6, 6 = Thứ 7
}

export interface PlannedMinutesEntry {
  so: string;
  ngay: string;
  month: number;
  period: 1 | 2;
  year: number;
  hk: 'Học kỳ I' | 'Học kỳ II';
  template: MinutesTemplateItem;
}

export function buildPlannedMinutesList(config: BatchMinutesConfig): PlannedMinutesEntry[] {
  return ACADEMIC_YEAR_MINUTES_TEMPLATES.map((tpl) => {
    const year = tpl.month >= 9 ? config.startYear : config.startYear + 1;
    // Period 1: 1st occurrence (except Sep -> 1st, normal months -> 1st)
    // Period 2: 3rd occurrence of the chosen weekday
    const nth = tpl.period === 1 ? 1 : 3;
    const d = getNthWeekday(year, tpl.month, config.weekday, nth);
    const so = `${pad(tpl.order)}/${config.prefix.trim() || 'BB-TCM'}`;
    return {
      so,
      ngay: formatIsoDate(d),
      month: tpl.month,
      period: tpl.period,
      year,
      hk: tpl.hk,
      template: tpl,
    };
  });
}

export function generateBatchMinutesRecords(
  config: BatchMinutesConfig,
  ownerName: string,
  existingNumbers?: Set<string>
): RecordItem[] {
  const plan = buildPlannedMinutesList(config);
  const now = Date.now();
  const records: RecordItem[] = [];

  for (const item of plan) {
    if (existingNumbers?.has(item.so.toLowerCase())) continue;

    const abs = Math.min(Math.max(0, config.tong - 1), item.template.absentCount);
    const co = Math.max(1, config.tong - abs);

    records.push({
      id: `bb_${config.startYear}_${pad(item.template.order)}_${now.toString(36)}`,
      // Preserve chronological sort order (newest on top when sorted desc by ts)
      ts: now + item.template.order * 1000,
      owner: ownerName || config.thuky,
      ky: `T${item.month}/L${item.period}`,
      so: item.so,
      ngay: item.ngay,
      ten: item.template.title,
      gio: config.gio,
      dd: config.diaDiem,
      ht: config.hinhThuc,
      hk: item.hk,
      chutri: config.chutri,
      thuky: config.thuky,
      tong: String(config.tong),
      co: String(co),
      vang: String(abs),
      lydo: abs > 0 ? item.template.absentReason : 'Không có',
      nd1: item.template.nd1,
      nd2: item.template.nd2,
      nd3: item.template.nd3,
      kl: item.template.kl,
      tt: config.status,
      attachments: [],
    });
  }

  return records;
}
