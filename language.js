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
      versionText: 'V1.3',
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
  en: {
    tw: 'Taiwan', vn: 'Vietnam', custom: 'Custom income', month: '/month',
    income: country => 'Monthly income in ' + country,
    customIncome: currency => 'Enter monthly income (' + currency + ')',
    invalidIncome: 'Enter a monthly income greater than zero.',
    invalidRange: 'Check the monthly incomes and price.',
    invalidPrice: 'Enter a price of zero or more.',
    equivalent: country => 'Equivalent spending in ' + country,
    compare: (from, to) => 'Compare equivalent spending across ' + to + ' using your selected income in ' + from + '.',
    ready: 'Ready to use offline',
    error: 'Could not load the data or offline cache. Connect to the internet and reload.',
    labels: {
      brandText: 'Taiwan–Vietnam Purchasing Power',
      versionText: 'V1.3',
      pageTitle: 'Taiwan–Vietnam Cost of Living and Purchasing Power Comparison',
      summaryText: 'Compare spending by how much of a monthly income it takes.',
      reset: '↺ Restore defaults',
      settingsTitle: 'Income and spending',
      directionLabel: 'Conversion direction',
      twDirection: 'Taiwan to Vietnam',
      vnDirection: 'Vietnam to Taiwan',
      priceLabel: 'Item price',
      resultLabel: 'Same share of monthly income',
      shareLabel: 'Share of monthly income',
      factorLabel: 'Income ratio',
      basisTitle: 'Income used in this calculation',
      twSource: 'Taiwan data source',
      vnSource: 'Vietnam data source',
      comparisonTitle: 'Compare regions',
      dataTitle: 'About the data',
      dataSummary: 'Taiwan uses the statutory monthly minimum wage and the 2025 median regular monthly earnings of full-time Taiwanese employees in industry and services. Local figures use the 2024 median annual total earnings, including bonuses, divided by 12. Combined regions give each city or county equal weight. Vietnam uses 2024 estimated average monthly earnings of wage workers for the three regions defined by this tool. Earnings may include bonuses, overtime pay and allowances.',
    },
    regions: {
      full: ['Taiwanese full-time employees nationwide', '2025 median regular monthly earnings in industry and services'],
      minimum: ['Statutory monthly minimum wage', 'Monthly minimum wage announced by Taiwan’s Ministry of Labor, effective January 1, 2026'],
      'keelung-new-taipei': ['Keelung–New Taipei', 'Keelung City and New Taipei City'],
      taipei: ['Taipei City'],
      'tao-chu-miao': ['Taoyuan–Hsinchu–Miaoli', 'Taoyuan City, Hsinchu County and Miaoli County'],
      'hsinchu-city': ['Hsinchu City'],
      'chang-tou': ['Taichung–Changhua–Nantou', 'Taichung City, Changhua County and Nantou County'],
      'nan-gao': ['Tainan–Kaohsiung–Pingtung', 'Tainan City, Kaohsiung City and Pingtung County'],
      'yi-hua-dong': ['Yilan–Hualien–Taitung', 'Yilan, Hualien and Taitung counties'],
      'yun-jia': ['Yunlin–Chiayi–Penghu', 'Yunlin County, Chiayi County, Chiayi City and Penghu County'],
      'zone-1': ['Region 1 · Ho Chi Minh City and Hanoi', 'All of Ho Chi Minh City and Hanoi'],
      'zone-2': ['Region 2 · Other urban areas', 'Urban areas outside Ho Chi Minh City, Hanoi and the Mekong Delta'],
      'zone-3': ['Region 3 · Rural areas and the Mekong Delta', 'Rural areas outside Ho Chi Minh City and Hanoi, plus the entire Mekong Delta'],
    },
    vietnamNote: 'Estimated 2024 average monthly earnings of wage workers',
    groupNote: 'Equal-weight average of 2024 local median annual earnings, including bonuses, divided by 12',
    countyNote: '2024 median annual earnings of full-time Taiwanese employees, including bonuses, divided by 12',
  },
};

function regionLabel(region, language) {
  return languages[language].regions?.[region.id]?.[0] ?? region.name;
}

function regionNote(region, country, language) {
  if (!region) return languages[language].custom;
  if (language === 'zh-Hant') return region.note;
  const copy = languages[language];
  const detail = copy.regions?.[region.id]?.[1];
  if (language === 'en') {
    if (country === 'vn') return detail + ' · ' + copy.vietnamNote;
    if (region.members) return detail + ' · ' + copy.groupNote;
    return detail ?? copy.countyNote;
  }
  if (country === 'vn') return detail + ' · Ước tính thu nhập bình quân tháng của người làm công hưởng lương năm 2024';
  if (region.members) return detail + ' · Bình quân các trung vị tổng lương năm 2024, gồm thưởng, chia cho 12';
  return detail ?? 'Trung vị tổng lương năm 2024 của lao động toàn thời gian mang quốc tịch Đài Loan, gồm thưởng, chia cho 12';
}
