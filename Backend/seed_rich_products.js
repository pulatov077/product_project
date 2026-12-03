const mongoose = require('mongoose');
require('dotenv').config();
const Product = require('./Product');

const richProducts = [
    {
        title: 'Anker 65W GaN Tezkor Zaryadlash Bloki (3 Portli)',
        category: 'Kabel',
        spec: '65W Power Delivery, 2x Type-C + 1x USB-A, noutbuk va telefonlar uchun universal',
        price: 340000,
        badge: 'HIT',
        image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80',
        rating: 4.9,
        reviewsCount: 14,
        inStock: true,
        reviews: [
            { userName: 'Bekzod K.', rating: 5, comment: 'MacBook va iPhone ni bir vaqtda juda tez quvvatlaydi, qizimaydi!', createdAt: new Date() },
            { userName: 'Javohir T.', rating: 5, comment: 'Juda ixcham va baquvvat. Hamma zaryadniklarni bitta shu almashtirdi.', createdAt: new Date() }
        ]
    },
    {
        title: 'Apple MagSafe 15W Simsiz Zaryadlovchi (Original)',
        category: 'Kabel',
        spec: 'iPhone 12/13/14/15/16 uchun magnitli tezkor simsiz zaryadlash',
        price: 380000,
        badge: 'TOP',
        image: 'https://images.unsplash.com/photo-1622445262464-84b14e0745b1?auto=format&fit=crop&w=900&q=80',
        rating: 4.8,
        reviewsCount: 9,
        inStock: true,
        reviews: [
            { userName: 'Sanjar O.', rating: 5, comment: 'Magniti juda kuchli yopishadi, original sifat.', createdAt: new Date() }
        ]
    },
    {
        title: 'Baseus 20000mAh 65W Power Bank (Display bilan)',
        category: 'Power Bank',
        spec: '65W PD tezkor quvvatlash, LED foiz ko\'rsatkichi, metall korpus, noutbuklarga mos',
        price: 450000,
        badge: 'YANGI',
        image: 'https://images.unsplash.com/photo-1609592424369-0268ec3b7b65?auto=format&fit=crop&w=900&q=80',
        rating: 5.0,
        reviewsCount: 18,
        inStock: true,
        reviews: [
            { userName: 'Ulugbek M.', rating: 5, comment: 'Safari paytida telefonni 4-5 marta to\'ldirishga yetdi. Zo\'r mahsulot!', createdAt: new Date() }
        ]
    },
    {
        title: 'Xiaomi 10000mAh Ultra Slim Power Bank (22.5W)',
        category: 'Power Bank',
        spec: 'Qulay cho\'ntakbop o\'lcham, Type-C ikki tomonlama tezkor zaryadlash',
        price: 195000,
        badge: 'AKSIYA',
        image: 'https://images.unsplash.com/photo-1594818379496-da1e345b0ded?auto=format&fit=crop&w=900&q=80',
        rating: 4.7,
        reviewsCount: 22,
        inStock: true,
        reviews: [
            { userName: 'Nodirbek S.', rating: 5, comment: 'Yengil va ingichka, sumkada deyarli joy egallamaydi.', createdAt: new Date() }
        ]
    },
    {
        title: 'Baseus Neylon O\'rilgan Type-C to Lightning Kabel (100W)',
        category: 'Kabel',
        spec: '2 metr, mustahkam metall uchlik, uzilmaydigan neylon qoplama',
        price: 45000,
        badge: 'HIT',
        image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
        rating: 4.9,
        reviewsCount: 31,
        inStock: true,
        reviews: [
            { userName: 'Azizjon R.', rating: 5, comment: 'Kabel sifati zo\'r, 6 oy bo\'ldi uzilmasdan ishlayapti.', createdAt: new Date() }
        ]
    },
    {
        title: 'Baseus 100W Type-C to Type-C Tezkor Zaryad Kabeli',
        category: 'Kabel',
        spec: 'E-Marker chip bilan, 5A quvvat o\'tkazuvchanligi, 480Mbps tezlik',
        price: 50000,
        badge: 'TOP',
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
        rating: 4.8,
        reviewsCount: 16,
        inStock: true,
        reviews: [
            { userName: 'Kamol D.', rating: 5, comment: 'Samsung S23 Ultra uchun super tez zaryad beryapti.', createdAt: new Date() }
        ]
    },
    {
        title: 'Apple iPhone 13 / 14 Batareya (Original TI Chip)',
        category: 'Batareya',
        spec: 'Original TI nazoratchi chipi, 3227mAh, sog\'lomlik holatini 100% ko\'rsatadi',
        price: 320000,
        badge: 'ORIGINAL',
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=900&q=80',
        rating: 4.9,
        reviewsCount: 27,
        inStock: true,
        reviews: [
            { userName: 'Shaxboz A.', rating: 5, comment: 'Usta o\'rnatib berdi, zaryadi kun bo\'yi bemalol yetadi.', createdAt: new Date() }
        ]
    },
    {
        title: 'Samsung Galaxy S22/S23 Batareya (Original)',
        category: 'Batareya',
        spec: '3900mAh, original Samsung komponentlari, 6 oy rasmiy kafolat',
        price: 280000,
        badge: 'KAFOLAT',
        image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
        rating: 4.8,
        reviewsCount: 12,
        inStock: true,
        reviews: [
            { userName: 'Dilshod B.', rating: 5, comment: 'Telefonim yangiday bo\'lib qoldi, quvvat ushlashi a\'lo.', createdAt: new Date() }
        ]
    },
    {
        title: 'Apple iPhone 13 Pro AMOLED Ekran (Original Displey)',
        category: 'Ekran',
        spec: 'Super Retina XDR, 120Hz ProMotion, True Tone dasturlanadi, yuqori yorqinlik',
        price: 1250000,
        badge: 'ORIGINAL',
        image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
        rating: 5.0,
        reviewsCount: 8,
        inStock: true,
        reviews: [
            { userName: 'Farrux T.', rating: 5, comment: 'Rangi, sensori zavodskoy bilan bir xil, 120Hz muammosiz ishlaydi.', createdAt: new Date() }
        ]
    },
    {
        title: 'Samsung Galaxy A53/A54 Super AMOLED Ekran',
        category: 'Ekran',
        spec: '120Hz yangilanish, barmoq izi skaneri ishlaydi, original matritsa',
        price: 680000,
        badge: 'TOP',
        image: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?auto=format&fit=crop&w=900&q=80',
        rating: 4.8,
        reviewsCount: 15,
        inStock: true,
        reviews: [
            { userName: 'Rustam Q.', rating: 5, comment: 'Sifatiga gap yo\'q, barmoq izi tez ishlayapti.', createdAt: new Date() }
        ]
    },
    {
        title: 'Xiaomi Redmi Note 12 AMOLED Ekran Moduli',
        category: 'Ekran',
        spec: 'Original sifat, to\'liq sensorli blok, ramka bilan yig\'ilgan',
        price: 360000,
        badge: 'AKSIYA',
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80',
        rating: 4.7,
        reviewsCount: 19,
        inStock: true,
        reviews: [
            { userName: 'Sherzod Y.', rating: 5, comment: 'Usta 15 minutda qo\'yib berdi, sensori silliq ishlayapti.', createdAt: new Date() }
        ]
    },
    {
        title: 'Baseus Magnitli Avtomobil Simsiz Zaryadlagichi (15W)',
        category: 'Aksessuar',
        spec: 'Deflektorga mustahkam mahkamlanadi, 360 daraja buriladi, avtomatik qisqich',
        price: 210000,
        badge: 'YANGI',
        image: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=900&q=80',
        rating: 4.9,
        reviewsCount: 24,
        inStock: true,
        reviews: [
            { userName: 'Akmal H.', rating: 5, comment: 'Mashinada juda qulay, telefon tushib ketmaydi va tez zaryadlaydi.', createdAt: new Date() }
        ]
    },
    {
        title: '9H Qattiqlikdagi To\'liq Qoplovchi Zirhli Shisha (2 dona)',
        category: 'Aksessuar',
        spec: 'Oleofob qoplama, barmoq izlari qoldirmaydi, 9H mustahkamlik, ramka bilan',
        price: 35000,
        badge: '2 TA 1 DA',
        image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
        rating: 4.9,
        reviewsCount: 42,
        inStock: true,
        reviews: [
            { userName: 'Ziyoda M.', rating: 5, comment: 'O\'zim bemalol yopishtirdim, pufakchalar qolmadi.', createdAt: new Date() }
        ]
    },
    {
        title: 'iPhone 13/14 Type-C va Zaryad Platasi (Microphone bilan)',
        category: 'Zaryad Porti',
        spec: 'Original zaryadlash shleyfi, mikrofon va antenna integratsiyalangan',
        price: 95000,
        badge: 'ORIGINAL',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
        rating: 4.8,
        reviewsCount: 11,
        inStock: true,
        reviews: [
            { userName: 'Oybek N.', rating: 5, comment: 'Zaryad olmay qolgandi, shuni qo\'ygandan keyin muammo yo\'qoldi.', createdAt: new Date() }
        ]
    },
    {
        title: 'Samsung Type-C Tezkor Zaryad Porti Shleyfi',
        category: 'Zaryad Porti',
        spec: 'Fast Charge va OTG qo\'llab-quvvatlaydi, audio va mikrofon integratsiyasi',
        price: 75000,
        badge: 'TOP',
        image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
        rating: 4.7,
        reviewsCount: 9,
        inStock: true,
        reviews: [
            { userName: 'Jasur S.', rating: 5, comment: 'Juda yaxshi, tez quvvatlash rejimiga o\'tyapti.', createdAt: new Date() }
        ]
    },
    {
        title: 'Apple iPhone 14 Pro Max Orqa Shisha Qopqog\'i',
        category: 'Korpus',
        spec: 'Katta teshikli (kamera olib tashlanmasdan o\'rnatiladi), original ranglar',
        price: 150000,
        badge: 'TOP',
        image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80',
        rating: 4.9,
        reviewsCount: 14,
        inStock: true,
        reviews: [
            { userName: 'Ravshan K.', rating: 5, comment: 'Ranglar Deep Purple original bilan 100% mos tushdi.', createdAt: new Date() }
        ]
    }
];

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/chargestore');
        console.log('MongoDB ulandi...');
        await Product.deleteMany({});
        console.log('Eski mahsulotlar tozalandi.');
        await Product.insertMany(richProducts);
        console.log(`Muvaffaqiyatli ${richProducts.length} ta boyitilgan mahsulot yuklandi!`);
        process.exit(0);
    } catch (e) {
        console.error('Seed xatosi:', e);
        process.exit(1);
    }
}

seedData();
