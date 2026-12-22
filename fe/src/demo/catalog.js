// Local fixtures for the GitHub Pages demo only. No real inventory or bookings.
const image = file => process.env.PUBLIC_URL + '/images/homepage/' + file + '.png';

export const categories = [
  ['da-hoi', 'Váy dạ hội', 'cat_evening', 'Dáng dài, sắc đen và ánh kim'],
  ['ao-dai', 'Áo dài', 'cat_aodai', 'Nét duyên trong từng đường thêu'],
  ['du-tiec', 'Trang phục dự tiệc', 'cat_cocktail', 'Đầm cocktail và vest nữ'],
  ['vay-cuoi', 'Váy cưới', 'cat_wedding', 'Sắc trắng cho ngày trọng đại'],
].map(([_id, name, file, description]) => ({
  _id, name, image: image(file), description, isActive: true,
}));

const rows = [
  ['anh-kim', 'Váy dạ hội Ánh Kim', 'da-hoi', 'promo_evening', 'Vàng champagne', 420000, 36, '50%', 'Váy hai dây cổ chữ V, phủ ánh kim và xẻ tà. Phù hợp cho buổi tiệc tối hoặc gala.'],
  ['bach-lien', 'Áo dài Bạch Liên', 'ao-dai', 'cat_aodai', 'Trắng ngà', 180000, 29, '100%', 'Áo dài cổ cao với họa tiết thêu nhẹ ở cổ và tay áo. Gợi ý cho lễ ăn hỏi hoặc bộ ảnh kỷ yếu.'],
  ['ngoc-trai', 'Vest nữ Ngọc Trai', 'du-tiec', 'promo_modern', 'Kem', 260000, 16, '31%', 'Áo vest dáng dài phối quần ống rộng và áo lụa đồng tông. Phù hợp cho sự kiện và chụp ảnh chân dung.'],
  ['may-trang', 'Đầm trắng Mây', 'vay-cuoi', 'promo_white', 'Trắng', 650000, 23, '31%', 'Váy cưới tay ren dài, lưng khoét chữ V và tùng váy xòe rộng cho buổi lễ hoặc ảnh cưới trong studio.'],
  ['da-khuc', 'Váy dạ hội Dạ Khúc', 'da-hoi', 'cat_evening', 'Đen', 310000, 9, '100%', 'Đầm đen trễ vai với thân trên xếp nếp và chân váy xòe. Dễ kết hợp cùng trang sức ngọc trai.'],
  ['ha-my', 'Đầm cocktail Hạ My', 'du-tiec', 'cat_cocktail', 'Be ánh hồng', 220000, 8, '100%', 'Đầm ôm nhẹ, đính hạt theo đường cong của thân váy. Gợi ý cho đêm tiệc và lễ kỷ niệm.'],
  ['tinh-khoi', 'Váy cưới Tinh Khôi', 'vay-cuoi', 'cat_wedding', 'Trắng sữa', 520000, 6, '100%', 'Váy cưới sát nách, lưng chữ U và chân váy chữ A. Phom tối giản cho lễ cưới ngoài trời.'],
];

export const products = rows.map(([_id, name, category, file, color, pricePerDay, rentalCount, focus, description]) => ({
  _id, name, color, pricePerDay, rentalCount, description,
  categoryId: categories.find(c => c._id === category),
  images: [image(file)], imagePosition: focus + ' center',
  deposit: Math.ceil(pricePerDay / 100000) * 100000,
  minRentalDays: 1, maxRentalDays: 7, status: 'available',
  variants: ['S', 'M', 'L'].map((size, i) => ({
    _id: _id + '-' + size, size, availableStock: [2, 3, 1][i], status: 'available',
  })),
}));

const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

export function listProducts({ search = '', categoryId, subCategoryIds, minPrice = 0,
  maxPrice = Infinity, sort, page = 1, limit = 12 } = {}) {
  const ids = (categoryId || subCategoryIds || '').split(',').filter(Boolean);
  const terms = normalize(search).split(/\s+/);
  const matches = products.filter(p => {
    const words = normalize([p.name, p.categoryId.name, p.color, p.description].join(' '));
    return (!ids.length || ids.includes(p.categoryId._id)) &&
      p.pricePerDay >= minPrice && p.pricePerDay <= maxPrice &&
      terms.every(term => words.includes(term));
  });
  if (sort === 'price_asc') matches.sort((a, b) => a.pricePerDay - b.pricePerDay);
  if (sort === 'price_desc') matches.sort((a, b) => b.pricePerDay - a.pricePerDay);
  if (sort === 'popular') matches.sort((a, b) => b.rentalCount - a.rentalCount);
  if (sort === 'oldest') matches.reverse();
  return {
    costumes: matches.slice((page - 1) * limit, page * limit),
    pagination: { totalItems: matches.length, totalPages: Math.max(1, Math.ceil(matches.length / limit)) },
  };
}

export function topRentals(limit) {
  const { costumes } = listProducts({ sort: 'popular', limit });
  return { items: costumes.map(costume => ({ costume, rentalCount: costume.rentalCount })) };
}
