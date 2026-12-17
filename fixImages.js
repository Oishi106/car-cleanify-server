const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./config/db');
const Product = require('./models/Product');
const ShopProduct = require('./models/ShopProduct');

const imageByName = {
  'Basic Exterior Wash': 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1200&q=85',
  'Interior Vacuum Cleaning': 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
  'Premium Full Wash': 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1200&q=85',
  'Engine Bay Cleaning': 'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=85',
  'Ceramic Coating': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
  'Wax Polish Service': 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85',
  'Seat Shampoo Cleaning': 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
  'Leather Seat Care': 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
  'Headlight Restoration': 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85',
  'Undercarriage Wash': 'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1200&q=85',
  'Express Car Wash': 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1200&q=85',
  'SUV Deep Cleaning': 'https://images.unsplash.com/photo-1517524206127-48bbd363f3d7?auto=format&fit=crop&w=1200&q=85',
  'Truck Wash Service': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85',
  'Motorbike Detailing': 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=85',
  'Interior Sanitization': 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
  'Waterless Car Wash': 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1200&q=85',
  'Paint Protection Film': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
  'Convertible Roof Cleaning': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85',
  'Luxury Car Detailing': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85',
  'Monthly Cleaning Subscription': 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1200&q=85',
  'Premium Car Shampoo': 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1200&q=85',
  'Microfiber Cleaning Towel': 'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1200&q=85',
  'Tire Shine Spray': 'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1200&q=85',
  'Interior Dashboard Polish': 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
  'Portable Vacuum Cleaner': 'https://images.unsplash.com/photo-1493238792000-8113da705763?auto=format&fit=crop&w=1200&q=85',
  'Foam Wash Gun': 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&w=1200&q=85',
  'Leather Seat Cleaner': 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85',
  'Car Glass Cleaner': 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=85',
  'Premium Car Wax': 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=85'
};

const run = async () => {
  await connectDB();

  let updatedCount = 0;
  for (const [name, image] of Object.entries(imageByName)) {
    const r1 = await Product.updateMany({ name, image: /i\.ibb\.co/i }, { $set: { image } });
    const r2 = await ShopProduct.updateMany({ name, image: /i\.ibb\.co/i }, { $set: { image } });
    updatedCount += (r1.modifiedCount || 0) + (r2.modifiedCount || 0);
  }

  console.log(`✅ Updated ${updatedCount} broken ImgBB image URLs cleanly.`);
  process.exit(0);
};

run().catch((err) => {
  console.error('❌ Image migration failed:', err.message);
  process.exit(1);
});
