const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/new_ecommerce')
  .then(() => console.log('MongoDB Connected for Seeding'))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });

const sampleProducts = [
  {
    name: "Classic Chronograph",
    description: "A timeless masterpiece featuring a stainless steel case and a genuine leather strap. Water-resistant up to 50m.",
    price: 24999,
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=1999&auto=format&fit=crop",
    category: "Watches",
    countInStock: 15
  },
  {
    name: "Leather Messenger",
    description: "Handcrafted full-grain leather messenger bag with dedicated laptop sleeve and premium brass hardware.",
    price: 15999,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=1974&auto=format&fit=crop",
    category: "Bags",
    countInStock: 8
  },
  {
    name: "Minimalist Eyewear",
    description: "Lightweight titanium frames with polarized lenses offering 100% UV protection. Perfect for summer.",
    price: 12499,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=2080&auto=format&fit=crop",
    category: "Accessories",
    countInStock: 25
  },
  {
    name: "Onyx Signet Ring",
    description: "Sterling silver ring featuring a polished black onyx center stone. Minimalist and bold.",
    price: 9999,
    image: "https://images.unsplash.com/photo-1605100804763-247f67b2548e?q=80&w=2000&auto=format&fit=crop",
    category: "Jewelry",
    countInStock: 5
  },
  {
    name: "Cashmere Scarf",
    description: "100% pure Mongolian cashmere scarf. Extra soft, breathable, and warm.",
    price: 6999,
    image: "https://images.unsplash.com/photo-1520903074185-8eca362b3dce?q=80&w=2000&auto=format&fit=crop",
    category: "Accessories",
    countInStock: 30
  },
  {
    name: "Canvas Weekend Tote",
    description: "Durable heavyweight canvas tote with leather handles. Perfect for short trips.",
    price: 8999,
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?q=80&w=2000&auto=format&fit=crop",
    category: "Bags",
    countInStock: 12
  }
];

const importData = async () => {
  try {
    // Clear existing products
    await Product.deleteMany();
    
    // Insert dummy data
    await Product.insertMany(sampleProducts);
    
    console.log('Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error('Error importing data:', error);
    process.exit(1);
  }
};

importData();
