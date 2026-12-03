const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/chargestore')
    .then(() => console.log('MongoDB ulandi...'))
    .catch(err => console.error(err));

const productSchema = new mongoose.Schema({
    title: String,
    category: String,
    spec: String,
    price: Number,
    badge: String,
    image: String
});

const Product = mongoose.model('Product', productSchema);

const sampleProducts = [
    {
        title: "Apple iPhone Ekran (Original)",
        category: "Ekran",
        spec: "iPhone 11/12/13/14 kompatibil, original sifat",
        price: 650000,
        badge: "TOP",
        image: "https://picsum.photos/300/220?random=21"
    },
    {
        title: "Apple iPhone Batareya (Original)",
        category: "Batareya",
        spec: "Li-ion, 3000-4000mAh qator modellarga mos",
        price: 300000,
        badge: null,
        image: "https://picsum.photos/300/220?random=22"
    },
    {
        title: "Apple iPhone Orqa Qopqoq (Glass)",
        category: "Korpus",
        spec: "Orqa shisha qopqoq, ranglar: qora, oq, ko'k",
        price: 120000,
        badge: null,
        image: "https://picsum.photos/300/220?random=23"
    },
    {
        title: "Apple iPhone Kamera Moduli (Old)",
        category: "Kamera",
        spec: "Old kamera modul, yuqori sifat",
        price: 220000,
        badge: null,
        image: "https://picsum.photos/300/220?random=24"
    },
    {
        title: "Samsung Galaxy Ekran (Original)",
        category: "Ekran",
        spec: "Galaxy S20/S21/S22 seriyalari uchun AMOLED",
        price: 600000,
        badge: "YANGI",
        image: "https://picsum.photos/300/220?random=25"
    },
    {
        title: "Samsung Galaxy Batareya",
        category: "Batareya",
        spec: "Original batareya, 3500-5000mAh modellarga mos",
        price: 280000,
        badge: null,
        image: "https://picsum.photos/300/220?random=26"
    },
    {
        title: "Samsung Zaryad Porti (Dock)",
        category: "Zaryad Porti",
        spec: "Type-C port, zaryad va ma'lumot almashinuvi",
        price: 60000,
        badge: null,
        image: "https://picsum.photos/300/220?random=27"
    },
    {
        title: "Xiaomi Ekran (Original/AMOLED)",
        category: "Ekran",
        spec: "Redmi va Mi seriyalari uchun mos AMOLED/LCD",
        price: 180000,
        badge: null,
        image: "https://picsum.photos/300/220?random=28"
    },
    {
        title: "Xiaomi Batareya (Original)",
        category: "Batareya",
        spec: "Power Bank ichida ishlatiladigan tipdagi batareya",
        price: 95000,
        badge: null,
        image: "https://picsum.photos/300/220?random=29"
    },
    {
        title: "Huawei Ekran (LCD/AMOLED)",
        category: "Ekran",
        spec: "Huawei P seriyalari uchun mos ekran",
        price: 240000,
        badge: null,
        image: "https://picsum.photos/300/220?random=30"
    },
    {
        title: "Huawei Kamera Moduli",
        category: "Kamera",
        spec: "Orqa kamera modul, professional sifat",
        price: 200000,
        badge: null,
        image: "https://picsum.photos/300/220?random=31"
    },
    {
        title: "Oppo/Realme Ekran (Original)",
        category: "Ekran",
        spec: "Oppo/Realme seriyalari uchun mos ekran",
        price: 150000,
        badge: null,
        image: "https://picsum.photos/300/220?random=32"
    },
    {
        title: "Oppo Batareya",
        category: "Batareya",
        spec: "Original zaryadlash va uzoq umr",
        price: 90000,
        badge: null,
        image: "https://picsum.photos/300/220?random=33"
    },
    {
        title: "Generic Telefon Zaryad Kabeli (Type-C)",
        category: "Kabel",
        spec: "To'qilgan kabel, tez zaryadlash qo'llab-quvaytlanadi",
        price: 25000,
        badge: null,
        image: "https://picsum.photos/300/220?random=34"
    },
    {
        title: "Generic Tempered Glass (Ekran Himoya)",
        category: "Aksessuar",
        spec: "Turli modellar uchun 9H temperlangan shisha",
        price: 12000,
        badge: "AKSIYA",
        image: "https://picsum.photos/300/220?random=35"
    },
    {
        title: "iPhone Orqa Kamera Lens (Ta'mirlash)",
        category: "Kamera",
        spec: "Linza o'zgartirish uchun ehtiyot qism",
        price: 45000,
        badge: null,
        image: "https://picsum.photos/300/220?random=36"
    },
    {
        title: "Samsung Orqa Qopqoq (Back Cover)",
        category: "Korpus",
        spec: "Orqa qopqoq, toza va yangi ko'rinish",
        price: 40000,
        badge: null,
        image: "https://picsum.photos/300/220?random=37"
    },
    {
        title: "Xiaomi Kamera Moduli (Orqa)",
        category: "Kamera",
        spec: "Orqa kamera modul - yuqori sifati bilan",
        price: 110000,
        badge: null,
        image: "https://picsum.photos/300/220?random=38"
    },
    {
        title: "Huawei Zaryad Porti (Type-C)",
        category: "Zaryad Porti",
        spec: "Uzun umr va barqaror aloqa",
        price: 45000,
        badge: null,
        image: "https://picsum.photos/300/220?random=39"
    },
    {
        title: "Apple Lightning Port (Ta'mirlash)",
        category: "Zaryad Porti",
        spec: "iPhone Lightning port almashtirish qismi",
        price: 55000,
        badge: null,
        image: "https://picsum.photos/300/220?random=40"
    },
    {
        title: "Samsung Sensor (Fingerprint/Home)",
        category: "Sensor",
        spec: "Barmoq izini o'qish uchun sensor elementi",
        price: 70000,
        badge: null,
        image: "https://picsum.photos/300/220?random=41"
    },
    {
        title: "Universal Motherboard Ta'mirlash Qismi",
        category: "Plata",
        spec: "Asosiy plata uchun ehtiyot qismlar",
        price: 350000,
        badge: "XUSUSIY",
        image: "https://picsum.photos/300/220?random=42"
    },
    {
        title: "Xiaomi Orqa Qopqoq (Plastik)",
        category: "Korpus",
        spec: "Turli ranglarda plastik orqa qopqoq",
        price: 25000,
        badge: null,
        image: "https://picsum.photos/300/220?random=43"
    },
    {
        title: "Oppo Kamera Lens (Old)",
        category: "Kamera",
        spec: "Old kamera uchun lens almashtirish",
        price: 48000,
        badge: null,
        image: "https://picsum.photos/300/220?random=44"
    },
    {
        title: "Realme Ekran (LCD)",
        category: "Ekran",
        spec: "Realme seriyalari uchun LCD/AMOLED variantlari",
        price: 140000,
        badge: null,
        image: "https://picsum.photos/300/220?random=45"
    },
    {
        title: "Generic SIM Tray (SIM Zargari)",
        category: "Korpus",
        spec: "SIM tray almashtirish qismi",
        price: 6000,
        badge: null,
        image: "https://picsum.photos/300/220?random=46"
    },
    {
        title: "iPhone Batareya (Premium)",
        category: "Batareya",
        spec: "Premium uzun umr, originalga yaqin",
        price: 360000,
        badge: "TOP",
        image: "https://picsum.photos/300/220?random=47"
    },
    {
        title: "Samsung Kamera Lens (Ta'mirlash)",
        category: "Kamera",
        spec: "Kamera linza almashtirish uchun ehtiyot qism",
        price: 52000,
        badge: null,
        image: "https://picsum.photos/300/220?random=48"
    },
    {
        title: "USB-C Dock Connector (Universal)",
        category: "Zaryad Porti",
        spec: "Turli telefonlar uchun universal Type-C connector",
        price: 35000,
        badge: null,
        image: "https://picsum.photos/300/220?random=49"
    },
    {
        title: "Ekran Ramkasi (Repair Frame)",
        category: "Korpus",
        spec: "Ekran almashtirish uchun ramka qismi",
        price: 22000,
        badge: null,
        image: "https://picsum.photos/300/220?random=50"
    }
];

const seedDB = async () => {
    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    console.log("Mahsulotlar bazaga muvaffaqiyatli qo'shildi!");
    mongoose.connection.close();
};

seedDB();