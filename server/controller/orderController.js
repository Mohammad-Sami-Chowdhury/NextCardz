// controllers/orderController.js
import Order from "../models/orderModel.js";
import { 
  sendOrderConfirmationEmail, 
  sendAdminOrderNotification 
} from "../utils/emailService.js";

export const createOrder = async (req, res) => {
  try {
    const { items, totalAmount, shippingAddress, paymentMethod, design } = req.body;

    if (!items || !totalAmount || !shippingAddress || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: items, totalAmount, shippingAddress, paymentMethod"
      });
    }

    const userId = req.user.id;
    const orderNumber = "ORD-" + Date.now();

    const order = new Order({
      orderNumber,
      userId,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod,
      status: "pending",
      design: design || null,
    });

    await order.save();

    let userEmailSent = false;
    let adminEmailSent = false;

    try {
      // Send order confirmation to user
      await sendOrderConfirmationEmail(req.user.email, {
        orderNumber: order.orderNumber,
        customerName: `${req.user.firstName} ${req.user.lastName}`,
        totalAmount: totalAmount,
        paymentMethod: paymentMethod,
        items: items,
        shippingAddress: shippingAddress,
        design: order.design,
      });
      userEmailSent = true;
      console.log("✅ User email sent to:", req.user.email);
    } catch (emailError) {
      console.log("⚠️ User email failed:", emailError.message);
    }

    try {
      // Send notification to admin
      await sendAdminOrderNotification({
        orderNumber: order.orderNumber,
        customerName: `${req.user.firstName} ${req.user.lastName}`,
        customerEmail: req.user.email,
        customerPhone: req.user.phone,
        totalAmount: totalAmount,
        paymentMethod: paymentMethod,
        items: items,
        shippingAddress: shippingAddress,
        design: order.design,
      });
      adminEmailSent = true;
      console.log("✅ Admin email sent");
    } catch (adminEmailError) {
      console.log("⚠️ Admin email failed:", adminEmailError.message);
    }

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        items: order.items,
        totalAmount: order.totalAmount,
        status: order.status,
        createdAt: order.createdAt,
        design: order.design
      },
      userEmailSent: userEmailSent,
      adminEmailSent: adminEmailSent,
    });
  } catch (error) {
    console.error("Order creation error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating order: " + error.message,
    });
  }
};

export const uploadDesign = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const designInfo = {
      public_id: req.file.filename,
      url: req.file.path,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    };

    res.status(200).json({
      success: true,
      message: "Design uploaded successfully",
      design: designInfo,
    });
  } catch (error) {
    console.error("Design upload error:", error);
    res.status(500).json({
      success: false,
      message: "File upload failed: " + error.message,
    });
  }
};

export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('-__v');

    res.status(200).json({ 
      success: true, 
      count: orders.length,
      orders 
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching orders" 
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).select('-__v');

    if (!order) {
      return res.status(404).json({ 
        success: false, 
        message: "Order not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      order 
    });
  } catch (error) {
    console.error("Get order by ID error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while fetching order" 
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required"
      });
    }

    const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be one of: " + validStatuses.join(', ')
      });
    }

    const order = await Order.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { status },
      { new: true }
    ).select('-__v');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order
    });
  } catch (error) {
    console.error("Update order status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating order status"
    });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOneAndUpdate(
      { _id: id, userId: req.user.id, status: { $in: ['pending', 'confirmed'] } },
      { status: 'cancelled' },
      { new: true }
    ).select('-__v');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found or cannot be cancelled"
      });
    }

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while cancelling order"
    });
  }
};