const VCard = require("../models/VCard");
const cloudinary = require("../config/cloudinary");

// GET ALL VCARDS (With Pagination & Search)
exports.getAllVCards = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", status = "all" } = req.query;
    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
      ];
    }
    if (status !== "all") query.isActive = status === "active";

    const total = await VCard.countDocuments(query);
    const vcards = await VCard.find(query)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({
      success: true,
      data: {
        vcards,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch VCards", error: error.message });
  }
};

// GET SYSTEM STATS (Dashboard Data)
exports.getStats = async (req, res) => {
  try {
    const total = await VCard.countDocuments();
    const active = await VCard.countDocuments({ isActive: true });
    const inactive = await VCard.countDocuments({ isActive: false });
    
    // Recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentCreated = await VCard.countDocuments({ createdAt: { $gte: sevenDaysAgo } });
    const recentUpdates = await VCard.countDocuments({ updatedAt: { $gte: sevenDaysAgo } });

    res.json({
      success: true,
      data: { total, active, inactive, recentCreated, recentUpdates },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch statistics", error: error.message });
  }
};

// DELETE VCARD (Admin Force Delete)
exports.deleteVCard = async (req, res) => {
  try {
    const vcard = await VCard.findById(req.params.id);
    if (!vcard) return res.status(404).json({ success: false, message: "VCard not found" });

    // Cloudinary থেকে ছবি ডিলিট করা
    if (vcard.profileImage?.publicId) {
      await cloudinary.uploader.destroy(vcard.profileImage.publicId);
    }
    if (vcard.coverImage?.publicId) {
      await cloudinary.uploader.destroy(vcard.coverImage.publicId);
    }

    // Soft Delete (isActive false) অথবা Hard Delete করতে চাইলে await vcard.deleteOne()
    vcard.isActive = false; 
    await vcard.save();

    res.json({ success: true, message: "VCard deleted successfully" });
  } catch (error) {
    console.error("Delete VCard error:", error);
    res.status(500).json({ success: false, message: "Failed to delete VCard", error: error.message });
  }
};