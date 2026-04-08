const VCard = require("../models/VCard");
const jwt = require("jsonwebtoken");
const cloudinary = require("../config/cloudinary");
const { uploadToCloudinary } = require("../utils/cloudinaryHelper");

// GET SINGLE VCARD
exports.getVCard = async (req, res) => {
  try {
    const vcard = await VCard.findOne({ _id: req.params.id, isActive: true }).populate("userId", "name email");
    if (!vcard) return res.status(404).json({ success: false, message: "VCard not found" });
    res.json({ success: true, data: vcard });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch VCard" });
  }
};

// CREATE VCARD
exports.createVCard = async (req, res) => {
  try {
    const vcardData = { ...req.body, userId: req.user._id };

    if (req.files?.profileImage) {
      const result = await uploadToCloudinary(req.files.profileImage[0].buffer, "vcards", "profile");
      vcardData.profileImage = { url: result.secure_url, publicId: result.public_id };
    }
    if (req.files?.coverImage) {
      const result = await uploadToCloudinary(req.files.coverImage[0].buffer, "vcards", "cover");
      vcardData.coverImage = { url: result.secure_url, publicId: result.public_id };
    }
    // 🔥 CV Upload
    if (req.files?.cvFile) {
      const result = await uploadToCloudinary(req.files.cvFile[0].buffer, "vcards", "cv");
      vcardData.cvFile = { url: result.secure_url, publicId: result.public_id };
    }

    if (typeof vcardData.skills === "string") vcardData.skills = JSON.parse(vcardData.skills);
    if (typeof vcardData.services === "string") vcardData.services = JSON.parse(vcardData.services);
    if (typeof vcardData.socialLinks === "string") vcardData.socialLinks = JSON.parse(vcardData.socialLinks);

    const vcard = await VCard.create(vcardData);
    res.status(201).json({ success: true, message: "VCard created", data: vcard });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// VERIFY PIN
exports.verifyPin = async (req, res) => {
  try {
    const { id } = req.params;
    const { pin } = req.body;
    const vcard = await VCard.findById(id).select("+pin");
    if (!vcard) return res.status(404).json({ success: false, message: "VCard not found" });

    const isValidPin = await vcard.comparePin(pin);
    if (!isValidPin) {
      vcard.pinAttempts += 1;
      await vcard.save();
      return res.status(401).json({ success: false, message: "Invalid PIN" });
    }
    vcard.pinAttempts = 0;
    await vcard.save();

    const editToken = jwt.sign({ vcardId: vcard._id, purpose: "edit" }, process.env.JWT_SECRET, { expiresIn: "15m" });
    res.json({ success: true, message: "PIN Verified", data: { token: editToken } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error verifying PIN" });
  }
};

// UPDATE VCARD
exports.updateVCard = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user.role === 'admin';
    const isEditTokenOwner = req.user.vcardId === id && req.user.purpose === "edit";

    if (!isAdmin && !isEditTokenOwner) {
      return res.status(403).json({ 
        success: false, 
        message: "You don't have permission to update this VCard" 
      });
    }

    const vcard = await VCard.findById(id);
    if (!vcard) return res.status(404).json({ success: false, message: "VCard not found" });

    const updateData = { ...req.body };
    delete updateData.userId; 

    // PIN Update (অ্যাডমিন বা ইউজার পিন চেঞ্জ করলে)
    if (req.body.pin && req.body.pin.length === 4) {
      vcard.pin = req.body.pin; 
    }
    delete updateData.pin;

    // Image & CV Uploads (বাকি লজিক ঠিক আছে)
    if (req.files?.profileImage) {
      if (vcard.profileImage?.publicId) await cloudinary.uploader.destroy(vcard.profileImage.publicId);
      const result = await uploadToCloudinary(req.files.profileImage[0].buffer, "vcards", "profile");
      updateData.profileImage = { url: result.secure_url, publicId: result.public_id };
    }
    
    if (req.files?.coverImage) {
      if (vcard.coverImage?.publicId) await cloudinary.uploader.destroy(vcard.coverImage.publicId);
      const result = await uploadToCloudinary(req.files.coverImage[0].buffer, "vcards", "cover");
      updateData.coverImage = { url: result.secure_url, publicId: result.public_id };
    }

    if (req.files?.cvFile) {
      if (vcard.cvFile?.publicId) await cloudinary.uploader.destroy(vcard.cvFile.publicId);
      const result = await uploadToCloudinary(req.files.cvFile[0].buffer, "vcards", "cv");
      updateData.cvFile = { url: result.secure_url, publicId: result.public_id };
    }

    // JSON Parsing checks
    if (typeof updateData.skills === "string") updateData.skills = JSON.parse(updateData.skills);
    if (typeof updateData.services === "string") updateData.services = JSON.parse(updateData.services);
    if (typeof updateData.socialLinks === "string") updateData.socialLinks = JSON.parse(updateData.socialLinks);

    Object.assign(vcard, updateData);
    await vcard.save();

    res.json({ success: true, message: "VCard updated successfully", data: vcard });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ success: false, message: "Failed to update VCard" });
  }
};

// UPDATE THEME
exports.updateTheme = async (req, res) => {
  try {
    const vcard = await VCard.findById(req.params.id);
    if (req.body.theme) vcard.theme = req.body.theme;
    if (req.body.colorScheme) vcard.colorScheme = req.body.colorScheme;
    await vcard.save();
    res.json({ success: true, message: "Theme updated" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating theme" });
  }
};

// REMOVE FILE
exports.removeImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.query; 

    if (req.user.vcardId !== id || req.user.purpose !== "edit") {
      return res.status(403).json({ success: false, message: "Invalid token" });
    }

    const vcard = await VCard.findById(id);
    if (!vcard) return res.status(404).json({ success: false, message: "Not found" });

    if (type === "cover" && vcard.coverImage?.publicId) {
      await cloudinary.uploader.destroy(vcard.coverImage.publicId);
      vcard.coverImage = undefined;
    } else if (type === "cv" && vcard.cvFile?.publicId) {
      await cloudinary.uploader.destroy(vcard.cvFile.publicId);
      vcard.cvFile = undefined;
    } else if ((!type || type === "profile") && vcard.profileImage?.publicId) {
      await cloudinary.uploader.destroy(vcard.profileImage.publicId);
      vcard.profileImage = undefined;
    }

    await vcard.save();
    res.json({ success: true, message: `${type} removed` });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to remove file" });
  }
};