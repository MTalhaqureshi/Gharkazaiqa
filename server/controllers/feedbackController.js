const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const Order = require('../models/Order');

const isValidRating = (val) => Number.isInteger(Number(val)) && Number(val) >= 1 && Number(val) <= 5;

const addFeedback = async (req, res, next) => {
  try {
    const { orderId, tasteRating, hygieneRating, deliveryRating, wouldOrderAgain, comments } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: 'Valid order identifier is required.' });
    }
    if (!isValidRating(tasteRating) || !isValidRating(hygieneRating) || !isValidRating(deliveryRating)) {
      return res.status(400).json({ message: 'Ratings must be whole numbers between 1 and 5.' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to review this order.' });
    }
    if (order.status !== 'Delivered') {
      return res.status(400).json({ message: 'Feedback can only be submitted after order delivery.' });
    }
    if (order.isFeedbackGiven) {
      return res.status(400).json({ message: 'Feedback has already been submitted for this order.' });
    }

    const feedback = new Feedback({
      order: order._id,
      customer: req.user._id,
      tasteRating: Number(tasteRating),
      hygieneRating: Number(hygieneRating),
      deliveryRating: Number(deliveryRating),
      wouldOrderAgain: Boolean(wouldOrderAgain),
      comments: typeof comments === 'string' ? comments.trim().slice(0, 1000) : ''
    });

    await feedback.save();
    order.isFeedbackGiven = true;
    await order.save();

    return res.status(201).json({ message: 'Feedback submitted' });
  } catch (error) {
    return next(error);
  }
};

const getFeedbackStats = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find({})
      .populate('customer', 'name')
      .populate('order', 'deliveryAddress')
      .sort({ createdAt: -1 });
    if (feedbacks.length === 0) {
      return res.json({
        totalFeedbacks: 0,
        avgTaste: 0,
        avgHygiene: 0,
        wouldOrderAgainPercent: 0,
        recentFeedbacks: []
      });
    }
    const avgTaste = feedbacks.reduce((a, f) => a + f.tasteRating, 0) / feedbacks.length;
    const avgHygiene = feedbacks.reduce((a, f) => a + f.hygieneRating, 0) / feedbacks.length;
    const wouldOrderAgainPercent = (feedbacks.filter((f) => f.wouldOrderAgain).length / feedbacks.length) * 100;
    return res.json({
      totalFeedbacks: feedbacks.length,
      avgTaste: avgTaste.toFixed(1),
      avgHygiene: avgHygiene.toFixed(1),
      wouldOrderAgainPercent: wouldOrderAgainPercent.toFixed(0),
      recentFeedbacks: feedbacks.slice(0, 5)
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { addFeedback, getFeedbackStats };
