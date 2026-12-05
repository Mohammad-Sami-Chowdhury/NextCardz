import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  description: { type: String, required: true },
  keyFeatures: [{ type: String }],
  inStock: { type: Boolean, default: true },
  warranty: { type: String },
  shipping: { type: String },
  securePayment: { type: String },
  images: [{ type: String, required: true }],
  specifications: {
    material: { type: String },
    cardSize: { type: String },
    thickness: { type: String },
    readRange: { type: String },
    compatibility: { type: String },
    ecoFriendly: { type: String }
  },
}, { timestamps: true });

const Product =
  mongoose.models.Product ||
  mongoose.model("Product", productSchema);

export default Product;
