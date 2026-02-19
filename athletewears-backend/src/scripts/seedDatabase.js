const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');
const Product = require('../models/Product');

dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB for seeding'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

const seedCategories = async () => {
  try {
    await Category.deleteMany({});
    console.log('🗑️  Existing categories deleted');
    
    const categories = [
      // Men Categories
      {
        name: 'Men',
        slug: 'men',
        gender: 'men',
        description: 'Men\'s sports and athleisure wear',
        displayOrder: 1,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/men.jpg'
      },
      {
        name: 'T-Shirts',
        slug: 'men-t-shirts',
        gender: 'men',
        description: 'Men\'s t-shirts',
        displayOrder: 2,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/tshirts.jpg'
      },
      {
        name: 'Oversized T-Shirts',
        slug: 'men-oversized-t-shirts',
        gender: 'men',
        description: 'Oversized fit t-shirts for men',
        displayOrder: 3,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/oversized.jpg'
      },
      {
        name: 'Hoodies',
        slug: 'men-hoodies',
        gender: 'men',
        description: 'Men\'s hoodies and sweatshirts',
        displayOrder: 4,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/hoodies.jpg'
      },
      {
        name: 'Bottom Wear',
        slug: 'men-bottomwear',
        gender: 'men',
        description: 'Men\'s pants, shorts, and track pants',
        displayOrder: 5,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/bottomwear.jpg'
      },
      
      // Women Categories
      {
        name: 'Women',
        slug: 'women',
        gender: 'women',
        description: 'Women\'s sports and athleisure wear',
        displayOrder: 6,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/women.jpg'
      },
      {
        name: 'T-Shirts',
        slug: 'women-t-shirts',
        gender: 'women',
        description: 'Women\'s t-shirts',
        displayOrder: 7,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/women-tshirts.jpg'
      },
      {
        name: 'Hoodies',
        slug: 'women-hoodies',
        gender: 'women',
        description: 'Women\'s hoodies and sweatshirts',
        displayOrder: 8,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/women-hoodies.jpg'
      },
      {
        name: 'Bottom Wear',
        slug: 'women-bottomwear',
        gender: 'women',
        description: 'Women\'s leggings, shorts, and track pants',
        displayOrder: 9,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/women-bottomwear.jpg'
      },
      
      // Kids Categories
      {
        name: 'Kids',
        slug: 'kids',
        gender: 'kids',
        description: 'Kids sports wear',
        displayOrder: 10,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/kids.jpg'
      },
      {
        name: 'Boys T-Shirts',
        slug: 'boys-t-shirts',
        gender: 'kids',
        description: 'Boys t-shirts',
        displayOrder: 11,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/boys-tshirts.jpg'
      },
      {
        name: 'Girls T-Shirts',
        slug: 'girls-t-shirts',
        gender: 'kids',
        description: 'Girls t-shirts',
        displayOrder: 12,
        image: 'https://res.cloudinary.com/demo/image/upload/v1/categories/girls-tshirts.jpg'
      }
    ];
    
    const createdCategories = await Category.insertMany(categories);
    console.log(`✅ ${createdCategories.length} categories created`);
    
    // Set parent relationships
    const menCategory = createdCategories.find(c => c.slug === 'men');
    const womenCategory = createdCategories.find(c => c.slug === 'women');
    const kidsCategory = createdCategories.find(c => c.slug === 'kids');
    
    // Update subcategories with parent IDs for Men
    await Category.updateMany(
      { slug: { $in: ['men-t-shirts', 'men-oversized-t-shirts', 'men-hoodies', 'men-bottomwear'] } },
      { parentCategory: menCategory._id }
    );
    
    // Update subcategories with parent IDs for Women
    await Category.updateMany(
      { slug: { $in: ['women-t-shirts', 'women-hoodies', 'women-bottomwear'] } },
      { parentCategory: womenCategory._id }
    );
    
    // Update subcategories with parent IDs for Kids
    await Category.updateMany(
      { slug: { $in: ['boys-t-shirts', 'girls-t-shirts'] } },
      { parentCategory: kidsCategory._id }
    );
    
    console.log('✅ Category relationships updated');
    return createdCategories;
    
  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    throw error;
  }
};

const seedProducts = async (categories) => {
  try {
    await Product.deleteMany({});
    console.log('🗑️  Existing products deleted');
    
    const menTShirtsCat = categories.find(c => c.slug === 'men-t-shirts');
    const menOversizedCat = categories.find(c => c.slug === 'men-oversized-t-shirts');
    const menHoodiesCat = categories.find(c => c.slug === 'men-hoodies');
    const womenTShirtsCat = categories.find(c => c.slug === 'women-t-shirts');
    const boysTShirtsCat = categories.find(c => c.slug === 'boys-t-shirts');
    
    const products = [
      // Men's Products
      {
        name: 'Men\'s Premium Sports T-Shirt',
        slug: 'mens-premium-sports-t-shirt',
        description: 'High-quality sports t-shirt made with moisture-wicking fabric. Perfect for workouts and casual wear. Made from 100% premium cotton with enhanced durability.',
        shortDescription: 'Premium sports t-shirt for men',
        brand: 'AthleteWears',
        gender: 'men',
        category: menTShirtsCat._id,
        price: 799,
        discountPrice: 599,
        costPrice: 350,
        sku: 'AW-TS-001',
        barcode: '8901234567890',
        tags: ['t-shirt', 'sports', 'cotton', 'men', 'workout', 'casual'],
        attributes: {
          fabric: '100% Premium Cotton',
          fit: 'regular',
          sleeve: 'full',
          careInstructions: 'Machine wash cold, Do not bleach, Tumble dry low',
          weight: '180g',
          dimensions: {
            length: 70,
            width: 50,
            height: 1
          }
        },
        variants: [
          {
            size: 'S',
            color: { name: 'Black', code: '#000000' },
            stock: 50,
            sku: 'AW-TS-001-BLK-S',
            price: 599
          },
          {
            size: 'M',
            color: { name: 'Black', code: '#000000' },
            stock: 75,
            sku: 'AW-TS-001-BLK-M',
            price: 599
          },
          {
            size: 'L',
            color: { name: 'Black', code: '#000000' },
            stock: 40,
            sku: 'AW-TS-001-BLK-L',
            price: 599
          },
          {
            size: 'XL',
            color: { name: 'Black', code: '#000000' },
            stock: 30,
            sku: 'AW-TS-001-BLK-XL',
            price: 599
          },
          {
            size: 'M',
            color: { name: 'Navy Blue', code: '#000080' },
            stock: 25,
            sku: 'AW-TS-001-NAV-M',
            price: 599
          },
          {
            size: 'L',
            color: { name: 'Navy Blue', code: '#000080' },
            stock: 20,
            sku: 'AW-TS-001-NAV-L',
            price: 599
          }
        ],
        images: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/v1/products/mens-tshirt-black-1.jpg',
            altText: 'Men\'s Sports T-Shirt Front View',
            isPrimary: true,
            order: 1
          },
          {
            url: 'https://res.cloudinary.com/demo/image/upload/v1/products/mens-tshirt-black-2.jpg',
            altText: 'Men\'s Sports T-Shirt Back View',
            isPrimary: false,
            order: 2
          },
          {
            url: 'https://res.cloudinary.com/demo/image/upload/v1/products/mens-tshirt-black-3.jpg',
            altText: 'Men\'s Sports T-Shirt Side View',
            isPrimary: false,
            order: 3
          }
        ],
        isFeatured: true,
        isNewArrival: true,
        isTrending: true,
        isActive: true,
        metaTitle: 'Premium Sports T-Shirt for Men | AthleteWears',
        metaDescription: 'Buy premium quality sports t-shirt for men. Moisture-wicking fabric, perfect for workouts. Available in multiple sizes and colors.',
        metaKeywords: ['men t-shirt', 'sports wear', 'workout clothes', 'cotton t-shirt']
      },
      {
        name: 'Oversized Graphic T-Shirt',
        slug: 'oversized-graphic-t-shirt',
        description: 'Trendy oversized t-shirt with unique graphic print. Loose fit for maximum comfort. Perfect for streetwear and casual outings.',
        shortDescription: 'Oversized graphic print t-shirt for men',
        brand: 'AthleteWears',
        gender: 'men',
        category: menOversizedCat._id,
        price: 899,
        discountPrice: 699,
        costPrice: 400,
        sku: 'AW-OV-001',
        barcode: '8901234567891',
        tags: ['oversized', 'graphic', 'trendy', 'casual', 'streetwear', 'loose-fit'],
        attributes: {
          fabric: 'Cotton Blend',
          fit: 'oversized',
          sleeve: 'full',
          careInstructions: 'Machine wash cold, tumble dry low, Iron on low heat',
          weight: '220g',
          dimensions: {
            length: 75,
            width: 60,
            height: 1
          }
        },
        variants: [
          {
            size: 'L',
            color: { name: 'White', code: '#FFFFFF' },
            stock: 30,
            sku: 'AW-OV-001-WHT-L',
            price: 699
          },
          {
            size: 'XL',
            color: { name: 'White', code: '#FFFFFF' },
            stock: 25,
            sku: 'AW-OV-001-WHT-XL',
            price: 699
          },
          {
            size: 'XXL',
            color: { name: 'White', code: '#FFFFFF' },
            stock: 15,
            sku: 'AW-OV-001-WHT-XXL',
            price: 699
          },
          {
            size: 'XL',
            color: { name: 'Ash Grey', code: '#B0B0B0' },
            stock: 20,
            sku: 'AW-OV-001-GRY-XL',
            price: 699
          }
        ],
        images: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/v1/products/oversized-tshirt-1.jpg',
            altText: 'Oversized Graphic T-Shirt Front',
            isPrimary: true,
            order: 1
          },
          {
            url: 'https://res.cloudinary.com/demo/image/upload/v1/products/oversized-tshirt-2.jpg',
            altText: 'Oversized Graphic T-Shirt Graphic Detail',
            isPrimary: false,
            order: 2
          }
        ],
        isFeatured: true,
        isActive: true,
        meta: {
          views: 150,
          purchases: 45,
          avgRating: 4.5,
          reviewCount: 12,
          wishlistCount: 25
        }
      },
      {
        name: 'Men\'s Zip Hoodie',
        slug: 'mens-zip-hoodie',
        description: 'Comfortable zip-up hoodie with front pockets. Perfect for cool weather and casual wear. Made from soft fleece material.',
        shortDescription: 'Men\'s zip-up hoodie with pockets',
        brand: 'AthleteWears',
        gender: 'men',
        category: menHoodiesCat._id,
        price: 1299,
        discountPrice: 999,
        costPrice: 550,
        sku: 'AW-HD-001',
        barcode: '8901234567892',
        tags: ['hoodie', 'zip-up', 'fleece', 'winter', 'casual'],
        attributes: {
          fabric: 'Polyester Fleece',
          fit: 'regular',
          sleeve: 'full',
          careInstructions: 'Machine wash cold, Do not tumble dry, Iron on low heat',
          weight: '450g',
          dimensions: {
            length: 72,
            width: 55,
            height: 3
          }
        },
        variants: [
          {
            size: 'M',
            color: { name: 'Black', code: '#000000' },
            stock: 40,
            sku: 'AW-HD-001-BLK-M',
            price: 999
          },
          {
            size: 'L',
            color: { name: 'Black', code: '#000000' },
            stock: 35,
            sku: 'AW-HD-001-BLK-L',
            price: 999
          },
          {
            size: 'XL',
            color: { name: 'Black', code: '#000000' },
            stock: 20,
            sku: 'AW-HD-001-BLK-XL',
            price: 999
          },
          {
            size: 'L',
            color: { name: 'Charcoal Grey', code: '#36454F' },
            stock: 25,
            sku: 'AW-HD-001-GRY-L',
            price: 999
          }
        ],
        images: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/v1/products/hoodie-1.jpg',
            altText: 'Men\'s Zip Hoodie Front',
            isPrimary: true,
            order: 1
          }
        ],
        isFeatured: true,
        isNewArrival: true,
        isActive: true
      },
      
      // Women's Products
      {
        name: 'Women\'s Fitted Sports Top',
        slug: 'womens-fitted-sports-top',
        description: 'Fitted sports top for women with moisture-wicking technology. Perfect for yoga, gym, and workouts.',
        shortDescription: 'Women\'s fitted sports top',
        brand: 'AthleteWears',
        gender: 'women',
        category: womenTShirtsCat._id,
        price: 699,
        discountPrice: 499,
        costPrice: 300,
        sku: 'AW-WT-001',
        barcode: '8901234567893',
        tags: ['women', 'sports-top', 'fitted', 'workout', 'yoga'],
        attributes: {
          fabric: 'Polyester Spandex Blend',
          fit: 'slim',
          sleeve: 'sleeveless',
          careInstructions: 'Hand wash recommended, Dry flat',
          weight: '120g',
          dimensions: {
            length: 60,
            width: 40,
            height: 1
          }
        },
        variants: [
          {
            size: 'S',
            color: { name: 'Pink', code: '#FFC0CB' },
            stock: 30,
            sku: 'AW-WT-001-PNK-S',
            price: 499
          },
          {
            size: 'M',
            color: { name: 'Pink', code: '#FFC0CB' },
            stock: 40,
            sku: 'AW-WT-001-PNK-M',
            price: 499
          },
          {
            size: 'S',
            color: { name: 'Purple', code: '#800080' },
            stock: 25,
            sku: 'AW-WT-001-PRP-S',
            price: 499
          }
        ],
        images: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/v1/products/womens-top-1.jpg',
            altText: 'Women\'s Fitted Sports Top',
            isPrimary: true,
            order: 1
          }
        ],
        isFeatured: true,
        isNewArrival: true,
        isActive: true
      },
      
      // Kids Products
      {
        name: 'Boys Cartoon Print T-Shirt',
        slug: 'boys-cartoon-print-t-shirt',
        description: 'Fun cartoon print t-shirt for boys. Made from soft cotton for all-day comfort.',
        shortDescription: 'Cartoon print t-shirt for boys',
        brand: 'AthleteWears',
        gender: 'kids',
        category: boysTShirtsCat._id,
        price: 499,
        discountPrice: 349,
        costPrice: 200,
        sku: 'AW-KT-001',
        barcode: '8901234567894',
        tags: ['kids', 'boys', 'cartoon', 'cotton', 'children'],
        attributes: {
          fabric: '100% Soft Cotton',
          fit: 'regular',
          sleeve: 'full',
          careInstructions: 'Machine wash gentle, Do not bleach',
          weight: '140g',
          dimensions: {
            length: 50,
            width: 40,
            height: 1
          }
        },
        variants: [
          {
            size: 'S',
            color: { name: 'Blue', code: '#0000FF' },
            stock: 25,
            sku: 'AW-KT-001-BLU-S',
            price: 349
          },
          {
            size: 'M',
            color: { name: 'Blue', code: '#0000FF' },
            stock: 30,
            sku: 'AW-KT-001-BLU-M',
            price: 349
          },
          {
            size: 'S',
            color: { name: 'Red', code: '#FF0000' },
            stock: 20,
            sku: 'AW-KT-001-RED-S',
            price: 349
          }
        ],
        images: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/v1/products/kids-tshirt-1.jpg',
            altText: 'Boys Cartoon Print T-Shirt',
            isPrimary: true,
            order: 1
          }
        ],
        isFeatured: true,
        isActive: true
      }
    ];
    
    const createdProducts = await Product.insertMany(products);
    console.log(`✅ ${createdProducts.length} products created`);
    
    return createdProducts;
    
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    throw error;
  }
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    const categories = await seedCategories();
    await seedProducts(categories);
    
    console.log('🎉 Database seeded successfully!');
    console.log('📊 Summary:');
    console.log('   - Categories: 12');
    console.log('   - Products: 5');
    console.log('   - Total variants: 18');
    
    // Close connection
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;