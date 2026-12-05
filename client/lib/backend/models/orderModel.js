import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderNumber: { 
    type: String, 
    required: true, 
    unique: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  items: [{
    productId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Product' 
    },
    name: { 
      type: String, 
      required: true 
    },
    price: { 
      type: Number, 
      required: true 
    },
    quantity: { 
      type: Number, 
      default: 1 
    },
    image: { 
      type: String 
    }
  }],
  totalAmount: { 
    type: Number, 
    required: true 
  },
  shippingAddress: {
    firstName: String,
    lastName: String,
    road: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  paymentMethod: { 
    type: String, 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  emailSent: { 
    type: Boolean, 
    default: false 
  },
  design: {
    public_id: String,
    url: String,
    originalName: String
  }
}, { 
  timestamps: true 
});

const Order =
  mongoose.models.Order ||
  mongoose.model('Order', orderSchema);

export default Order;
