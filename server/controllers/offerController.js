const Offer = require('../models/Offer');
const User = require('../models/User');
const { isValidEmail } = require('../middleware/securityMiddleware');

/**
 * Checks if an authenticated user strictly qualifies for an offer's target audience.
 * Never trusts query/body overrides for hostel or email.
 */
const matchesTarget = (offer, user) => {
  if (!offer.targetType || offer.targetType === 'all') {
    return true;
  }

  if (!user) return false;

  if (offer.targetType === 'hostel') {
    const targetHostel = (offer.targetHostel || '').trim().toLowerCase();
    if (!targetHostel) return true;

    const userHostel = (user.hostelDetails?.hostelName || '').trim().toLowerCase();
    if (!userHostel) return false;

    return (
      userHostel === targetHostel ||
      userHostel.includes(targetHostel) ||
      targetHostel.includes(userHostel)
    );
  }

  if (offer.targetType === 'user') {
    const userEmail = (user.email || '').trim().toLowerCase();
    const userId = user._id ? user._id.toString() : null;
    if (!userEmail && !userId) return false;

    const targetedEmails = (offer.targetUserEmails || []).map((e) => e.trim().toLowerCase());
    const targetedUserIds = (offer.targetUsers || []).map((id) => id.toString());

    if (userEmail && targetedEmails.includes(userEmail)) return true;
    if (userId && targetedUserIds.includes(userId)) return true;
    return false;
  }

  return false;
};

const toPublicOffer = (offer) => ({
  _id: offer._id,
  code: offer.code,
  title: offer.title,
  description: offer.description,
  discountType: offer.discountType,
  discountValue: offer.discountValue,
  minOrderAmount: offer.minOrderAmount,
  maxDiscount: offer.maxDiscount,
  endDate: offer.endDate,
  targetType: offer.targetType,
  targetHostel: offer.targetType === 'hostel' ? offer.targetHostel : ''
});

// @desc    Get active offers filtered strictly for the verified viewer
// @route   GET /api/offers
// @access  Public / Optional Auth
const getActiveOffers = async (req, res, next) => {
  try {
    const now = new Date();
    const offers = await Offer.find({
      isActive: true,
      $or: [{ endDate: null }, { endDate: { $gte: now } }]
    }).sort({ createdAt: -1 });

    const filtered = offers
      .filter((offer) => (!offer.maxUses || offer.timesUsed < offer.maxUses) && matchesTarget(offer, req.user))
      .map(toPublicOffer);

    return res.status(200).json(filtered);
  } catch (error) {
    return next(error);
  }
};

// @desc    Validate a promo code for a given order amount and authenticated user
// @route   POST /api/offers/validate
// @access  Public / Optional Auth
const validateOffer = async (req, res, next) => {
  try {
    const { code, orderAmount } = req.body;
    if (typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ valid: false, message: 'Please enter a discount code.' });
    }

    const cleanCode = code.trim().toUpperCase().slice(0, 40);
    const amount = Math.max(0, Number(orderAmount) || 0);

    const offer = await Offer.findOne({ code: cleanCode });
    if (!offer || !offer.isActive) {
      return res.status(400).json({ valid: false, message: `Promo code "${cleanCode}" is invalid or inactive.` });
    }

    if (offer.endDate && new Date() > new Date(offer.endDate)) {
      return res.status(400).json({ valid: false, message: `Promo code "${cleanCode}" has expired.` });
    }

    if (offer.maxUses && offer.timesUsed >= offer.maxUses) {
      return res.status(400).json({ valid: false, message: `Promo code "${cleanCode}" has reached its redemption limit.` });
    }

    if (offer.targetType === 'hostel') {
      if (!req.user) {
        return res.status(401).json({
          valid: false,
          message: 'Please log in with your student account to use hostel-exclusive discounts.'
        });
      }
      if (!matchesTarget(offer, req.user)) {
        return res.status(403).json({
          valid: false,
          message: `This discount is exclusive to residents of "${offer.targetHostel}".`
        });
      }
    }

    if (offer.targetType === 'user') {
      if (!req.user) {
        return res.status(401).json({
          valid: false,
          message: 'Please log in to check eligibility for this personal discount.'
        });
      }
      if (!matchesTarget(offer, req.user)) {
        return res.status(403).json({
          valid: false,
          message: 'This discount code is reserved for specific student accounts.'
        });
      }
    }

    if (amount < offer.minOrderAmount) {
      return res.status(400).json({
        valid: false,
        message: `Minimum order amount of Rs. ${offer.minOrderAmount} is required for this code. (Your cart: Rs. ${amount})`
      });
    }

    let discountAmount = 0;
    if (offer.discountType === 'percentage') {
      discountAmount = Math.round((amount * offer.discountValue) / 100);
      if (offer.maxDiscount && discountAmount > offer.maxDiscount) {
        discountAmount = offer.maxDiscount;
      }
    } else {
      discountAmount = Math.min(offer.discountValue, amount);
    }

    const finalAmount = Math.max(0, amount - discountAmount);

    return res.status(200).json({
      valid: true,
      message: `Promo code "${offer.code}" applied! You save Rs. ${discountAmount}.`,
      discountAmount,
      finalAmount,
      offer: toPublicOffer(offer)
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get all offers (Admin management)
// @route   GET /api/offers/all
// @access  Private/Admin
const getAllOffers = async (req, res, next) => {
  try {
    const offers = await Offer.find({}).sort({ createdAt: -1 });
    return res.status(200).json(offers);
  } catch (error) {
    return next(error);
  }
};

const parseTargetEmails = (raw) => {
  const list = Array.isArray(raw)
    ? raw.map((e) => String(e).trim().toLowerCase())
    : typeof raw === 'string'
    ? raw.split(',').map((e) => e.trim().toLowerCase())
    : [];
  return list.filter((e) => isValidEmail(e));
};

// @desc    Create a new offer with optional audience targeting
// @route   POST /api/offers
// @access  Private/Admin
const createOffer = async (req, res, next) => {
  try {
    const {
      code,
      title,
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      maxUses,
      endDate,
      isActive,
      targetType,
      targetHostel,
      targetUserEmails
    } = req.body;

    if (typeof code !== 'string' || !code.trim() || typeof title !== 'string' || !title.trim() || discountValue === undefined) {
      return res.status(400).json({ message: 'Code, title, and discount value are required.' });
    }

    const cleanCode = code.trim().toUpperCase().slice(0, 32);
    const existing = await Offer.findOne({ code: cleanCode });
    if (existing) {
      return res.status(400).json({ message: `An offer with code "${cleanCode}" already exists.` });
    }

    const cleanType = discountType === 'percentage' ? 'percentage' : 'flat';
    const numericValue = Number(discountValue);
    if (!Number.isFinite(numericValue) || numericValue < 1 || (cleanType === 'percentage' && numericValue > 100)) {
      return res.status(400).json({ message: 'Discount value must be valid (1-100 for percentage).' });
    }

    const parsedEmails = parseTargetEmails(targetUserEmails);
    let matchedUserIds = [];
    if (parsedEmails.length > 0) {
      const foundUsers = await User.find({ email: { $in: parsedEmails } }, '_id');
      matchedUserIds = foundUsers.map((u) => u._id);
    }

    const offer = await Offer.create({
      code: cleanCode,
      title: title.trim().slice(0, 120),
      description: typeof description === 'string' ? description.trim().slice(0, 300) : '',
      discountType: cleanType,
      discountValue: numericValue,
      minOrderAmount: Math.max(0, Number(minOrderAmount) || 0),
      maxDiscount: maxDiscount ? Math.max(1, Number(maxDiscount)) : null,
      maxUses: maxUses ? Math.max(1, Math.floor(Number(maxUses))) : null,
      endDate: endDate ? new Date(endDate) : null,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      targetType: ['hostel', 'user'].includes(targetType) ? targetType : 'all',
      targetHostel: typeof targetHostel === 'string' ? targetHostel.trim().slice(0, 80) : '',
      targetUserEmails: parsedEmails,
      targetUsers: matchedUserIds
    });

    return res.status(201).json(offer);
  } catch (error) {
    return next(error);
  }
};

// @desc    Update an offer
// @route   PUT /api/offers/:id
// @access  Private/Admin
const updateOffer = async (req, res, next) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: 'Offer not found.' });
    }

    const {
      code,
      title,
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      maxUses,
      endDate,
      isActive,
      targetType,
      targetHostel,
      targetUserEmails
    } = req.body;

    if (typeof code === 'string' && code.trim()) {
      const cleanCode = code.trim().toUpperCase().slice(0, 32);
      if (cleanCode !== offer.code) {
        const existing = await Offer.findOne({ code: cleanCode, _id: { $ne: offer._id } });
        if (existing) {
          return res.status(400).json({ message: `Code "${cleanCode}" is already in use by another offer.` });
        }
        offer.code = cleanCode;
      }
    }

    if (typeof title === 'string') offer.title = title.trim().slice(0, 120);
    if (typeof description === 'string') offer.description = description.trim().slice(0, 300);
    if (discountType !== undefined) {
      offer.discountType = discountType === 'percentage' ? 'percentage' : 'flat';
    }
    if (discountValue !== undefined) {
      const val = Number(discountValue);
      if (!Number.isFinite(val) || val < 1 || (offer.discountType === 'percentage' && val > 100)) {
        return res.status(400).json({ message: 'Discount value must be valid.' });
      }
      offer.discountValue = val;
    }
    if (minOrderAmount !== undefined) offer.minOrderAmount = Math.max(0, Number(minOrderAmount) || 0);
    if (maxDiscount !== undefined) offer.maxDiscount = maxDiscount ? Math.max(1, Number(maxDiscount)) : null;
    if (maxUses !== undefined) offer.maxUses = maxUses ? Math.max(1, Math.floor(Number(maxUses))) : null;
    if (endDate !== undefined) offer.endDate = endDate ? new Date(endDate) : null;
    if (isActive !== undefined) offer.isActive = Boolean(isActive);

    if (targetType !== undefined) {
      offer.targetType = ['hostel', 'user'].includes(targetType) ? targetType : 'all';
    }
    if (typeof targetHostel === 'string') {
      offer.targetHostel = targetHostel.trim().slice(0, 80);
    }
    if (targetUserEmails !== undefined) {
      const parsedEmails = parseTargetEmails(targetUserEmails);
      offer.targetUserEmails = parsedEmails;

      if (parsedEmails.length > 0) {
        const foundUsers = await User.find({ email: { $in: parsedEmails } }, '_id');
        offer.targetUsers = foundUsers.map((u) => u._id);
      } else {
        offer.targetUsers = [];
      }
    }

    const updated = await offer.save();
    return res.status(200).json(updated);
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete an offer
// @route   DELETE /api/offers/:id
// @access  Private/Admin
const deleteOffer = async (req, res, next) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: 'Offer not found.' });
    }

    await offer.deleteOne();
    return res.status(200).json({ message: 'Offer deleted successfully.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getActiveOffers,
  validateOffer,
  getAllOffers,
  createOffer,
  updateOffer,
  deleteOffer,
  matchesTarget
};
