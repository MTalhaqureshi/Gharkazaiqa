const mongoose = require('mongoose');
const Order = require('../models/Order');
const Meal = require('../models/Meal');
const Offer = require('../models/Offer');
const { matchesTarget } = require('./offerController');

const MEAL_PRICE = 300;
const COOK_EARNING = 200;
const PLATFORM_PROFIT = MEAL_PRICE - COOK_EARNING;
const ALLOWED_STATUSES = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

const addOrderItems = async (req, res, next) => {
  try {
    const { orderItems, deliveryAddress } = req.body;
    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0 || orderItems.length > 30) {
      return res.status(400).json({ message: 'Please provide between 1 and 30 items in your cart.' });
    }
    if (
      !deliveryAddress ||
      typeof deliveryAddress.hostelName !== 'string' ||
      !deliveryAddress.hostelName.trim() ||
      typeof deliveryAddress.roomNumber !== 'string' ||
      !deliveryAddress.roomNumber.trim()
    ) {
      return res.status(400).json({ message: 'Delivery address with Hostel Name and Room Number is required.' });
    }

    let totalAmount = 0;
    const validatedItems = [];

    for (const item of orderItems) {
      if (!item || !mongoose.isValidObjectId(item.meal)) continue;

      const meal = await Meal.findById(item.meal);
      if (!meal || !meal.isAvailable) continue;

      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
        return res.status(400).json({ message: 'Item quantity must be a whole number between 1 and 50.' });
      }

      totalAmount += meal.price * qty;
      validatedItems.push({ meal: meal._id, quantity: qty });
    }

    if (validatedItems.length === 0) {
      return res.status(400).json({
        message: 'The items in your cart are no longer available in the menu. Please select fresh dishes from the daily menu.'
      });
    }

    let discountAmount = 0;
    let appliedDiscountCode = null;

    if (req.body.discountCode && typeof req.body.discountCode === 'string') {
      const cleanCode = req.body.discountCode.trim().toUpperCase().slice(0, 40);
      const offer = await Offer.findOne({ code: cleanCode, isActive: true });

      if (offer) {
        const notExpired = !offer.endDate || new Date() <= new Date(offer.endDate);
        const meetsMin = totalAmount >= offer.minOrderAmount;
        // Target eligibility uses ONLY verified DB profile (req.user) — never checkout text
        const qualifies = matchesTarget(offer, req.user);

        if (notExpired && meetsMin && qualifies) {
          const usageFilter = {
            _id: offer._id,
            isActive: true,
            ...(offer.maxUses ? { timesUsed: { $lt: offer.maxUses } } : {})
          };
          const claimedOffer = await Offer.findOneAndUpdate(
            usageFilter,
            { $inc: { timesUsed: 1 } },
            { new: true }
          );

          if (claimedOffer) {
            if (claimedOffer.discountType === 'percentage') {
              discountAmount = Math.round((totalAmount * claimedOffer.discountValue) / 100);
              if (claimedOffer.maxDiscount && discountAmount > claimedOffer.maxDiscount) {
                discountAmount = claimedOffer.maxDiscount;
              }
            } else {
              discountAmount = Math.min(claimedOffer.discountValue, totalAmount);
            }
            appliedDiscountCode = claimedOffer.code;
          }
        }
      }
    }

    const subtotal = totalAmount;
    const finalAmount = Math.max(0, totalAmount - discountAmount);

    const order = await Order.create({
      customer: req.user._id,
      items: validatedItems,
      subtotal,
      discountAmount,
      discountCode: appliedDiscountCode,
      totalAmount: finalAmount,
      deliveryAddress: {
        hostelName: deliveryAddress.hostelName.trim().slice(0, 80),
        roomNumber: deliveryAddress.roomNumber.trim().slice(0, 30)
      }
    });

    return res.status(201).json(order);
  } catch (error) {
    return next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('items.meal', 'title price imageUrl')
      .sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    return next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('customer', 'name phone hostelDetails')
      .populate('items.meal', 'title price cook')
      .sort({ createdAt: -1 });
    return res.status(200).json(orders);
  } catch (error) {
    return next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status value.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = status;
    return res.json(await order.save());
  } catch (error) {
    return next(error);
  }
};

// Customer cancel order within 10 minutes of placing
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this order.' });
    }

    if (order.status === 'Cancelled') {
      return res.status(400).json({ message: 'This order has already been cancelled.' });
    }
    if (order.status === 'Delivered') {
      return res.status(400).json({ message: 'Delivered orders cannot be cancelled.' });
    }

    const diffMinutes = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60);
    if (diffMinutes > 10) {
      return res.status(400).json({
        message: 'The 10-minute cancellation window has passed. The kitchen is already preparing your meal.'
      });
    }

    order.status = 'Cancelled';
    const saved = await order.save();
    return res.status(200).json({ message: 'Order cancelled successfully', order: saved });
  } catch (error) {
    return next(error);
  }
};

// Delete order (only if Cancelled or Delivered) — for both user and admin
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (req.user.role !== 'admin' && order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this order.' });
    }

    if (order.status !== 'Cancelled' && order.status !== 'Delivered') {
      return res.status(400).json({
        message: 'Only completed (Delivered) or Cancelled orders can be deleted.'
      });
    }

    await order.deleteOne();
    return res.status(200).json({ message: 'Order deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

const getOrderStats = async (req, res, next) => {
  try {
    const orders = await Order.find({});
    let totalMealsSold = 0;
    orders.forEach((o) => o.items.forEach((i) => (totalMealsSold += Number(i.quantity) || 1)));
    return res.json({
      totalOrders: orders.length,
      totalRevenue: orders.reduce((a, o) => a + o.totalAmount, 0),
      totalMealsSold,
      estimatedProfit: totalMealsSold * PLATFORM_PROFIT
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { addOrderItems, getMyOrders, getOrders, updateOrderStatus, cancelOrder, deleteOrder, getOrderStats };
