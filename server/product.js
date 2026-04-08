import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/productModel.js";

dotenv.config();
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

const products = [
  {
    name: "Non Customizable NFC Card",
    category: "PVC Card",
    price: 499,
    discountPrice: 699,
    description:
      "Upgrade the way you share your professional information with our Non-Customizable NFC Business Card. Designed for simplicity and efficiency, this card allows you to instantly share your contact details, social profiles, and business information with just a tap—no app downloads required.",
    keyFeatures: [
      "Plug & Play",
      "Instant Sharing",
      "Durable Design",
      "Eco-Friendly",
      "Universal Compatibility",
    ],
    inStock: true,
    warranty: "1 years (Except Physical Damage)",
    shipping: "Free Shipping",
    securePayment: "Yes",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=500",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500",
    ],
    specifications: {
      material: "High-quality PVC / Plastic",
      cardSize:
        "Standard business card dimensions (85.6mm × 54mm / 3.37in × 2.13in)",
      thickness: "0.76mm (standard card thickness)",
      readRange: "Up to 4 cm (varies with device)",
      compatibility: "Works with Android and iOS devices with NFC capability",
      ecoFriendly: "Reduces paper usage",
    },
  },
  {
    name: "Customizable NFC Card",
    category: "PVC Card",
    price: 699,
    discountPrice: 899,
    description:
      "Make your networking truly personal with our Customizable NFC Business Card. Unlike standard cards, this one allows you to design it according to your brand, style, and personal preferences. Share your contact details, portfolio, social media, and website instantly with just a tap—modern networking made simple.",
    keyFeatures: [
      "Fully Customizable",
      "Instant Sharing",
      "Durable & Premium",
      "Eco-Friendly",
      "Universal Compatibility",
      "Dynamic Updates",
    ],
    inStock: true,
    warranty: "1 years (Except Physical Damage)",
    shipping: "Free Shipping",
    securePayment: "Yes",
    images: [
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500",
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500",
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    ],
    specifications: {
      material: "High-quality PVC / Plastic",
      cardSize:
        "Standard business card dimensions (85.6mm × 54mm / 3.37in × 2.13in)",
      thickness: "0.76mm (standard card thickness)",
      readRange: "Up to 4 cm (varies with device)",
      compatibility: "Works with Android and iOS devices with NFC capability",
      ecoFriendly: "Reduces paper usage",
    },
  },
  {
    name: "Metal NFC Card",
    category: "Metal Card",
    price: 2499,
    discountPrice: 2899,
    description:
      "Stand out in every networking opportunity with our Customizable Metal NFC Business Card. Crafted from premium metal, this card combines elegance with technology, allowing you to share your contact details, portfolio, social media, and website instantly with a simple tap. Make a lasting impression with a card that reflects your professionalism and style.",
    keyFeatures: [
      "Premium Metal Design",
      "Fully Customizable",
      "Instant NFC Sharing",
      "Durable & Long-Lasting",
      "Eco-Friendly Networking",
      "Universal Compatibility",
      "Dynamic Updates",
    ],
    inStock: true,
    warranty: "1 years (Except Physical Damage)",
    shipping: "Free Shipping",
    securePayment: "Yes",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500",
      "https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?w=500",
      "https://images.unsplash.com/photo-1581092795369-2f4e3dcf3e71?w=500",
    ],
    specifications: {
      material: "Premium Stainless Steel / Metal Alloy",
      cardSize:
        "Standard business card dimensions (85.6mm × 54mm / 3.37in × 2.13in)",
      thickness: "0.76mm (standard card thickness)",
      readRange: "Up to 4 cm (varies with device)",
      compatibility: "Works with Android and iOS devices with NFC capability",
      ecoFriendly: "Reduces paper usage",
    },
  },
];

const seedDB = async () => {
  try {
    await Product.deleteMany({});
    await Product.insertMany(products);
    console.log("Database Seeded Successfully!");
    mongoose.disconnect();
  } catch (err) {
    console.error(err);
  }
};

seedDB();
