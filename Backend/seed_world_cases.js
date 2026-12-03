const mongoose = require('mongoose');
const Product = require('./Product');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/chargestore';

const worldCases = [
    // --- 1. APPLE IPHONE SERIES ---
    {
        title: "Apple iPhone 16 Pro Max Yangi Zirhli MagSafe Titanium Chexol",
        category: "Chexol",
        price: 145000,
        badge: "YANGI 2026",
        spec: "Titanium ramka bilan uyg'unlashgan N52 kuchli MagSafe magniti, kamera boshqaruv tugmasi (Camera Control) uchun ochiq o'yiq, 3 metr balandlikdan tushishga chidamli",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 24,
        reviews: [
            { userName: "Farruxbek", rating: 5, comment: "iPhone 16 Pro Max uchun ayni muddao, kamera tugmasi juda qulay ochilgan!" },
            { userName: "Javlon", rating: 5, comment: "MagSafe zaryadkaga shartta yopishadi, sifati bomba!" }
        ]
    },
    {
        title: "Apple iPhone 16 / 16 Plus Rangli Suyuq Silikon Chexol (Mikrofibra)",
        category: "Chexol",
        price: 110000,
        badge: "HIT",
        spec: "Ichki yumshoq baxmal mikrofibra qoplamasi korpusni chizilishdan saqlaydi, suyuq silikon materiali qo'ldan sirg'anmaydi",
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 16,
        reviews: [
            { userName: "Shahlo", rating: 5, comment: "Ranglari juda nafis, chang va kir yuqmaydi!" }
        ]
    },
    {
        title: "Apple iPhone 15 Pro Max Titanium Silikon Chexol (MagSafe bilan)",
        category: "Chexol",
        price: 125000,
        badge: "ORIGINAL",
        spec: "Yumshoq mikrofibra astar, kuchli MagSafe magniti, kamera va ekran himoya qirralari, barmoq izi qolmaydi",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 18,
        reviews: [
            { userName: "Oybek", rating: 5, comment: "Qo'lda juda yoqimli ushlanadi, sifati a'lo!" },
            { userName: "Nodirbek", rating: 5, comment: "MagSafe juda kuchli ushlaydi, originalidan qolishmaydi." }
        ]
    },
    {
        title: "Apple iPhone 15 / 15 Plus Ultra Shaffof Anti-Yellowing Chexol",
        category: "Chexol",
        price: 80000,
        badge: "TOP",
        spec: "Germaniya Bayer sarig'aymaydigan materiali, burchaklardagi havo yostiqchalari (Air Armor), kuchli magnit",
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 12,
        reviews: [
            { userName: "Bekzod", rating: 5, comment: "Shaffofligi tiniq, tushib ketganda yaxshi himoya qildi." }
        ]
    },
    {
        title: "Apple iPhone 14 Pro / 14 Pro Max Premium Eko-Teri MagSafe Chexol",
        category: "Chexol",
        price: 140000,
        badge: "PREMIUM",
        spec: "Haqiqiy luks teri hissi, anodlangan metall tugmalar, to'liq MagSafe ekotizimini quvvatlash",
        image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 19,
        reviews: [
            { userName: "Bobur", rating: 5, comment: "Klassik kostyum-shim bilan juda yarashadi, luks darajada." }
        ]
    },
    {
        title: "Apple iPhone 14 / 13 Shaffof N52 Magnit Zirhli Chexol",
        category: "Chexol",
        price: 85000,
        badge: "HIT",
        spec: "Yengil polikarbonat va egiluvchan TPU, zarbaga qarshi harbiy MIL-STD sinovidan o'tgan",
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 31,
        reviews: [
            { userName: "Sardor", rating: 5, comment: "Telefonning o'z rangi ko'rinib turadi, sarg'aymaydi." }
        ]
    },
    {
        title: "Apple iPhone 13 Pro / 13 Pro Max Mat Qora Karbon Chexol",
        category: "Chexol",
        price: 65000,
        badge: "SUPER NARX",
        spec: "Ultra yupqa 0.6mm uglerod tolasini eslatuvchi mot tekstura, barmoq izlarini mutlaqo qoldirmaydi",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
        rating: 4.8,
        reviewsCount: 14,
        reviews: [
            { userName: "Alisher", rating: 5, comment: "Yupqa va yengil, cho'ntakda joy egallamaydi." }
        ]
    },
    {
        title: "Apple iPhone 12 / 12 Pro 360 Ring-Holder Magnit Chexol",
        category: "Chexol",
        price: 75000,
        badge: "TOP",
        spec: "360 daraja aylanuvchi orqa halqa-ushlagich va avtomobil magnit ushlagichlariga mos metall plastina",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 22,
        reviews: [
            { userName: "Ibrohim", rating: 5, comment: "Mashinada magnitga qo'yish uchun juda qulay!" }
        ]
    },
    {
        title: "Apple iPhone 11 / 11 Pro Yumshoq Soft-Touch Silikon Chexol",
        category: "Chexol",
        price: 55000,
        badge: "AKSIYA",
        spec: "Eng ommabop klassik qora, ko'k va yashil ranglardagi elastik silikon chexol",
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
        rating: 4.8,
        reviewsCount: 40,
        reviews: [
            { userName: "Zafar", rating: 5, comment: "Hamyonbop va sifatli." }
        ]
    },

    // --- 2. SAMSUNG GALAXY SERIES ---
    {
        title: "Samsung Galaxy S24 Ultra Smart Clear View Kitobcha Chexol",
        category: "Chexol",
        price: 145000,
        badge: "TOP",
        spec: "Vaqt va bildirishnomalarni ko'rsatuvchi interaktiv oyna, S-Pen joylashuvi, 360 daraja to'liq himoya",
        image: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 15,
        reviews: [
            { userName: "Sherzod", rating: 5, comment: "Oyna orqali qo'ng'iroqlarni olish juda qulay ekan." }
        ]
    },
    {
        title: "Samsung Galaxy S24 / S24+ Silikon Grip Ring Ushlagichli Chexol",
        category: "Chexol",
        price: 115000,
        badge: "HIT",
        spec: "Keng silikon tasma va barmoq halqasi orqali telefon qo'ldan tushib ketmaydi, mat yorqin dizayn",
        image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 11,
        reviews: [
            { userName: "Rustam", rating: 5, comment: "Bir qo'lda foydalanishda tasma juda asqotadi." }
        ]
    },
    {
        title: "Samsung Galaxy S23 Ultra / S23 Zarbaga Chidamli Rugged Armor Chexol",
        category: "Chexol",
        price: 95000,
        badge: "ZIRHLI",
        spec: "Harbiy standart darajasidagi mustahkam polimer, kamera linzalarini himoyalovchi baland qirralar",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 17,
        reviews: [
            { userName: "Davron", rating: 5, comment: "S23 Ultra ekrani qayrilgan joylarini ham zo'r yopib turadi." }
        ]
    },
    {
        title: "Samsung Galaxy Z Fold 5 / Z Fold 6 Menteqa Himoyali S-Pen Chexol",
        category: "Chexol",
        price: 175000,
        badge: "PREMIUM",
        spec: "Buklanish mexanizmi (Hinge) to'liq himoyalangan, maxsus S-Pen ushlagich uyasi va stoyka (kickstand)",
        image: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 9,
        reviews: [
            { userName: "Ulug'bek", rating: 5, comment: "Fold uchun eng mukammal chexol, menteqasi ham himoyada." }
        ]
    },
    {
        title: "Samsung Galaxy Z Flip 5 / Z Flip 6 Magnit Halqali Ultra Slim Chexol",
        category: "Chexol",
        price: 120000,
        badge: "YANGI",
        spec: "Tashqi Flex Window displeyini to'liq ochiq qoldiruvchi, rangli shaffof polikarbonat",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 13,
        reviews: [
            { userName: "Madina", rating: 5, comment: "Flip telefonimga juda chiroyli tushdi, xursandman." }
        ]
    },
    {
        title: "Samsung Galaxy A55 / A54 5G Shaffof Zarbaga Chidamli Chexol",
        category: "Chexol",
        price: 60000,
        badge: "TOP SAVDO",
        spec: "Havo yostiqchalari bilan jihozlangan 4 burchak, sarg'aymaydigan akril orqa fon",
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
        rating: 4.8,
        reviewsCount: 35,
        reviews: [
            { userName: "Mirjalol", rating: 5, comment: "A54 uchun eng zo'r variant, arzon va baquvvat." }
        ]
    },
    {
        title: "Samsung Galaxy A35 / A34 Mat Karbon Zirhli Chexol",
        category: "Chexol",
        price: 50000,
        badge: "SUPER NARX",
        spec: "G'adir-budur ushlash qulayligi, barmoq izi va changga chidamli mot sirt",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
        rating: 4.8,
        reviewsCount: 20,
        reviews: [
            { userName: "Temur", rating: 5, comment: "Kiygizganda juda ixcham turadi." }
        ]
    },
    {
        title: "Samsung Galaxy A15 / A14 Asl Rangli Silikon Himoya Chexol",
        category: "Chexol",
        price: 45000,
        badge: "HAMYONBOP",
        spec: "Har qanday telefon rangiga mos elastik TPU silikon, barcha tugma va teshiklar aniq kesilgan",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
        rating: 4.7,
        reviewsCount: 28,
        reviews: [
            { userName: "Otabek", rating: 5, comment: "A15 ga ideal mos keldi." }
        ]
    },

    // --- 3. XIAOMI, REDMI & POCO SERIES ---
    {
        title: "Xiaomi 14 Ultra / 14 Pro Kamera Linzalari Himoyali Eko-Teri Chexol",
        category: "Chexol",
        price: 135000,
        badge: "ORIGINAL",
        spec: "Katta dumaloq Leica kamera modulini 100% o'rab turuvchi metall bezakli halqa va luks eko-teri",
        image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 16,
        reviews: [
            { userName: "Shohruh", rating: 5, comment: "Xiaomi 14 Ultra ning kamerasini to'liq himoya qildi, judayam boy ko'rinadi!" }
        ]
    },
    {
        title: "Xiaomi 13T / 13T Pro Mat Muzlagan Shisha Effekti Soft TPU Chexol",
        category: "Chexol",
        price: 70000,
        badge: "HIT",
        spec: "Muzlagan mat yarim shaffof orqa sirt, rangli elastik burchaklar",
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 14,
        reviews: [
            { userName: "Mansur", rating: 5, comment: "Qo'lda sirpanmaydi, kamerasini yaxshi himoya qiladi." }
        ]
    },
    {
        title: "Redmi Note 13 Pro+ / 13 Pro 5G Karbon Zirhli Shtativli Chexol",
        category: "Chexol",
        price: 65000,
        badge: "TOP SAVDO",
        spec: "Video tomosha qilish uchun ochiluvchi orqa stoyka (kickstand) va mustahkam karbon tekstura",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 30,
        reviews: [
            { userName: "Anvar", rating: 5, comment: "Kinosini qo'yib ko'rish uchun orqa oyog'i zo'r ishlaydi!" }
        ]
    },
    {
        title: "Redmi Note 12 / 12 Pro Candy Color Yumshoq Silikon Chexol",
        category: "Chexol",
        price: 45000,
        badge: "SUPER NARX",
        spec: "Yorqin ranglar, ichki mikrofibra qoplamasi, to'liq kamera himoya qoplamasi",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
        rating: 4.8,
        reviewsCount: 25,
        reviews: [
            { userName: "Nilufar", rating: 5, comment: "Pushti rangi juda yoqdi, yumshoqqina." }
        ]
    },
    {
        title: "Redmi 13C / Redmi 12 Shaffof Zarbaga Chidamli Burchakli Chexol",
        category: "Chexol",
        price: 40000,
        badge: "AKSIYA",
        spec: "Burchaklarida mustahkamlangan havo yostiqlari, mikro-nuqtali yopishib qolmaydigan ichki sirt",
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
        rating: 4.7,
        reviewsCount: 19,
        reviews: [
            { userName: "Kozim", rating: 5, comment: "Oddiy va sifatli chexol." }
        ]
    },
    {
        title: "POCO X6 Pro / X5 Pro Kiberpank Mecha Gaming Zirhli Chexol",
        category: "Chexol",
        price: 75000,
        badge: "GAMING",
        spec: "O'yinlar uchun maxsus mexanik sovutish dizayni, sirg'alishga qarshi agressiv qirralar",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 27,
        reviews: [
            { userName: "Doston", rating: 5, comment: "PUBG o'ynaganda qo'l terlamaydi, ushlash juda qulay!" }
        ]
    },
    {
        title: "POCO F6 / F5 Pro Sovutish Teshiklariga Ega Bumper Chexol",
        category: "Chexol",
        price: 80000,
        badge: "HIT",
        spec: "Protsessor issiqligini tarqatuvchi orqa mikroporali metall setka paneli",
        image: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 18,
        reviews: [
            { userName: "Jahongir", rating: 5, comment: "Telefon uncha qizimaydi, stili ham zo'r." }
        ]
    },

    // --- 4. GOOGLE PIXEL, HONOR, HUAWEI, ONEPLUS, INFINIX, TECNO ---
    {
        title: "Google Pixel 8 Pro / Pixel 8 Kamera Visor Himoyali Asl Silikon Chexol",
        category: "Chexol",
        price: 110000,
        badge: "ORIGINAL",
        spec: "Pixel ning mashhur gorizontal kamera chizig'ini to'liq qoplovchi, barmoq izi qolmaydigan mot silikon",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 14,
        reviews: [
            { userName: "Eldor", rating: 5, comment: "Pixel 8 Pro uchun topilmas chexol, juda mos tushdi!" }
        ]
    },
    {
        title: "Honor Magic 6 Pro / Honor 90 Ultra Slim Mat Luxury Chexol",
        category: "Chexol",
        price: 85000,
        badge: "TOP",
        spec: "Kamera halqasi oltin qirrali, barmoq izi va yog' dog'lariga qarshi oleofob qoplama",
        image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 12,
        reviews: [
            { userName: "Dilshod", rating: 5, comment: "Honor 90 ga juda yarashdi, korpusini qalinlashtirmaydi." }
        ]
    },
    {
        title: "Huawei Pura 70 Ultra / Mate 60 Pro Magnit Halqali Premium Chexol",
        category: "Chexol",
        price: 130000,
        badge: "PREMIUM",
        spec: "Uchburchak Pura kamera moduliga mos maxsus metall hoshiya, MagSafe simsiz quvvatlashni qo'llaydi",
        image: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80",
        rating: 5.0,
        reviewsCount: 11,
        reviews: [
            { userName: "Abdurashid", rating: 5, comment: "Kamerasi qimmat telefon uchun eng to'g'ri himoya!" }
        ]
    },
    {
        title: "OnePlus 12 / 11 Sandstone Qumloq Teksturali Original Chexol",
        category: "Chexol",
        price: 90000,
        badge: "ORIGINAL",
        spec: "OnePlus ning an'anaviy toshdek g'adir-budur ushlanuvchi qumli sirti, mutlaq sirpanmaslik kafolati",
        image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=800&q=80",
        rating: 4.9,
        reviewsCount: 15,
        reviews: [
            { userName: "Xurshid", rating: 5, comment: "OnePlus ga xos uslub, qo'lda ajoyib his beradi." }
        ]
    },
    {
        title: "Infinix Note 40 / Hot 40 Pro Xrom Qirrali Shaffof MagSafe Chexol",
        category: "Chexol",
        price: 60000,
        badge: "HIT",
        spec: "Yaltiroq metallsimon galvanik qirralar va simsiz zaryadlash magnit halqasi",
        image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
        rating: 4.8,
        reviewsCount: 16,
        reviews: [
            { userName: "Akmal", rating: 5, comment: "Infinix Note 40 ga juda chiroyli turdi." }
        ]
    },
    {
        title: "Tecno Camon 30 / Spark 20 Gibrid Zirhli Himoya Chexol",
        category: "Chexol",
        price: 50000,
        badge: "SUPER NARX",
        spec: "Ikki qatlamli TPU + qattiq polikarbonat, kamera slayd qopqog'i bilan to'liq himoyalangan",
        image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=800&q=80",
        rating: 4.8,
        reviewsCount: 21,
        reviews: [
            { userName: "Azizbek", rating: 5, comment: "Kamerani yopib qo'yadigan qopqog'i borligi juda yoqdi." }
        ]
    }
];

async function seed() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log('MongoDB ga ulandi.');

        let addedCount = 0;
        for (const item of worldCases) {
            const existing = await Product.findOne({ title: item.title });
            if (!existing) {
                await Product.create(item);
                addedCount++;
                console.log(`+ Qo'shildi: ${item.title}`);
            } else {
                console.log(`= Allaqachon mavjud: ${item.title}`);
            }
        }

        const totalCases = await Product.countDocuments({ category: 'Chexol' });
        const totalAll = await Product.countDocuments();
        console.log(`\n✅ Muvaffaqiyatli yakunlandi!`);
        console.log(`🛡️ Jami Chexollar soni: ${totalCases} ta`);
        console.log(`📦 Do'kondagi jami mahsulotlar: ${totalAll} ta`);
        process.exit(0);
    } catch (err) {
        console.error('Xatolik:', err);
        process.exit(1);
    }
}

seed();
