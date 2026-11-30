'use strict';
const languages = {
  'zh-Hant': {
    tw: '台灣', vn: '越南', custom: '自訂收入', month: '／月',
    income: country => country + '月收入',
    customIncome: currency => '自訂月收入（' + currency + '）',
    invalidIncome: '請輸入大於零的月收入。',
    invalidRange: '請確認月收入與金額範圍。',
    invalidPrice: '請輸入零或正數的商品價格。',
    equivalent: country => country + '等值消費',
    compare: (from, to) => '依目前' + from + '收入，比較' + to + '各地的同等負擔金額。',
    ready: '已可離線使用',
    error: '資料或離線快取載入失敗，請連線後重新整理。',
  },
  vi: {
    tw: 'Đài Loan', vn: 'Việt Nam', custom: 'Thu nhập tự nhập', month: '/tháng',
    income: country => 'Thu nhập tháng tại ' + country,
    customIncome: currency => 'Nhập thu nhập tháng (' + currency + ')',
    invalidIncome: 'Hãy nhập thu nhập tháng lớn hơn 0.',
    invalidRange: 'Hãy kiểm tra thu nhập tháng và số tiền.',
    invalidPrice: 'Hãy nhập giá từ 0 trở lên.',
    equivalent: country => 'Mức chi tiêu tương đương tại ' + country,
    compare: (from, to) => 'Dựa trên thu nhập tại ' + from + ', so sánh mức chi tương đương ở các vùng của ' + to + '.',
    ready: 'Đã sẵn sàng sử dụng ngoại tuyến',
    error: 'Không tải được dữ liệu hoặc bộ nhớ đệm. Hãy kết nối mạng và tải lại trang.',
    labels: {
      brandText: 'Sức mua Đài–Việt',
      versionText: 'V1.2',
      pageTitle: 'Công cụ so sánh chi phí sinh hoạt và sức mua Đài Loan – Việt Nam',
      summaryText: 'So sánh gánh nặng chi tiêu qua tỷ lệ của một khoản chi trên thu nhập tháng.',
      reset: '↺ Khôi phục mặc định',
      settingsTitle: 'Thu nhập và chi tiêu',
      directionLabel: 'Chiều quy đổi',
      twDirection: 'Từ Đài Loan sang Việt Nam',
      vnDirection: 'Từ Việt Nam sang Đài Loan',
      priceLabel: 'Giá sản phẩm',
      resultLabel: 'Mức chi có cùng tỷ lệ thu nhập',
      shareLabel: 'Tỷ lệ trên thu nhập tháng',
      factorLabel: 'Hệ số thu nhập',
      basisTitle: 'Thu nhập dùng để tính',
      twSource: 'Nguồn dữ liệu Đài Loan',
      vnSource: 'Nguồn dữ liệu Việt Nam',
      comparisonTitle: 'So sánh theo vùng',
      dataTitle: 'Thông tin dữ liệu',
      dataSummary: 'Đài Loan dùng mức lương tối thiểu tháng theo công bố của Bộ Lao động và trung vị lương thường xuyên năm 2025 của lao động toàn thời gian mang quốc tịch Đài Loan trong ngành công nghiệp và dịch vụ. Số liệu địa phương lấy trung vị tổng lương năm 2024, gồm tiền thưởng, chia cho 12. Các nhóm địa phương dùng trung bình cộng với trọng số bằng nhau. Ba vùng Việt Nam do công cụ quy ước và dùng thu nhập bình quân tháng ước tính của người làm công hưởng lương năm 2024. Thu nhập có thể gồm tiền thưởng, tiền làm thêm giờ và phụ cấp.',
    },
    regions: {
      full: ['Lao động toàn thời gian mang quốc tịch Đài Loan', 'Trung vị lương thường xuyên tháng năm 2025 trong công nghiệp và dịch vụ'],
      minimum: ['Lương tối thiểu theo luật', 'Mức lương tối thiểu tháng do Bộ Lao động công bố, có hiệu lực từ 01/01/2026'],
      'keelung-new-taipei': ['Cơ Long – Tân Bắc', 'Cơ Long và Tân Bắc'],
      taipei: ['Đài Bắc'],
      'tao-chu-miao': ['Đào Viên – Tân Trúc – Miêu Lật', 'Đào Viên, huyện Tân Trúc và Miêu Lật'],
      'hsinchu-city': ['Thành phố Tân Trúc'],
      'chang-tou': ['Đài Trung – Chương Hóa – Nam Đầu', 'Đài Trung, Chương Hóa và Nam Đầu'],
      'nan-gao': ['Đài Nam – Cao Hùng – Bình Đông', 'Đài Nam, Cao Hùng và Bình Đông'],
      'yi-hua-dong': ['Nghi Lan – Hoa Liên – Đài Đông', 'Nghi Lan, Hoa Liên và Đài Đông'],
      'yun-jia': ['Vân Lâm – Gia Nghĩa – Bành Hồ', 'Vân Lâm, huyện Gia Nghĩa, thành phố Gia Nghĩa và Bành Hồ'],
      'zone-1': ['Vùng 1 · TP. Hồ Chí Minh và Hà Nội', 'Toàn bộ TP. Hồ Chí Minh và Hà Nội'],
      'zone-2': ['Vùng 2 · Các đô thị khác', 'Đô thị ngoài TP. Hồ Chí Minh, Hà Nội và Đồng bằng sông Cửu Long'],
      'zone-3': ['Vùng 3 · Nông thôn và Đồng bằng sông Cửu Long', 'Nông thôn ngoài hai thành phố cùng toàn bộ Đồng bằng sông Cửu Long'],
    },
  },
};

function regionLabel(region, language) {
  return languages[language].regions?.[region.id]?.[0] ?? region.name;
}

function regionNote(region, country, language) {
  if (!region) return languages[language].custom;
  if (language !== 'vi') return region.note;
  const detail = languages.vi.regions[region.id][1];
  if (country === 'vn') return detail + ' · Ước tính thu nhập bình quân tháng của người làm công hưởng lương năm 2024';
  if (region.members) return detail + ' · Bình quân các trung vị tổng lương năm 2024, gồm thưởng, chia cho 12';
  return detail ?? 'Trung vị tổng lương năm 2024 của lao động toàn thời gian mang quốc tịch Đài Loan, gồm thưởng, chia cho 12';
}
