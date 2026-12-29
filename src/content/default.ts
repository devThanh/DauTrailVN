import type { SiteContent } from "@/lib/schema";

export const defaultContent: SiteContent = {
  settings: {
    brandName: "Dấu Trail",
    logoUrl: "/images/dautrail-logo.webp",
    faviconUrl: "/images/dautrail-logo.webp",
    logoHeight: 36,
    showBrandNameWithLogo: true,
    messengerUrl: "https://m.me/100084940614676",
    facebookUrl: "https://www.facebook.com/profile.php?id=100084940614676",
    phone: "",
    zalo: "",
    address: "Việt Nam — Giao hàng toàn quốc",
    fbPixelId: "",
    seo: {
      title: "DautrailVN — Mô hình Route 3D, Tượng VĐV & Kỷ vật Chạy Trail",
      description:
        "Biến file GPX cung đường chạy trail của bạn thành sa bàn địa hình 3D, tượng vận động viên và khung huy chương chế tác thủ công. Nhắn Messenger để tư vấn mẫu.",
      ogImage: "/images/route-model-hero.jpg",
    },
  },
  hero: {
    eyebrow: "Trail Keepsake Studio • Việt Nam",
    title: "BIẾN CUNG ĐƯỜNG CỦA BẠN",
    highlight: "THÀNH KỶ VẬT",
    subtitle:
      "Chế tác mô hình địa hình route 3D từ đúng file GPX giải chạy của bạn, tượng vận động viên chạy trail và kệ trưng bày huy chương. Gửi tên giải qua Messenger để nhận bản xem trước.",
    ctaLabel: "Nhắn Messenger tư vấn",
    secondaryCtaLabel: "Xem bộ sưu tập",
    routeName: "FANSIPAN • 100KM RIDGE",
    stats: [
      { label: "Cự ly", value: "100 km" },
      { label: "Độ cao D+", value: "5.240 m" },
      { label: "Đỉnh cao nhất", value: "3.143 m" },
    ],
  },
  marquee: [
    "Vietnam Mountain Marathon",
    "Vietnam Trail Marathon",
    "Dalat Ultra Trail",
    "Vietnam Jungle Marathon",
    "Ha Giang Trail",
    "Vietnam Highlands Trail",
    "Cuc Phuong Jungle Paths",
    "Yên Tử Ultra Trail",
    "Mù Cang Chải Ultra",
    "Tà Năng — Phan Dũng",
  ],
  categories: [
    {
      id: "route-3d",
      slug: "mo-hinh-route-3d",
      name: "Mô hình route 3D",
      description: "Sa bàn địa hình dựng chuẩn từ file GPX hoặc dữ liệu cao độ thật.",
      specTemplates: ["Kích thước", "Chất liệu địa hình", "Chất liệu đế", "Khắc tên & thành tích"],
      isActive: true,
    },
    {
      id: "tuong-vdv",
      slug: "tuong-van-dong-vien",
      name: "Tượng vận động viên",
      description: "Tượng resin khắc hoạ dáng chạy leo dốc, cầm gậy trail đầy khí chất.",
      specTemplates: ["Chiều cao", "Chất liệu", "Màu hoàn thiện", "Đế trưng bày"],
      isActive: true,
    },
    {
      id: "huy-chuong",
      slug: "ke-khung-huy-chuong",
      name: "Kệ & khung huy chương",
      description: "Gìn giữ bib, huy chương finisher và bản đồ cung đường trên một mảng tường.",
      specTemplates: ["Kích thước", "Chất liệu", "Sức chứa", "Kiểu lắp đặt"],
      isActive: true,
    },
    {
      id: "qua-clb",
      slug: "qua-tang-clb-btc",
      name: "Quà tặng CLB / BTC",
      description: "Đặt số lượng cho câu lạc bộ, giải chạy và lễ trao giải cuối mùa.",
      specTemplates: ["Thành phần hộp", "Số lượng tối thiểu", "In ấn logo", "Thời gian sản xuất"],
      isActive: true,
    },
  ],
  products: [
    {
      id: "sa-ban-de-oc-cho",
      slug: "sa-ban-de-oc-cho",
      categoryId: "route-3d",
      name: "Sa bàn Route 3D — Đế gỗ óc chó",
      description:
        "Tái hiện trọn vẹn từng đường đồng mức, sống núi và tuyến chạy cam nổi bật. Kèm bảng tên đồng khắc tên VĐV, cự ly và thành tích.",
      priceText: "Inbox báo giá",
      badge: "Bán chạy",
      images: ["/images/route-model-hero.jpg", "/images/route-model-closeup.jpg"],
      specs: [
        { label: "Kích thước", value: "20 × 20 cm / 28 × 28 cm" },
        { label: "Chất liệu địa hình", value: "In 3D độ nét cao, phủ sơn nhám" },
        { label: "Chất liệu đế", value: "Gỗ óc chó tự nhiên + bảng đồng" },
        { label: "Khắc tên & thành tích", value: "Miễn phí khắc tên, cự ly, D+, thời gian" },
      ],
      variants: [
        { name: "Size tiêu chuẩn (20×20cm)", priceText: "Inbox báo giá" },
        { name: "Size lớn (28×28cm)", priceText: "Inbox báo giá" },
      ],
      ctaLabel: "",
      status: "active",
      featured: true,
      customFields: {},
    },
    {
      id: "sa-ban-den-led",
      slug: "sa-ban-den-led",
      categoryId: "route-3d",
      name: "Sa bàn Route 3D — Phiên bản đèn LED viền",
      description:
        "Hệ LED ánh vàng hắt âm dưới đế gỗ làm nổi bật từng nếp địa hình vào ban đêm. Lý tưởng đặt bàn làm việc hoặc góc trưng bày.",
      priceText: "Inbox báo giá",
      badge: "Mới",
      images: ["/images/route-model-led.jpg", "/images/route-model-hero.jpg"],
      specs: [
        { label: "Kích thước", value: "25 × 25 cm" },
        { label: "Hệ đèn", value: "LED vàng ấm 3000K, nguồn USB-C" },
        { label: "Chất liệu đế", value: "Gỗ óc chó phay rãnh âm" },
        { label: "Khắc tên & thành tích", value: "Tuỳ chọn bảng tên đồng" },
      ],
      variants: [
        { name: "LED ánh vàng ấm", priceText: "Inbox báo giá" },
        { name: "LED chỉnh độ sáng", priceText: "Inbox báo giá" },
      ],
      ctaLabel: "",
      status: "active",
      featured: true,
      customFields: {},
    },
    {
      id: "tranh-route-treo-tuong",
      slug: "tranh-route-treo-tuong",
      categoryId: "route-3d",
      name: "Bộ tranh Route 3D đóng khung nhôm",
      description:
        "Cặp khung nhôm đen mờ treo tường, phù hợp sưu tập nhiều cự ly hoặc nhiều mùa giải trong cùng một chuỗi Ultra Trail.",
      priceText: "Inbox báo giá",
      badge: "Combo 2 khung",
      images: ["/images/route-model-duo.jpg", "/images/route-model-closeup.jpg"],
      specs: [
        { label: "Kích thước", value: "25 × 30 cm / khung" },
        { label: "Chất liệu khung", value: "Nhôm đen mờ nguyên khối" },
        { label: "Tuyến chạy", value: "Nổi 3D sơn cam hoặc vàng neon" },
      ],
      variants: [
        { name: "1 khung lẻ", priceText: "Inbox báo giá" },
        { name: "Combo 2 khung", priceText: "Inbox báo giá" },
      ],
      ctaLabel: "",
      status: "active",
      featured: false,
      customFields: {},
    },
    {
      id: "tuong-vdv-leo-doc",
      slug: "tuong-vdv-leo-doc",
      categoryId: "tuong-vdv",
      name: "Tượng VĐV Trail — Dáng leo dốc cầm gậy",
      description:
        "Đúc resin phủ màu đồng đen nhám, chi tiết vest nước, gậy trekking và đế đá núi. Có thể khắc tên & BIB trên đế gỗ.",
      priceText: "Inbox báo giá",
      badge: "Thủ công",
      images: ["/images/athlete-statue.jpg"],
      specs: [
        { label: "Chiều cao", value: "18 cm / 24 cm" },
        { label: "Chất liệu", value: "Resin đặc độ phân giải cao" },
        { label: "Màu hoàn thiện", value: "Đồng đen nhám thủ công" },
        { label: "Đế trưng bày", value: "Đế đá địa hình + đế gỗ óc chó" },
      ],
      variants: [
        { name: "Phiên bản Nam", priceText: "Inbox báo giá" },
        { name: "Phiên bản Nữ", priceText: "Inbox báo giá" },
      ],
      ctaLabel: "",
      status: "active",
      featured: true,
      customFields: {},
    },
    {
      id: "khung-huy-chuong-bib",
      slug: "khung-huy-chuong-bib",
      categoryId: "huy-chuong",
      name: "Khung hộp kính huy chương & BIB",
      description:
        "Hộp gỗ sâu lòng bảo vệ huy chương, bib chạy và thẻ bản đồ địa hình gấp gọn. Thiết kế tối giản, tôn mọi sắc màu kỷ vật.",
      priceText: "Inbox báo giá",
      badge: "",
      images: ["/images/medal-frame.jpg"],
      specs: [
        { label: "Kích thước", value: "30 × 30 cm, sâu 4.5 cm" },
        { label: "Chất liệu", value: "Gỗ tự nhiên sơn đen mờ + kính trong" },
        { label: "Sức chứa", value: "1 huy chương + 1 BIB + thẻ bản đồ" },
        { label: "Kiểu lắp đặt", value: "Để bàn hoặc treo tường" },
      ],
      variants: [],
      ctaLabel: "",
      status: "active",
      featured: true,
      customFields: {},
    },
    {
      id: "ke-treo-huy-chuong",
      slug: "ke-treo-huy-chuong",
      categoryId: "huy-chuong",
      name: "Kệ thép treo huy chương tối giản",
      description:
        "Thép sơn tĩnh điện đen mờ gắn tường chắc chắn, giữ gọn gàng 8–20 huy chương finisher theo hàng ngay ngắn.",
      priceText: "Inbox báo giá",
      badge: "",
      images: ["/images/medal-rack.jpg"],
      specs: [
        { label: "Kích thước", value: "Dài 45 cm / 60 cm" },
        { label: "Chất liệu", value: "Thép cắt laser sơn tĩnh điện đen mờ" },
        { label: "Sức chứa", value: "8 – 20 huy chương" },
        { label: "Kiểu lắp đặt", value: "Gắn tường (kèm ốc vít âm)" },
      ],
      variants: [
        { name: "Bản 45cm (8–12 huy chương)", priceText: "Inbox báo giá" },
        { name: "Bản 60cm (14–20 huy chương)", priceText: "Inbox báo giá" },
      ],
      ctaLabel: "",
      status: "active",
      featured: false,
      customFields: {},
    },
    {
      id: "hop-qua-clb-btc",
      slug: "hop-qua-clb-btc",
      categoryId: "qua-clb",
      name: "Hộp quà kỷ niệm cho CLB & Ban Tổ Chức",
      description:
        "Hộp cứng đen mờ cắt mút định hình riêng, gồm cúp địa hình 3D mini và huy hiệu kim loại. Nhận thiết kế logo & số lượng riêng.",
      priceText: "Inbox báo giá",
      badge: "Custom CLB",
      images: ["/images/gift-box-club.jpg"],
      specs: [
        { label: "Thành phần hộp", value: "Cúp địa hình 3D mini + huy hiệu kim loại" },
        { label: "Số lượng tối thiểu", value: "Từ 10 bộ" },
        { label: "In ấn logo", value: "Ép kim / khắc laser logo CLB & giải chạy" },
        { label: "Thời gian sản xuất", value: "10 – 15 ngày làm việc" },
      ],
      variants: [],
      ctaLabel: "Nhắn nhận báo giá CLB",
      status: "active",
      featured: true,
      customFields: {},
    },
  ],
  process: [
    {
      title: "Gửi file GPX hoặc tên giải",
      description:
        "Nhắn Messenger cho DautrailVN tên giải chạy, cự ly hoặc gửi thẳng file GPX từ Strava / Garmin.",
    },
    {
      title: "Dựng mẫu 3D & duyệt trước",
      description:
        "Đội ngũ dựng phối cảnh địa hình, vị trí tuyến chạy, màu sắc và bảng khắc tên để bạn duyệt trước khi làm.",
    },
    {
      title: "Chế tác & hoàn thiện thủ công",
      description:
        "In 3D độ phân giải cao, xử lý bề mặt nhám mờ, sơn chi tiết và lắp đế gỗ óc chó hoặc khung nhôm bảo vệ.",
    },
    {
      title: "Đóng gói chống sốc & giao hàng",
      description:
        "Đóng hộp mút định hình an toàn, gửi ảnh kiểm tra thành phẩm và giao tận tay trên toàn quốc.",
    },
  ],
  gallery: [
    {
      id: "g1",
      url: "/images/route-model-closeup.jpg",
      caption: "Cận cảnh từng lớp đường đồng mức và tuyến chạy nổi",
    },
    {
      id: "g2",
      url: "/images/athlete-statue.jpg",
      caption: "Tượng VĐV trail finish tone đồng đen mờ",
    },
    {
      id: "g3",
      url: "/images/route-model-led.jpg",
      caption: "Hiệu ứng LED vàng ấm dưới đế gỗ óc chó",
    },
    {
      id: "g4",
      url: "/images/medal-frame.jpg",
      caption: "Khung hộp kính lưu trọn huy chương, bib và bản đồ",
    },
    {
      id: "g5",
      url: "/images/route-model-duo.jpg",
      caption: "Bộ đôi khung tranh địa hình 3D treo tường",
    },
    {
      id: "g6",
      url: "/images/medal-rack.jpg",
      caption: "Kệ thép tối giản cho bộ sưu tập finisher",
    },
    {
      id: "g7",
      url: "/images/gift-box-club.jpg",
      caption: "Hộp quà sang trọng dành riêng cho CLB & BTC",
    },
    {
      id: "g8",
      url: "/images/route-model-hero.jpg",
      caption: "Sa bàn cung đường kèm bảng tên đồng khắc riêng",
    },
  ],
  testimonials: [
    {
      id: "t1",
      name: "Minh Tuấn",
      race: "Hoàn thành VMM 100km",
      quote:
        "Mở hộp ra thấy đúng đoạn dốc mình suýt bỏ cuộc ở km 72, nổi da gà thật sự. Để trên bàn làm việc mỗi ngày nhìn lại có động lực tập tiếp.",
      avatarUrl: "",
    },
    {
      id: "t2",
      name: "Thu Hà",
      race: "Dalat Ultra Trail 45km",
      quote:
        "Shop tư vấn qua Messenger rất nhiệt tình, gửi bản 3D xem trước từng góc rồi mới làm. Đường chỉ cam trên nền xanh xám nhìn cực kỳ sang.",
      avatarUrl: "",
    },
    {
      id: "t3",
      name: "Quốc Bảo",
      race: "Captain CLB Trail Sài Gòn",
      quote:
        "CLB mình đặt 15 hộp quà tặng cho các thành viên hoàn thành giải lớn trong năm. Đóng gói chỉn chu, anh em ai nhận cũng khen đẹp.",
      avatarUrl: "",
    },
    {
      id: "t4",
      name: "Hoàng Nam",
      race: "Vietnam Trail Marathon 70km",
      quote:
        "Tượng VĐV cầm gậy chi tiết hơn mình tưởng rất nhiều, đặt cạnh khung huy chương và bib đúng thành góc kỷ niệm chất nhất nhà.",
      avatarUrl: "",
    },
  ],
  faq: [
    {
      id: "f1",
      q: "Mình không có file GPX thì có đặt làm mô hình route 3D được không?",
      a: "Hoàn toàn được! Bạn chỉ cần nhắn tên giải và cự ly qua Messenger (ví dụ: VMM 42km, Dalat Ultra 70km...). DautrailVN sẽ hỗ trợ tìm dữ liệu tuyến chạy và gửi bản mô phỏng để bạn xác nhận.",
    },
    {
      id: "f2",
      q: "Thời gian hoàn thiện một sản phẩm là bao lâu?",
      a: "Thông thường từ 5–10 ngày làm việc sau khi bạn chốt bản thiết kế 3D (tùy độ phức tạp của mẫu và số lượng đặt). Với đơn cần gấp làm quà tặng, hãy nhắn trước qua Messenger để mình kiểm tra lịch xưởng.",
    },
    {
      id: "f3",
      q: "Sản phẩm được làm từ chất liệu gì?",
      a: "Phần địa hình và tượng được chế tác bằng nhựa resin / filament kỹ thuật in 3D độ nét cao, phủ sơn nhám chống ẩm. Đế là gỗ óc chó xử lý bề mặt mịn, khung nhôm hoặc gỗ hộp kính cao cấp, kệ treo bằng thép sơn tĩnh điện.",
    },
    {
      id: "f4",
      q: "Shop có giao hàng toàn quốc và đóng gói an toàn không?",
      a: "Có. Mọi mô hình và tượng đều được lót mút định hình nhiều lớp, bọc chống sốc cẩn thận và gửi ảnh thực tế trước khi xuất xưởng. Giao hàng toàn quốc, nhận kiểm tra hàng.",
    },
    {
      id: "f5",
      q: "CLB hoặc Ban Tổ Chức đặt số lượng lớn có ưu đãi không?",
      a: "Có. DautrailVN nhận thiết kế hộp quà, cúp địa hình, huy chương và tượng vinh danh riêng cho CLB / BTC với chính sách giá tốt theo số lượng. Nhắn Messenger để trao đổi brief và báo giá.",
    },
    {
      id: "f6",
      q: "Nếu sản phẩm lỗi hoặc hư hỏng khi vận chuyển thì sao?",
      a: "Nếu có bất kỳ vấn đề nào do quá trình vận chuyển hoặc lỗi kỹ thuật, bạn chỉ cần quay video/chụp ảnh gửi qua Messenger trong vòng 3 ngày sau khi nhận hàng — DautrailVN sẽ hỗ trợ sửa chữa hoặc làm mới lại.",
    },
  ],
  finalCta: {
    title: "CUNG ĐƯỜNG BẠN ĐÃ VƯỢT QUA XỨNG ĐÁNG ĐƯỢC LƯU GIỮ",
    subtitle:
      "Nhắn ngay tên giải chạy hoặc gửi file GPX qua Messenger — tụi mình tư vấn mẫu, kích thước và báo giá nhanh nhất.",
    ctaLabel: "Nhắn Messenger ngay",
  },
};
