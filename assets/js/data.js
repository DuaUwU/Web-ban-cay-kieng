/* ==========================================================================
   Mộc Lâm — Dữ liệu sản phẩm & nội dung
   Tất cả dữ liệu tĩnh nằm tại đây để dễ dàng chỉnh sửa / kết nối API sau này.
   ========================================================================== */
(function (global) {
  'use strict';

  var SHOP = {
    name: 'Mộc Lâm',
    tagline: 'Vườn cây kiểng & bonsai',
    hotline: '028 7300 6868',
    hotlineHref: 'tel:02873006868',
    email: 'hello@moclam.vn',
    address: '128 Nguyễn Văn Hưởng, Thảo Điền, TP. Hồ Chí Minh',
    hours: '08:00 – 20:00 · Thứ Hai – Chủ Nhật',
    freeShippingThreshold: 499000,
    standardShippingFee: 35000,
    expressShippingFee: 65000,
    bank: {
      name: 'Vietcombank — Chi nhánh Tân Định',
      accountName: 'CÔNG TY TNHH MỘC LÂM',
      accountNumber: '0071 0000 123456',
      transferNote: 'Ghi rõ mã đơn hàng trong nội dung chuyển khoản'
    },
    promoCodes: {
      MOCLAM10: {
        code: 'MOCLAM10',
        type: 'percent',
        value: 10,
        maxDiscount: 100000,
        minSubtotal: 299000,
        label: 'Giảm 10% (tối đa 100.000₫) cho đơn từ 299.000₫'
      },
      LAXANH50: {
        code: 'LAXANH50',
        type: 'fixed',
        value: 50000,
        minSubtotal: 399000,
        label: 'Giảm ngay 50.000₫ cho đơn từ 399.000₫'
      }
    }
  };

  var CATEGORIES = [
    {
      slug: 'cay-de-ban',
      name: 'Cây để bàn',
      shortName: 'Để bàn',
      tagline: 'Góc nhỏ thêm sức sống',
      description:
        'Những chậu cây nhỏ xinh vừa vặn góc làm việc, bàn trà hay bệ cửa sổ — dễ chăm, dễ thương, tiếp thêm năng lượng mỗi ngày.',
      image: 'assets/images/categories/cay-de-ban'
    },
    {
      slug: 'bonsai',
      name: 'Bonsai',
      shortName: 'Bonsai',
      tagline: 'Tĩnh tại giữa đời thường',
      description:
        'Từng dáng thế được uốn tỉa kiên nhẫn, mang vẻ tĩnh tại và chiều sâu thiền định vào không gian sống.',
      image: 'assets/images/categories/bonsai'
    },
    {
      slug: 'sen-da',
      name: 'Sen đá',
      shortName: 'Sen đá',
      tagline: 'Mọng nước, đáng yêu',
      description:
        'Mọng nước, nhỏ nhắn và cực kỳ dễ chăm. Chỉ cần chút nắng sớm và vài lần tưới mỗi tháng là cây đã tươi tốt.',
      image: 'assets/images/categories/sen-da'
    },
    {
      slug: 'phong-thuy',
      name: 'Cây phong thủy',
      shortName: 'Phong thủy',
      tagline: 'Tài lộc, an yên',
      description:
        'Kim Tiền, Phát Tài, Trúc Phú Quý… lựa chọn hợp mệnh, cầu tài lộc và bình an cho gia chủ.',
      image: 'assets/images/categories/phong-thuy'
    },
    {
      slug: 'noi-that',
      name: 'Cây nội thất',
      shortName: 'Nội thất',
      tagline: 'Xanh mát cả căn phòng',
      description:
        'Những dáng cây cao lớn, lá xanh bản rộng giúp thanh lọc không khí và cân bằng ánh nhìn cho cả căn phòng.',
      image: 'assets/images/categories/noi-that'
    }
  ];

  // prettier-ignore
  var PRODUCTS = [
    /* ----------------------------- CÂY ĐỂ BÀN ----------------------------- */
    {
      id: 'monstera-mini', slug: 'monstera-mini', name: 'Monstera Mini', latin: 'Monstera deliciosa',
      category: 'cay-de-ban', price: 185000, compareAtPrice: 230000, badge: 'Bán chạy',
      rating: 4.9, sold: 328, stock: 24, featured: true,
      shortDesc: 'Dáng lá xẻ độc đáo, vừa vặn góc bàn làm việc, hợp phòng ngủ và góc đọc sách.',
      description: 'Monstera Mini là phiên bản nhỏ gọn của "nữ hoàng lá xẻ" được giới mê cây yêu thích. Tán lá xanh bóng với những đường xẻ đặc trưng tạo điểm nhấn mềm mại nhưng không kém phần nổi bật. Cây đã được ổn định bộ rễ và trồng sẵn trong chậu gốm trắng tối giản, chỉ cần đặt lên bàn là không gian như bừng sáng.',
      highlight: 'Tán lá xẻ đẹp, vừa vặn bàn làm việc hoặc kệ sách',
      care: { light: 'Ánh sáng tán xạ hoặc bán râm', water: '2 lần/tuần, khi mặt đất se nhẹ', difficulty: 'Dễ chăm', size: 'Cao 25–35 cm · Chậu gốm trắng 12 cm', position: 'Bàn làm việc, kệ sách, bệ cửa sổ' },
      tags: ['monstera', 'trầu bà', 'lá xẻ', 'cây văn phòng', 'cây trong nhà', 'để bàn']
    },
    {
      id: 'luoi-ho-vien-ngoc', slug: 'luoi-ho-vien-ngoc', name: 'Lưỡi Hổ Viền Ngọc', latin: 'Dracaena trifasciata',
      category: 'cay-de-ban', price: 210000, compareAtPrice: 255000, badge: 'Ưu đãi',
      rating: 4.8, sold: 256, stock: 31, featured: false,
      shortDesc: 'Lưỡi hổ viền vàng thanh lọc khí tốt, chịu được thiếu sáng, gần như không cần chăm.',
      description: 'Lưỡi Hổ Viền Ngọc sở hữu những chiếc lá thẳng đứng, cứng cáp với viền vàng nổi bật trên nền xanh đậm. Đây là một trong những loại cây lọc không khí hiệu quả nhất, lại cực kỳ dễ chăm: chịu được bóng râm, chịu hạn tốt và gần như không kén đất. Chậu gốm trắng có gân dọc giúp tổng thể thêm thanh thoát.',
      highlight: 'Chịu bóng, chịu hạn tốt — phù hợp người mới trồng cây',
      care: { light: 'Chịu được bóng râm, ưa sáng tán xạ', water: '7–10 ngày/lần, tưới ít', difficulty: 'Rất dễ chăm', size: 'Cao 35–45 cm · Chậu gốm trắng 15 cm', position: 'Bàn làm việc, tủ kệ, phòng ngủ' },
      tags: ['lưỡi hổ', 'lọc không khí', 'chịu bóng', 'dễ chăm', 'để bàn', 'văn phòng']
    },
    {
      id: 'trau-ba-vang-treo', slug: 'trau-ba-vang-treo', name: 'Trầu Bà Vàng Treo', latin: 'Epipremnum aureum',
      category: 'cay-de-ban', price: 165000, compareAtPrice: null, badge: 'Mới',
      rating: 4.8, sold: 142, stock: 18, featured: false,
      shortDesc: 'Trầu bà vàng lá tim rủ mềm mại trong chậu treo tối giản, thích hợp ban công và góc cửa sổ.',
      description: 'Trầu Bà Vàng Treo mang những dây lá rủ dài, xanh mướt xen ánh vàng nhẹ, uyển chuyển theo gió. Cây được trồng trong chậu treo khung đen tối giản, sẵn sàng tạo khung xanh mềm mại cho ban công, cửa sổ hay góc tường trống. Trầu bà sinh trưởng nhanh và dễ nhân giống, rất thích hợp để bắt đầu làm vườn.',
      highlight: 'Dây lá rủ mềm mại, sinh trưởng nhanh, dễ nhân giống',
      care: { light: 'Sáng tán xạ, tránh nắng gắt buổi trưa', water: '2 lần/tuần, giữ đất ẩm nhẹ', difficulty: 'Dễ chăm', size: 'Dây dài 35–50 cm · Chậu treo 15 cm', position: 'Ban công, cửa sổ, góc tường' },
      tags: ['trầu bà', 'cây treo', 'dây leo', 'ban công', 'dễ chăm', 'mới']
    },
    {
      id: 'lan-chi', slug: 'lan-chi', name: 'Lan Chi', latin: 'Chlorophytum comosum',
      category: 'cay-de-ban', price: 145000, compareAtPrice: null, badge: null,
      rating: 4.7, sold: 118, stock: 22, featured: false,
      shortDesc: 'Lan Chi với những dải lá xanh trắng mềm mại, mang lại cảm giác thư thái cho bàn làm việc.',
      description: 'Lan Chi gây ấn tượng bởi những dải lá dài, mềm như lụa với sọc xanh trắng hài hòa. Cây sinh trưởng khỏe, thích nghi tốt với môi trường trong nhà và có khả năng hấp thụ một số khí độc thường gặp. Đặt một chậu Lan Chi trên kệ sách hoặc bàn làm việc sẽ giúp góc nhỏ trở nên dịu mắt và thư thái hơn.',
      highlight: 'Sọc lá xanh trắng dịu mắt, lọc khí tốt cho phòng kín',
      care: { light: 'Sáng tán xạ, có thể đặt gần cửa sổ hướng đông', water: '2–3 lần/tuần, giữ ẩm vừa', difficulty: 'Dễ chăm', size: 'Cao 25–35 cm · Chậu gốm trắng 12 cm', position: 'Kệ sách, bàn trà, góc làm việc' },
      tags: ['lan chi', 'cỏ lan chi', 'lọc không khí', 'để bàn', 'dễ chăm', 'kệ sách']
    },
    {
      id: 'duoi-cong', slug: 'duoi-cong', name: 'Đuôi Công', latin: 'Calathea roseopicta',
      category: 'cay-de-ban', price: 195000, compareAtPrice: 225000, badge: null,
      rating: 4.8, sold: 96, stock: 14, featured: false,
      shortDesc: 'Sắc lá xanh đậm với gân hồng tím nổi bật, tạo điểm nhấn mềm mại cho bàn làm việc và góc trà.',
      description: 'Đuôi Công được yêu thích nhờ bộ lá đầy màu sắc: mặt trên xanh đậm, gân lá ánh hồng tím, mặt dưới đỏ tím mềm mại. Lá cây khép nhẹ vào ban đêm như đang "ngủ", một nét thú vị khiến người trồng luôn thấy gần gũi. Cây ưa ánh sáng tán xạ và độ ẩm vừa phải, phù hợp đặt ở góc trà hoặc bàn làm việc có cửa sổ.',
      highlight: 'Gân lá hồng tím nổi bật, lá khép nhẹ về đêm rất thú vị',
      care: { light: 'Ánh sáng tán xạ, tránh nắng trực tiếp', water: '2 lần/tuần, ưa ẩm nhẹ', difficulty: 'Trung bình', size: 'Cao 30–40 cm · Chậu trắng 12 cm', position: 'Bàn làm việc, góc trà, bên cửa sổ' },
      tags: ['đuôi công', 'calathea', 'cây lá màu', 'để bàn', 'góc trà']
    },

    /* -------------------------------- BONSAI ------------------------------ */
    {
      id: 'bonsai-tung-nhat', slug: 'bonsai-tung-nhat', name: 'Bonsai Tùng Nhật', latin: 'Juniperus chinensis',
      category: 'bonsai', price: 890000, compareAtPrice: 1150000, badge: 'Bán chạy',
      rating: 4.9, sold: 84, stock: 6, featured: true,
      shortDesc: 'Dáng tùng cân đối, tán lá xanh mướt được uốn tỉa thủ công, mang vẻ sang trọng và tĩnh tại cho phòng khách.',
      description: 'Bonsai Tùng Nhật được chăm sóc và uốn tỉa thủ công qua nhiều năm bởi nghệ nhân tại vườn ươm Mộc Lâm. Tán lá xanh mướt xếp tầng cân đối trên thân gỗ khỏe khoắn, toát lên vẻ sang trọng mà vẫn rất gần gũi. Mỗi chậu là một tác phẩm độc bản, phù hợp làm điểm nhấn cho phòng khách, bàn trà hoặc không gian đón khách.',
      highlight: 'Tác phẩm thủ công độc bản, tán lá xanh mướt cân đối',
      care: { light: 'Nắng sáng 4–6 giờ mỗi ngày', water: 'Tưới đẫm khi mặt đất bắt đầu khô, 2–3 ngày/lần', difficulty: 'Cần kinh nghiệm', size: 'Cao 38–45 cm · Chậu gốm nung', position: 'Ban công, hiên nhà, bàn trà phòng khách' },
      tags: ['bonsai', 'tùng', 'tùng nhật', 'cây cảnh', 'phong thủy', 'quà tặng', 'cao cấp']
    },
    {
      id: 'bonsai-linh-sam', slug: 'bonsai-linh-sam', name: 'Bonsai Linh Sam', latin: 'Antidesma acidum',
      category: 'bonsai', price: 650000, compareAtPrice: null, badge: 'Mới',
      rating: 4.8, sold: 57, stock: 8, featured: false,
      shortDesc: 'Linh Sam dáng trực khỏe khoắn với bộ rễ vững chãi, lá xanh quanh năm, tượng trưng cho ý chí bền bỉ.',
      description: 'Bonsai Linh Sam gây ấn tượng với phần gốc – rễ vững chãi, thân cây vươn thẳng đầy kiêu hãnh và tán lá xanh quanh năm. Trong văn hóa cây cảnh, Linh Sam tượng trưng cho sức sống bền bỉ, ý chí vươn lên và sự điềm tĩnh trước biến động. Cây đã sống ổn định trong chậu, sẵn sàng đưa về đặt ở ban công hoặc hiên nhà nhiều nắng.',
      highlight: 'Dáng trực khỏe khoắn, bộ rễ vững chãi, lá xanh quanh năm',
      care: { light: 'Nắng sáng hoặc nắng tán xạ mạnh', water: '2 ngày/lần, phun sương lá vào sáng sớm', difficulty: 'Trung bình', size: 'Cao 32–40 cm · Chậu vuông 18 cm', position: 'Sân thượng, ban công, cạnh cửa sổ lớn' },
      tags: ['bonsai', 'linh sam', 'cây cảnh', 'ý chí', 'quà tặng', 'mới']
    },
    {
      id: 'bonsai-tung-bach', slug: 'bonsai-tung-bach', name: 'Bonsai Tùng Bách Cổ Thụ', latin: 'Juniperus procumbens',
      category: 'bonsai', price: 1250000, compareAtPrice: null, badge: 'Cao cấp',
      rating: 5.0, sold: 32, stock: 4, featured: false,
      shortDesc: 'Tác phẩm bonsai tùng bách nhiều tầng tán, thân gỗ già dặn, kể câu chuyện thời gian giữa không gian sống.',
      description: 'Bonsai Tùng Bách Cổ Thụ là tác phẩm tâm huyết với thân gỗ già dặn, nhiều tầng tán được xếp lớp tỉ mỉ như một khu rừng thu nhỏ. Từng đường cong của thân, vị trí đặt tán đều được cân nhắc để tạo chiều sâu và sự cân bằng. Đây là lựa chọn dành cho những ai yêu vẻ đẹp trầm lắng, sang trọng và muốn sở hữu một tác phẩm có chiều sâu theo năm tháng.',
      highlight: 'Thân gỗ già, nhiều tầng tán — tác phẩm của thời gian',
      care: { light: 'Nắng sáng 4–6 giờ, nơi thoáng gió', water: '2–3 ngày/lần, kiểm tra độ ẩm trước khi tưới', difficulty: 'Cần kinh nghiệm', size: 'Cao 48–55 cm · Chậu gốm cao cấp', position: 'Phòng khách, hiên nhà, sân vườn' },
      tags: ['bonsai', 'tùng bách', 'tùng', 'cao cấp', 'quà tặng', 'cây cảnh', 'sưu tầm']
    },
    {
      id: 'bonsai-van-nien-tung', slug: 'bonsai-van-nien-tung', name: 'Bonsai Vạn Niên Tùng', latin: 'Juniperus chinensis',
      category: 'bonsai', price: 520000, compareAtPrice: 590000, badge: null,
      rating: 4.7, sold: 61, stock: 11, featured: false,
      shortDesc: 'Dáng thế uyển chuyển trên nền rêu xanh, Vạn Niên Tùng nhỏ gọn, dễ đặt trên bàn trà hay kệ tủ.',
      description: 'Bonsai Vạn Niên Tùng có dáng thế uyển chuyển, thân cây mảnh mai nhưng toát lên vẻ bền bỉ đáng kinh ngạc. Nền rêu xanh mướt và lớp đá trang trí giúp chậu cây như một khu vườn thu nhỏ đúng nghĩa. Kích thước nhỏ gọn, vừa vặn bàn trà, kệ tủ hoặc bàn làm việc, mang lại cảm giác bình yên mỗi khi ngắm nhìn.',
      highlight: 'Kích thước gọn gàng, nền rêu xanh như khu vườn thu nhỏ',
      care: { light: 'Sáng tán xạ đến nắng sáng nhẹ', water: '2 ngày/lần, giữ rêu ẩm nhẹ', difficulty: 'Trung bình', size: 'Cao 22–28 cm · Chậu gốm xanh', position: 'Bàn trà, kệ tủ, bàn làm việc' },
      tags: ['bonsai', 'vạn niên tùng', 'tùng', 'để bàn', 'quà tặng', 'thiền']
    },

    /* -------------------------------- SEN ĐÁ ------------------------------ */
    {
      id: 'sen-da-echeveria', slug: 'sen-da-echeveria', name: 'Sen Đá Echeveria Hoa Hồng', latin: 'Echeveria elegans',
      category: 'sen-da', price: 85000, compareAtPrice: 105000, badge: 'Ưu đãi',
      rating: 4.8, sold: 412, stock: 60, featured: true,
      shortDesc: 'Echeveria xinh xắn dạng hoa sen, lá mọng nước chuyển sắc hồng nhẹ khi đón nắng sớm.',
      description: 'Sen Đá Echeveria Hoa Hồng được yêu thích bởi hình dáng xếp lớp như một bông hoa sen thu nhỏ. Khi được đón nắng sớm đều đặn, phần mép lá sẽ chuyển dần sang sắc hồng tím dịu dàng. Cây nhỏ gọn trong chậu đất nung 8 cm, rất hợp đặt trên bệ cửa sổ, bàn học hay góc làm việc.',
      highlight: 'Hình hoa sen mọng nước, lên sắc hồng đẹp khi đón nắng sớm',
      care: { light: 'Nắng sáng 4–5 giờ, tránh nắng gắt buổi trưa', water: '7–10 ngày/lần, tưới quanh gốc', difficulty: 'Dễ chăm', size: 'Đường kính 6–8 cm · Chậu đất nung 8 cm', position: 'Bệ cửa sổ, ban công, bàn làm việc' },
      tags: ['sen đá', 'echeveria', 'hoa hồng', 'cây mọng nước', 'dễ chăm', 'ban công']
    },
    {
      id: 'sen-da-ngoc-bich', slug: 'sen-da-ngoc-bich', name: 'Sen Đá Ngọc Bích', latin: 'Haworthia cooperi',
      category: 'sen-da', price: 95000, compareAtPrice: null, badge: 'Mới',
      rating: 4.9, sold: 287, stock: 45, featured: false,
      shortDesc: 'Từng lá sen đá xanh biếc xếp lớp như viên ngọc, nhỏ gọn và dễ chăm cho người mới bắt đầu.',
      description: 'Sen Đá Ngọc Bích nổi bật với những chiếc lá mọng nước, xanh trong và căng bóng như ngọc, xếp lớp gọn gàng trên chậu đất nung mộc mạc. Cây ưa nắng nhẹ và không cần tưới nhiều, là lựa chọn lý tưởng cho người mới bắt đầu làm quen với sen đá. Đặt cây trên bàn học hoặc bệ cửa sổ, bạn sẽ có một góc nhỏ thật dễ chịu để thư giãn mắt.',
      highlight: 'Lá xanh trong như ngọc, gần như không cần chăm',
      care: { light: 'Nắng sáng 4–5 giờ mỗi ngày', water: '7–10 ngày/lần, tránh đọng nước trên lá', difficulty: 'Rất dễ chăm', size: 'Đường kính 7–9 cm · Chậu đất nung 8 cm', position: 'Bệ cửa sổ, bàn học, góc làm việc' },
      tags: ['sen đá', 'ngọc bích', 'haworthia', 'mọng nước', 'dễ chăm', 'mới']
    },
    {
      id: 'sen-da-haworthia', slug: 'sen-da-haworthia', name: 'Sen Đá Haworthia Bạc', latin: 'Haworthia attenuata',
      category: 'sen-da', price: 120000, compareAtPrice: null, badge: null,
      rating: 4.8, sold: 193, stock: 30, featured: false,
      shortDesc: 'Haworthia lá dày với sọc trắng tinh tế trong chậu gốm mint, điểm sáng dịu dàng cho bàn làm việc.',
      description: 'Sen Đá Haworthia Bạc có những chiếc lá dày, thuôn nhọn với sọc trắng nổi bật trên nền xanh sẫm, tạo nên vẻ đẹp tinh tế và có chút cổ điển. Chậu gốm màu mint dịu mắt càng làm nổi bật màu lá. Cây chịu được ánh sáng tán xạ, dễ chăm và sống bền trong điều kiện trong nhà.',
      highlight: 'Sọc trắng tinh tế, chịu được ánh sáng tán xạ trong nhà',
      care: { light: 'Sáng tán xạ hoặc nắng sáng nhẹ', water: '10 ngày/lần, tưới ít', difficulty: 'Rất dễ chăm', size: 'Cao 8–10 cm · Chậu gốm mint 9 cm', position: 'Bàn làm việc, kệ sách, cửa sổ hướng đông' },
      tags: ['sen đá', 'haworthia', 'mọng nước', 'để bàn', 'dễ chăm', 'chậu mint']
    },
    {
      id: 'bo-sen-da-mini', slug: 'bo-sen-da-mini', name: 'Bộ Sưu Tập Sen Đá Mini', latin: 'Succulent collection',
      category: 'sen-da', price: 399000, compareAtPrice: 490000, badge: 'Combo tiết kiệm',
      rating: 4.9, sold: 156, stock: 15, featured: true,
      shortDesc: 'Bộ sưu tập sen đá mini nhiều sắc màu trong chậu đất nung, sẵn sàng trang trí bàn làm việc hoặc ban công.',
      description: 'Bộ sưu tập gồm 8 chậu sen đá mini với đủ sắc xanh, tím hồng và vàng nhạt, mỗi chậu một dáng vẻ riêng trong chậu đất nung mộc mạc. Đây là lựa chọn tuyệt vời để bắt đầu một "khu vườn nhỏ" trên bệ cửa sổ, ban công hay bàn làm việc, hoặc làm quà tặng xinh xắn cho người thương. Mỗi chậu đều được chọn lọc kỹ, đồng đều và khỏe mạnh trước khi giao.',
      highlight: 'Trọn bộ 8 chậu đa sắc màu, tiết kiệm hơn 18% so với mua lẻ',
      care: { light: 'Nắng sáng 4–5 giờ', water: '7–10 ngày/lần tùy từng chậu', difficulty: 'Dễ chăm', size: 'Bộ 8 chậu · Đường kính 5–8 cm/chậu', position: 'Ban công, bệ cửa sổ, bàn làm việc' },
      tags: ['sen đá', 'combo', 'bộ sưu tập', 'mini', 'quà tặng', 'ban công']
    },

    /* ------------------------------ PHONG THỦY ---------------------------- */
    {
      id: 'kim-tien', slug: 'kim-tien', name: 'Cây Kim Tiền', latin: 'Zamioculcas zamiifolia',
      category: 'phong-thuy', price: 320000, compareAtPrice: 380000, badge: 'Bán chạy',
      rating: 4.9, sold: 264, stock: 18, featured: true,
      shortDesc: 'Kim Tiền lá xanh bóng, dáng đứng khỏe khoắn, biểu tượng của tài lộc và thịnh vượng trong gia đạo.',
      description: 'Cây Kim Tiền với những cành lá vươn cao, lá xanh bóng mướt xếp đối xứng đầy kiêu hãnh. Trong phong thủy, Kim Tiền tượng trưng cho tài lộc, thịnh vượng và sự vững vàng trong công việc, gia đạo. Không chỉ đẹp, đây còn là loại cây cực kỳ dễ chăm: chịu hạn tốt, ít sâu bệnh, phù hợp đặt ở phòng khách, văn phòng hay quầy lễ tân.',
      highlight: 'Biểu tượng tài lộc, chịu hạn tốt và rất ít sâu bệnh',
      care: { light: 'Sáng tán xạ, tránh nắng gắt', water: '10–14 ngày/lần, chịu hạn tốt', difficulty: 'Rất dễ chăm', size: 'Cao 55–70 cm · Chậu gốm trắng 18 cm', position: 'Phòng khách, văn phòng, quầy lễ tân' },
      tags: ['kim tiền', 'phong thủy', 'tài lộc', 'may mắn', 'văn phòng', 'dễ chăm']
    },
    {
      id: 'phat-tai', slug: 'phat-tai', name: 'Cây Phát Tài', latin: 'Pachira aquatica',
      category: 'phong-thuy', price: 420000, compareAtPrice: null, badge: null,
      rating: 4.8, sold: 178, stock: 12, featured: false,
      shortDesc: 'Phát Tài thân gỗ độc đáo với tán lá xum xuê, mang lời chúc phát tài phát lộc đến không gian sống.',
      description: 'Cây Phát Tài (còn gọi là Cây Tiền) sở hữu phần gốc thân gỗ phình to độc đáo, tán lá xanh xum xuê tỏa rộng. Theo quan niệm dân gian, đây là loài cây mang lại may mắn về tài vận, giúp gia chủ làm ăn thuận lợi, gia đình êm ấm. Cây ưa sáng và thoáng gió, rất hợp đặt ở hiên nhà, ban công hoặc phòng khách có cửa sổ lớn.',
      highlight: 'Gốc thân gỗ độc đáo, tán lá xum xuê mang lời chúc tài lộc',
      care: { light: 'Nắng sáng hoặc sáng tán xạ mạnh', water: '2–3 ngày/lần, giữ đất ẩm vừa', difficulty: 'Dễ chăm', size: 'Cao 60–75 cm · Chậu đất nung 25 cm', position: 'Hiên nhà, ban công, phòng khách nhiều sáng' },
      tags: ['phát tài', 'cây tiền', 'pachira', 'phong thủy', 'tài lộc', 'hiên nhà']
    },
    {
      id: 'truc-phu-quy', slug: 'truc-phu-quy', name: 'Trúc Phú Quý', latin: 'Dracaena sanderiana',
      category: 'phong-thuy', price: 240000, compareAtPrice: null, badge: 'Mới',
      rating: 4.8, sold: 132, stock: 26, featured: false,
      shortDesc: 'Trúc Phú Quý thân trúc vươn cao, lá xanh mướt quanh năm, tượng trưng cho sự thăng tiến và may mắn.',
      description: 'Trúc Phú Quý gồm những thân trúc xanh mướt vươn cao, uốn lượn tự nhiên cùng tán lá thon dài đầy sức sống. Trong phong thủy, Trúc Phú Quý tượng trưng cho sự thăng tiến trong sự nghiệp, may mắn và sung túc. Cây có thể trồng đất hoặc thủy sinh, rất dễ chăm và phù hợp đặt trên bàn làm việc, quầy lễ tân hay kệ tivi.',
      highlight: 'Thân trúc vươn cao, tượng trưng thăng tiến và may mắn',
      care: { light: 'Sáng tán xạ, tránh nắng chiếu trực tiếp', water: '2 lần/tuần, thay nước nếu trồng thủy sinh', difficulty: 'Rất dễ chăm', size: 'Cao 40–55 cm · Bình thủy tinh 15 cm', position: 'Bàn làm việc, quầy lễ tân, kệ tivi' },
      tags: ['trúc phú quý', 'trúc', 'phong thủy', 'may mắn', 'thăng tiến', 'thủy sinh', 'mới']
    },
    {
      id: 'cao-su-dan-hong', slug: 'cao-su-dan-hong', name: 'Cao Su Đàn Hồng', latin: 'Ficus elastica',
      category: 'phong-thuy', price: 295000, compareAtPrice: 350000, badge: null,
      rating: 4.7, sold: 149, stock: 16, featured: false,
      shortDesc: 'Cao Su Đàn Hồng lá dày bóng với gân đỏ nổi bật, vừa lọc khí tốt vừa mang ý nghĩa sum vầy, sung túc.',
      description: 'Cao Su Đàn Hồng nổi bật với những chiếc lá dày, bóng như sáp, gân giữa ánh hồng đỏ chạy dọc thân lá. Cây sinh trưởng mạnh, dễ tạo dáng và có khả năng lọc bụi, làm sạch không khí hiệu quả. Trong phong thủy, Cao Su tượng trưng cho sự sum vầy, sung túc và những mối quan hệ bền chặt.',
      highlight: 'Lá dày bóng, gân đỏ nổi bật, lọc bụi và làm sạch không khí',
      care: { light: 'Sáng tán xạ mạnh, tránh nắng gắt', water: '7–10 ngày/lần, lau lá định kỳ', difficulty: 'Dễ chăm', size: 'Cao 65–80 cm · Chậu gốm trắng 16 cm', position: 'Phòng khách, góc làm việc, cạnh cửa sổ' },
      tags: ['cao su', 'đàn hồng', 'ficus', 'phong thủy', 'sum vầy', 'lọc không khí']
    },

    /* ------------------------------- NỘI THẤT ----------------------------- */
    {
      id: 'monstera-thai', slug: 'monstera-thai', name: 'Monstera Thái Cổ Điển', latin: 'Monstera deliciosa',
      category: 'noi-that', price: 680000, compareAtPrice: 850000, badge: 'Bán chạy',
      rating: 4.9, sold: 201, stock: 9, featured: true,
      shortDesc: 'Monstera Thái lá xẻ đại thụ, bộ rễ khỏe, là tâm điểm xanh cho phòng khách và không gian mở.',
      description: 'Monstera Thái Cổ Điển là cây nội thất "must-have" của mọi không gian sống hiện đại. Những chiếc lá lớn với đường xẻ sâu, xanh bóng khỏe khoắn vươn rộng, tạo nên mảng xanh ấn tượng và sang trọng. Cây đã được thuần dưỡng trong chậu gốm trắng lớn, bộ rễ ổn định, chỉ cần đặt ở nơi có ánh sáng tán xạ là phát triển tốt quanh năm.',
      highlight: 'Lá xẻ đại thụ, tạo tâm điểm xanh sang trọng cho phòng khách',
      care: { light: 'Sáng tán xạ mạnh hoặc nắng sớm 1–2 giờ', water: '1–2 lần/tuần, tưới đẫm khi mặt đất se', difficulty: 'Dễ chăm', size: 'Cao 90–120 cm · Chậu gốm trắng 24 cm', position: 'Phòng khách, góc sofa, cạnh cửa sổ lớn' },
      tags: ['monstera', 'thái', 'lá xẻ', 'nội thất', 'phòng khách', 'lọc không khí']
    },
    {
      id: 'voi-xanh', slug: 'voi-xanh', name: 'Voi Xanh', latin: 'Alocasia amazonica',
      category: 'noi-that', price: 590000, compareAtPrice: 690000, badge: null,
      rating: 4.8, sold: 143, stock: 10, featured: false,
      shortDesc: 'Voi Xanh lá lớn hình mũi giáo với gân trắng nổi bật, tạo vẻ nhiệt đới sang trọng cho góc phòng.',
      description: 'Voi Xanh (Alocasia) gây ấn tượng mạnh với những chiếc lá lớn hình mũi giáo, gân trắng nổi bật trên nền xanh đậm, viền lá lượn sóng tinh tế. Dáng cây vươn cao, thanh thoát, mang hơi thở nhiệt đới sang trọng cho phòng khách hoặc góc đọc sách. Cây ưa ánh sáng tán xạ và độ ẩm vừa phải, cần tránh để đất úng nước.',
      highlight: 'Lá mũi giáo gân trắng ấn tượng, dáng nhiệt đới sang trọng',
      care: { light: 'Sáng tán xạ, tránh nắng gắt chiều', water: '2 lần/tuần, giữ ẩm nhẹ, tránh úng rễ', difficulty: 'Trung bình', size: 'Cao 70–90 cm · Chậu gốm trắng 20 cm', position: 'Phòng khách, góc đọc sách, cạnh cửa sổ' },
      tags: ['voi xanh', 'alocasia', 'cây lá lớn', 'nội thất', 'nhiệt đới', 'góc đọc sách']
    },
    {
      id: 'thien-dieu', slug: 'thien-dieu', name: 'Thiên Điểu', latin: 'Strelitzia nicolai',
      category: 'noi-that', price: 720000, compareAtPrice: 850000, badge: null,
      rating: 4.8, sold: 97, stock: 7, featured: false,
      shortDesc: 'Thiên Điểu với những tàu lá lớn vươn cao, mang dáng vẻ nhiệt đới mạnh mẽ, sinh động cho không gian rộng.',
      description: 'Thiên Điểu (còn gọi là Chuối Rẻ Quạt) sở hữu những tàu lá lớn, xanh đậm, vươn cao đầy kiêu hãnh như cánh buồm no gió. Cây mang đến cảm giác nhiệt đới mạnh mẽ, tươi mới và rất "nghệ" cho phòng khách rộng, hiên nhà hay quán cà phê. Với bộ rễ khỏe và thân lá cứng cáp, đây là lựa chọn bền bỉ cho không gian nhiều ánh sáng.',
      highlight: 'Tàu lá lớn vươn cao, mang dáng vẻ nhiệt đới mạnh mẽ',
      care: { light: 'Nắng sáng đến nắng tán xạ mạnh', water: '2 lần/tuần, tưới đẫm và để ráo', difficulty: 'Trung bình', size: 'Cao 100–130 cm · Chậu đất nung 28 cm', position: 'Hiên nhà, phòng khách rộng, quán cà phê' },
      tags: ['thiên điểu', 'chuối rẻ quạt', 'strelitzia', 'nội thất', 'nhiệt đới', 'hiên nhà']
    },
    {
      id: 'luoi-ho-cao', slug: 'luoi-ho-cao', name: 'Lưỡi Hổ Cao', latin: 'Dracaena trifasciata',
      category: 'noi-that', price: 360000, compareAtPrice: null, badge: null,
      rating: 4.9, sold: 221, stock: 21, featured: true,
      shortDesc: 'Lưỡi Hổ cao với lá vươn thẳng đầy kiêu hãnh, thanh lọc không khí hiệu quả, phù hợp cả không gian thiếu sáng.',
      description: 'Lưỡi Hổ Cao với những chiếc lá dài vươn thẳng đầy kiêu hãnh, viền vàng nhẹ tinh tế, tạo nên dáng đứng mạnh mẽ cho không gian. Đây là một trong những cây lọc không khí tốt nhất, có thể sống khỏe trong điều kiện thiếu sáng và chịu hạn rất tốt. Chậu gốm trắng cao giúp tổng thể thêm thanh thoát, phù hợp đặt ở phòng khách, phòng ngủ hay văn phòng.',
      highlight: 'Dáng lá vươn thẳng, lọc khí tốt, sống khỏe nơi thiếu sáng',
      care: { light: 'Chịu bóng tốt, ưa sáng tán xạ', water: '10–14 ngày/lần, tưới ít', difficulty: 'Rất dễ chăm', size: 'Cao 75–90 cm · Chậu gốm trắng 20 cm', position: 'Phòng khách, phòng ngủ, văn phòng' },
      tags: ['lưỡi hổ', 'lọc không khí', 'chịu bóng', 'nội thất', 'dễ chăm', 'phòng ngủ']
    },
    {
      id: 'mon-hong-trang', slug: 'mon-hong-trang', name: 'Môn Hồng Trắng', latin: 'Anthurium andraeanum',
      category: 'noi-that', price: 385000, compareAtPrice: 450000, badge: 'Mới',
      rating: 4.8, sold: 134, stock: 13, featured: false,
      shortDesc: 'Môn Hồng Trắng với mo hoa trắng muốt thanh lịch, nở rộ trong bóng râm mát, mang vẻ đẹp tinh khôi cho nội thất.',
      description: 'Môn Hồng Trắng (Anthurium) mang vẻ đẹp tinh khôi với những mo hoa trắng muốt, bóng mượt, điểm nhẹ nhụy vàng thanh lịch. Không chỉ đẹp, cây còn có khả năng lọc một số khí độc trong không khí và cho hoa nở gần như quanh năm nếu được chăm sóc đúng cách. Cây ưa bóng râm mát, rất hợp đặt trên bàn trà, kệ tivi hay góc làm việc.',
      highlight: 'Mo hoa trắng muốt nở lâu, mang vẻ đẹp tinh khôi cho nội thất',
      care: { light: 'Sáng tán xạ, tránh nắng trực tiếp', water: '2 lần/tuần, giữ đất ẩm nhưng thoát nước tốt', difficulty: 'Trung bình', size: 'Cao 45–60 cm · Chậu gốm trắng 16 cm', position: 'Phòng khách, bàn trà, góc làm việc' },
      tags: ['môn hồng', 'môn trắng', 'anthurium', 'cây có hoa', 'nội thất', 'mới']
    }
  ];

  var TESTIMONIALS = [
    {
      name: 'Nguyễn Minh Anh',
      role: 'Nhân viên văn phòng · TP. Hồ Chí Minh',
      initials: 'MA',
      tone: 'sage',
      quote:
        'Cây Monstera nhận về xanh mướt, đóng gói kỹ đến mức mình không nghĩ là giao qua đường dài. Nhân viên còn nhắn hỏi thăm sau 3 ngày, cảm giác rất được chăm sóc.'
    },
    {
      name: 'Trần Quốc Bảo',
      role: 'Chủ quán cà phê · Hà Nội',
      initials: 'QB',
      tone: 'terracotta',
      quote:
        'Mình đặt 6 chậu cho quán, chậu nào cũng đồng đều và khỏe. Bonsai Tùng Nhật đặt ở quầy được khách hỏi mua lại mấy lần, nhưng tất nhiên mình không bán rồi!'
    },
    {
      name: 'Lê Thu Hà',
      role: 'Mẹ hai bé · Đà Nẵng',
      initials: 'TH',
      tone: 'gold',
      quote:
        'Lần đầu trồng cây mà không bị héo. Cẩm nang chăm sóc gửi kèm rất dễ hiểu, lại được hỏi đáp trực tiếp nên mình rất yên tâm. Giờ ban công đã có thêm 5 chậu nữa.'
    }
  ];

  var CARE_GUIDES = [
    {
      slug: 'anh-sang',
      title: 'Ánh sáng đúng, cây khỏe cả năm',
      excerpt: 'Hiểu nhu cầu ánh sáng của từng loại cây để chọn vị trí đặt phù hợp, tránh cháy lá và hiện tượng cây vươn dài.',
      image: 'assets/images/care/care-light',
      imageAlt: 'Góc kệ cây xanh đặt cạnh cửa sổ đón nắng',
      readTime: '4 phút đọc',
      tag: 'Kiến thức nền',
      intro:
        'Ánh sáng là "thức ăn" quan trọng nhất của cây xanh. Đặt cây đúng nơi có lượng sáng phù hợp sẽ quyết định phần lớn sức khỏe của cây, thay vì bạn phải tưới hay bón phân thật nhiều.',
      sections: [
        {
          heading: 'Ba mức ánh sáng cần phân biệt',
          body:
            'Ánh sáng trực tiếp là khi cây nhận nắng chiếu thẳng vào lá, thường từ 4–6 giờ mỗi ngày. Ánh sáng tán xạ là ánh nắng bị che bởi rèm, tán cây hoặc tường nhà, vẫn đủ sáng để đọc sách nhưng không làm nóng lá. Bóng râm là khu vực chỉ nhận ánh sáng gián tiếp yếu, phù hợp với một số ít loài chịu bóng như Lưỡi Hổ, Kim Tiền hay Trầu Bà.'
        },
        {
          heading: 'Cách nhận biết cây đang thiếu hoặc thừa sáng',
          body:
            'Khi thiếu sáng, cây có xu hướng vươn dài, khoảng cách giữa các đốt lá thưa dần, lá mới nhỏ và nhạt màu. Ngược lại, khi nhận quá nhiều nắng gắt, lá sẽ chuyển vàng, khô rám ở mép hoặc xuất hiện các mảng nâu. Hãy quan sát lá non và hướng nghiêng của cây để điều chỉnh vị trí kịp thời.'
        },
        {
          heading: 'Bố trí cây theo hướng nhà',
          body:
            'Cửa sổ hướng đông đón nắng sớm dịu nhẹ, phù hợp với hầu hết cây nội thất. Hướng tây và tây nam có nắng chiều gắt, nên đặt cây cách cửa sổ 1–2 mét hoặc dùng rèm mỏng. Với nhà ít nắng, hãy chọn Sen Đá, Lưỡi Hổ, Kim Tiền và xoay chậu mỗi tuần một lần để cây phát triển đều.'
        }
      ],
      tips: [
        'Đặt cây cách cửa kính vài chục centimet nếu nắng chiều quá gắt.',
        'Xoay chậu 90° mỗi tuần để tán cây không bị lệch về một phía.',
        'Lau bụi mặt lá 2 tuần/lần giúp cây hấp thụ ánh sáng tốt hơn.'
      ]
    },
    {
      slug: 'tuoi-nuoc',
      title: 'Tưới nước thế nào cho đúng?',
      excerpt: 'Không có lịch tưới cố định nào đúng cho mọi loại cây. Hãy học cách lắng nghe đất và lá để biết khi nào cây thật sự cần nước.',
      image: 'assets/images/care/care-watering',
      imageAlt: 'Tưới nước cho chậu cây lá xanh bằng bình tưới cầm tay',
      readTime: '5 phút đọc',
      tag: 'Chăm sóc hằng ngày',
      intro:
        'Phần lớn cây cảnh trong nhà "ra đi" vì tưới quá nhiều chứ không phải vì thiếu nước. Rễ cây cần oxy để hô hấp; khi đất luôn sũng nước, rễ sẽ thối và cây không thể hấp thụ dinh dưỡng dù đất vẫn ướt.',
      sections: [
        {
          heading: 'Nguyên tắc vàng: kiểm tra trước khi tưới',
          body:
            'Trước mỗi lần tưới, hãy dùng ngón tay hoặc que gỗ cắm sâu 2–3 cm vào đất. Nếu đất còn ẩm mát, hãy chờ thêm. Khi đất se khô và chậu nhẹ hơn rõ rệt, đó là lúc tưới. Với chậu nhỏ để bàn, bạn có thể nhấc thử chậu để cảm nhận trọng lượng.'
        },
        {
          heading: 'Tưới đúng cách, đúng chỗ',
          body:
            'Hãy tưới đều quanh gốc cho đến khi nước thoát ra lỗ đáy chậu, sau đó đổ bỏ nước đọng ở đĩa lót sau 10–15 phút. Tránh tưới lên tán lá, đặc biệt với Sen Đá, Lưỡi Hổ và các cây có lông tơ vì nước đọng trên lá dễ gây nấm bệnh.'
        },
        {
          heading: 'Điều chỉnh theo mùa và chất liệu chậu',
          body:
            'Mùa khô hoặc phòng bật điều hòa, đất bốc hơi nhanh hơn nên có thể tăng số lần tưới. Mùa mưa, độ ẩm cao, hãy giãn lịch tưới. Chậu đất nung thoát nước nhanh hơn chậu nhựa hay chậu sứ, vì vậy đừng áp dụng cùng một lịch cho mọi chậu cây.'
        }
      ],
      tips: [
        'Tưới vào buổi sáng để cây kịp hấp thụ nước trong ngày.',
        'Dùng nước đã để nguội qua đêm, tránh nước lạnh buốt.',
        'Không tưới khi đất còn ẩm ướt — hãy kiểm tra trước mỗi lần.'
      ]
    },
    {
      slug: 'dat-va-chau',
      title: 'Chọn đất và thay chậu đúng cách',
      excerpt: 'Một lớp đất tơi xốp, thoát nước tốt là nền tảng để bộ rễ khỏe mạnh, ít sâu bệnh và cây phát triển bền vững.',
      image: 'assets/images/care/care-repotting',
      imageAlt: 'Đôi bàn tay đang thay đất và chăm sóc rễ cây trong chậu',
      readTime: '6 phút đọc',
      tag: 'Đất & chậu',
      intro:
        'Bộ rễ khỏe thì cây mới khỏe. Đất trồng trong chậu cần đủ ba yếu tố: giữ được ẩm vừa phải, thoát nước nhanh và có lỗ hổng khí để rễ "thở". Chỉ cần chọn đúng hỗn hợp và thay chậu đúng lúc, cây sẽ sống rất bền.',
      sections: [
        {
          heading: 'Công thức đất cơ bản cho cây trong nhà',
          body:
            'Với phần lớn cây lá, bạn có thể phối 50% đất thịt giàu mùn, 30% xơ dừa hoặc vỏ trấu hun, 20% đá perlite hoặc sỏi nhỏ. Với Sen Đá và xương rồng, tăng tỷ lệ hạt thoát nước lên 50–60%. Luôn lót một lớp sỏi mỏng dưới đáy chậu và đảm bảo chậu có lỗ thoát nước.'
        },
        {
          heading: 'Khi nào cây cần được thay chậu?',
          body:
            'Dấu hiệu rõ nhất là rễ mọc chui ra lỗ thoát nước, đất khô nhanh bất thường hoặc nước tưới thoát ra gần như ngay lập tức. Cây chậm lớn, lá nhỏ và vàng nhạt cũng là tín hiệu chậu đã chật. Thời điểm lý tưởng để thay chậu là đầu mùa xuân hoặc đầu mùa mưa, khi cây đang trong giai đoạn sinh trưởng.'
        },
        {
          heading: 'Thay chậu không làm cây "sốc"',
          body:
            'Chọn chậu mới lớn hơn chậu cũ khoảng 2–4 cm đường kính, không nên quá lớn vì đất thừa dễ đọng nước. Tưới ẩm đất trước khi nhấc cây, nhẹ nhàng gỡ bớt đất cũ ở lớp ngoài, cắt tỉa rễ khô rồi đặt cây vào giữa chậu. Sau khi thay chậu, để cây ở nơi râm mát 3–5 ngày và hạn chế bón phân trong 2 tuần đầu.'
        }
      ],
      tips: [
        'Chậu có lỗ thoát nước là điều kiện bắt buộc với hầu hết cây trồng chậu.',
        'Không nén đất quá chặt khi trồng để rễ còn không gian phát triển.',
        'Sau khi thay chậu, tưới nhẹ một lần để đất bám quanh rễ.'
      ]
    },
    {
      slug: 'dinh-duong',
      title: 'Dinh dưỡng & phòng bệnh cho cây trong nhà',
      excerpt: 'Bón phân đúng liều, vệ sinh lá và nhận biết sớm dấu hiệu bất thường sẽ giúp cây luôn xanh tươi, ít sâu bệnh.',
      image: 'assets/images/care/care-leaves',
      imageAlt: 'Cành lá xanh tươi được chăm sóc kỹ lưỡng',
      readTime: '5 phút đọc',
      tag: 'Dinh dưỡng & bệnh',
      intro:
        'Cây trong chậu có nguồn dinh dưỡng hạn chế hơn cây ngoài vườn. Bón phân hợp lý giúp cây ra lá mới đều và giữ màu xanh đẹp, nhưng bón quá nhiều lại dễ làm cháy rễ. Phòng bệnh luôn đơn giản hơn chữa bệnh.',
      sections: [
        {
          heading: 'Bón phân theo mùa, không theo cảm hứng',
          body:
            'Giai đoạn cây đang ra lá mới (thường là mùa xuân – mùa hè), bạn có thể dùng phân bón lỏng hữu cơ hoặc NPK cân đối, pha loãng bằng 1/2 liều khuyến nghị và bón mỗi 3–4 tuần. Vào mùa đông hoặc khi cây ngừng phát triển, hãy tạm ngưng bón phân. Không bón ngay sau khi thay chậu hoặc khi cây đang bị bệnh.'
        },
        {
          heading: 'Nhận biết sớm các dấu hiệu bất thường',
          body:
            'Lá vàng ở lá già phía dưới thường liên quan đến tưới nước hoặc thiếu dinh dưỡng. Đốm nâu lan rộng, lá nhũn hoặc có mùi lạ thường do úng rễ. Nhện đỏ và rệp sáp thích không khí khô, tĩnh; bạn sẽ thấy các chấm vàng li ti hoặc bông trắng nhỏ ở mặt dưới lá và kẽ lá. Hãy cách ly cây bị bệnh ngay để tránh lây lan.'
        },
        {
          heading: 'Vệ sinh lá và không gian sống',
          body:
            'Lau bụi lá bằng khăn ẩm 1–2 lần mỗi tháng giúp cây quang hợp tốt hơn. Với cây bị rệp sáp nhẹ, dùng bông tẩm cồn pha loãng lau sạch hoặc xịt nước xà phòng loãng rồi rửa lại. Giữ không gian quanh cây thoáng khí, tránh đặt quá sát nhau và kiểm tra mặt dưới lá mỗi tuần.'
        }
      ],
      tips: [
        'Pha phân loãng hơn khuyến nghị là cách an toàn cho người mới.',
        'Cách ly cây có dấu hiệu sâu bệnh ít nhất 2 tuần.',
        'Không bón phân cho cây đang héo hoặc vừa thay chậu.'
      ]
    }
  ];

  var POLICIES = {
    'giao-hang': {
      title: 'Chính sách giao hàng & kiểm nhận',
      updated: 'Cập nhật: 01/12/2026',
      intro: 'Mỗi chậu cây đều được đóng gói cẩn thận và vận chuyển bằng phương tiện phù hợp để cây đến tay bạn trong tình trạng khỏe mạnh nhất.',
      sections: [
        { heading: 'Phạm vi giao hàng', body: 'Mộc Lâm giao hàng toàn quốc. Nội thành TP. Hồ Chí Minh có thể sử dụng dịch vụ giao hỏa tốc trong 2 giờ (trong khung 08:00 – 20:00). Các tỉnh thành khác giao qua đối tác vận chuyển chuyên dụng cho cây cảnh.' },
        { heading: 'Phí và thời gian giao hàng', body: 'Giao hàng tiêu chuẩn: 35.000₫, miễn phí cho đơn hàng từ 499.000₫; thời gian 2–4 ngày làm việc. Giao hỏa tốc nội thành TP. Hồ Chí Minh: 65.000₫, nhận hàng trong 2 giờ sau khi xác nhận đơn. Đơn hàng đặt sau 17:00 có thể được xử lý vào sáng ngày làm việc kế tiếp.' },
        { heading: 'Đóng gói & vận chuyển', body: 'Cây được cố định gốc, bọc túi giữ ẩm cho bầu đất, dùng xốp hoặc giấy chèn quanh chậu và đóng thùng carton có lỗ thoáng. Với cây cao trên 1 mét, Mộc Lâm sử dụng thùng chuyên dụng và đóng khung bảo vệ tán lá.' },
        { heading: 'Kiểm nhận khi nhận hàng', body: 'Bạn được quyền mở kiểm tra tình trạng cây trước khi thanh toán cho nhân viên giao hàng. Nếu cây gãy cành nặng, dập nát hoặc không đúng sản phẩm đã đặt, hãy chụp ảnh và gửi cho Mộc Lâm trong vòng 24 giờ để được đổi mới hoặc hoàn tiền.' }
      ]
    },
    'doi-tra': {
      title: 'Chính sách đổi trả & bảo hành cây 30 ngày',
      updated: 'Cập nhật: 01/12/2026',
      intro: 'Chúng tôi cam kết đồng hành cùng bạn trong 30 ngày đầu tiên sau khi nhận cây. Nếu cây không khỏe, Mộc Lâm sẽ cùng bạn tìm nguyên nhân và đổi cây mới.',
      sections: [
        { heading: 'Cam kết 30 ngày', body: 'Trong vòng 30 ngày kể từ ngày nhận hàng, nếu cây có dấu hiệu suy yếu, thối rễ hoặc chết do lỗi từ vườn ươm (không do tưới quá nhiều, nắng gắt, hoặc bỏ bê), Mộc Lâm hỗ trợ đổi cây mới tương đương hoặc hoàn tiền theo thỏa thuận.' },
        { heading: 'Điều kiện áp dụng', body: 'Bạn cần cung cấp hình ảnh hoặc video tình trạng cây, thông tin đơn hàng và mô tả cách chăm sóc trong thời gian vừa qua. Cây cần còn nguyên chậu hoặc được trồng lại đúng hướng dẫn. Chính sách không áp dụng cho cây bị hư hại do thiên tai, va đập sau khi nhận hoặc cắt tỉa sai kỹ thuật.' },
        { heading: 'Đổi trả do vận chuyển', body: 'Với cây bị gãy cành, dập lá hoặc hư hỏng trong quá trình vận chuyển, vui lòng thông báo trong 24 giờ đầu tiên kèm ảnh chụp kiện hàng và cây. Mộc Lâm sẽ gửi cây thay thế hoặc hoàn tiền 100% giá trị sản phẩm.' },
        { heading: 'Quy trình gửi yêu cầu', body: 'Bạn có thể gửi yêu cầu qua hotline 028 7300 6868, email hello@moclam.vn hoặc form liên hệ trên website. Đội ngũ chăm sóc khách hàng phản hồi trong vòng 24 giờ làm việc và hướng dẫn cụ thể từng bước.' }
      ]
    },
    'bao-mat': {
      title: 'Chính sách bảo mật thông tin',
      updated: 'Cập nhật: 01/12/2026',
      intro: 'Mộc Lâm tôn trọng quyền riêng tư của bạn. Chính sách này giải thích cách thông tin được xử lý khi bạn sử dụng website.',
      sections: [
        { heading: 'Thông tin được thu thập', body: 'Khi đặt hàng hoặc gửi liên hệ, bạn có thể cung cấp họ tên, số điện thoại, email, địa chỉ nhận hàng và nội dung lời nhắn. Chúng tôi chỉ sử dụng những thông tin này để xử lý đơn hàng, hỗ trợ chăm sóc cây và phản hồi yêu cầu của bạn.' },
        { heading: 'Lưu trữ trên website demo', body: 'Phiên bản website này là bản demo chạy hoàn toàn phía trình duyệt. Giỏ hàng, đơn hàng, danh sách yêu thích và lời nhắn được lưu trong bộ nhớ cục bộ (localStorage) trên chính thiết bị của bạn và không được gửi đến bất kỳ máy chủ nào. Bạn có thể xóa dữ liệu này bất cứ lúc nào bằng cách xóa dữ liệu trình duyệt.' },
        { heading: 'Chia sẻ thông tin', body: 'Mộc Lâm không bán, cho thuê hay trao đổi thông tin khách hàng cho bên thứ ba vì mục đích thương mại. Khi website được triển khai chính thức cùng đơn vị vận chuyển, chỉ những thông tin cần thiết cho việc giao nhận mới được chia sẻ trong phạm vi cần thiết.' },
        { heading: 'Liên hệ về quyền riêng tư', body: 'Nếu có câu hỏi về cách xử lý dữ liệu, vui lòng gửi email đến hello@moclam.vn hoặc gọi hotline 028 7300 6868 trong giờ làm việc 08:00 – 20:00 hằng ngày.' }
      ]
    }
  };

  var FAQS = [
    {
      q: 'Tôi mới bắt đầu trồng cây, nên chọn loại nào?',
      a: 'Bạn hãy bắt đầu với Lưỡi Hổ, Kim Tiền, Trầu Bà hoặc Sen Đá — những loại chịu được sai sót nhỏ và không cần tưới nhiều. Nếu không chắc về ánh sáng nơi mình ở, hãy gọi hotline hoặc gửi ảnh góc đặt cây qua form liên hệ, Mộc Lâm sẽ gợi ý loại phù hợp nhất.'
    },
    {
      q: 'Phí giao hàng được tính như thế nào?',
      a: 'Giao tiêu chuẩn toàn quốc có phí 35.000₫ và miễn phí cho đơn từ 499.000₫. Với nội thành TP. Hồ Chí Minh, bạn có thể chọn giao hỏa tốc trong 2 giờ với phí 65.000₫. Phí cụ thể luôn được hiển thị rõ trước khi bạn đặt hàng.'
    },
    {
      q: 'Cây giao đến bị héo hoặc gãy lá thì sao?',
      a: 'Bạn hãy chụp ảnh cây và kiện hàng gửi cho Mộc Lâm trong vòng 24 giờ kể từ khi nhận. Chúng tôi sẽ đổi cây mới hoặc hoàn tiền theo Chính sách đổi trả & bảo hành 30 ngày. Những cây giao đi đều được kiểm tra sức khỏe trước khi đóng gói.'
    },
    {
      q: 'Tôi muốn đổi chậu hoặc mua kèm quà tặng thì làm thế nào?',
      a: 'Bạn có thể để lại ghi chú khi đặt hàng hoặc liên hệ trước để chọn mẫu chậu gốm, đất trồng và thiệp chúc. Phí đổi chậu được tính theo chênh lệch giá chậu thực tế, Mộc Lâm sẽ báo rõ trước khi xác nhận đơn.'
    },
    {
      q: 'Mộc Lâm có giao hàng ngoài TP. Hồ Chí Minh không?',
      a: 'Có. Mộc Lâm giao toàn quốc qua đối tác vận chuyển chuyên dụng cho cây cảnh, thời gian thường từ 2–4 ngày làm việc tùy khu vực. Với cây cồng kềnh hoặc bonsai cao cấp, nhân viên sẽ liên hệ trước để thống nhất thời gian giao phù hợp.'
    }
  ];

  var CITIES = [
    'TP. Hồ Chí Minh',
    'Hà Nội',
    'Đà Nẵng',
    'Hải Phòng',
    'Cần Thơ',
    'Huế',
    'Khánh Hòa',
    'Lâm Đồng',
    'Quảng Ninh',
    'Thanh Hóa',
    'Nghệ An',
    'Tây Ninh'
  ];

  /* Tra cứu nhanh */
  var categoryMap = {};
  CATEGORIES.forEach(function (c) { categoryMap[c.slug] = c; });
  var productMap = {};
  PRODUCTS.forEach(function (p) { productMap[p.id] = p; });
  var guideMap = {};
  CARE_GUIDES.forEach(function (g) { guideMap[g.slug] = g; });

  global.MocLamData = {
    SHOP: SHOP,
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    CATEGORY_MAP: categoryMap,
    PRODUCT_MAP: productMap,
    GUIDE_MAP: guideMap,
    TESTIMONIALS: TESTIMONIALS,
    CARE_GUIDES: CARE_GUIDES,
    POLICIES: POLICIES,
    FAQS: FAQS,
    CITIES: CITIES
  };
})(window);
