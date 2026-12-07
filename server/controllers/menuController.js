const mongoose = require('mongoose');
const Meal = require('../models/Meal');
const Cook = require('../models/Cook');
const { isValidHttpUrl } = require('../middleware/securityMiddleware');

const DEFAULT_MEAL_IMAGE =
  'https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=800&auto=format&fit=crop';

// Get meals with chef details (public sees available only; only verified admin sees all)
const getMeals = async (req, res, next) => {
  try {
    const showAll = req.query.all === 'true' && req.user?.role === 'admin';
    const filter = showAll ? {} : { isAvailable: true };
    const meals = await Meal.find(filter)
      .populate('cook', 'name specialty bio hygieneRating imageUrl')
      .sort({ createdAt: -1 });
    return res.status(200).json(meals);
  } catch (error) {
    return next(error);
  }
};

// Admin add meal (strict field whitelisting + URL validation)
const addMeal = async (req, res, next) => {
  try {
    const { title, description, imageUrl, price, cook, isAvailable } = req.body;
    if (typeof title !== 'string' || !title.trim() || typeof description !== 'string' || !description.trim() || !cook) {
      return res.status(400).json({ message: 'Dish title, description, and Chef are required.' });
    }
    if (!mongoose.isValidObjectId(cook) || !(await Cook.exists({ _id: cook }))) {
      return res.status(400).json({ message: 'Selected chef profile does not exist.' });
    }

    let safeImage = DEFAULT_MEAL_IMAGE;
    if (typeof imageUrl === 'string' && imageUrl.trim()) {
      if (!isValidHttpUrl(imageUrl)) {
        return res.status(400).json({ message: 'Image URL must be a valid http:// or https:// URL.' });
      }
      safeImage = imageUrl.trim();
    }

    const numericPrice = price !== undefined ? Number(price) : 300;
    if (!Number.isFinite(numericPrice) || numericPrice < 1 || numericPrice > 50000) {
      return res.status(400).json({ message: 'Price must be between Rs. 1 and Rs. 50,000.' });
    }

    const meal = await Meal.create({
      title: title.trim().slice(0, 120),
      description: description.trim().slice(0, 600),
      imageUrl: safeImage,
      price: Math.round(numericPrice),
      cook,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true
    });

    const populated = await Meal.findById(meal._id).populate('cook', 'name specialty bio hygieneRating imageUrl');
    return res.status(201).json(populated);
  } catch (error) {
    return next(error);
  }
};

// Admin update meal (strict whitelist — no mass assignment)
const updateMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ message: 'Meal not found' });

    const { title, description, imageUrl, price, cook, isAvailable } = req.body;

    if (typeof title === 'string' && title.trim()) meal.title = title.trim().slice(0, 120);
    if (typeof description === 'string' && description.trim()) meal.description = description.trim().slice(0, 600);
    if (imageUrl !== undefined) {
      if (typeof imageUrl === 'string' && imageUrl.trim()) {
        if (!isValidHttpUrl(imageUrl)) {
          return res.status(400).json({ message: 'Image URL must be a valid http:// or https:// URL.' });
        }
        meal.imageUrl = imageUrl.trim();
      } else {
        meal.imageUrl = DEFAULT_MEAL_IMAGE;
      }
    }
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice < 1 || numericPrice > 50000) {
        return res.status(400).json({ message: 'Price must be between Rs. 1 and Rs. 50,000.' });
      }
      meal.price = Math.round(numericPrice);
    }
    if (cook !== undefined) {
      if (!mongoose.isValidObjectId(cook) || !(await Cook.exists({ _id: cook }))) {
        return res.status(400).json({ message: 'Selected chef profile does not exist.' });
      }
      meal.cook = cook;
    }
    if (isAvailable !== undefined) {
      meal.isAvailable = Boolean(isAvailable);
    }

    await meal.save();
    const populated = await Meal.findById(meal._id).populate('cook', 'name specialty bio hygieneRating imageUrl');
    return res.status(200).json(populated);
  } catch (error) {
    return next(error);
  }
};

// Admin delete meal
const deleteMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ message: 'Meal not found' });
    await meal.deleteOne();
    return res.status(200).json({ message: 'Meal deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

// Get all chef/cook profiles (public)
const getCooks = async (req, res, next) => {
  try {
    const cooks = await Cook.find({}).sort({ createdAt: -1 });
    return res.status(200).json(cooks);
  } catch (error) {
    return next(error);
  }
};

// Admin add chef profile
const addCook = async (req, res, next) => {
  try {
    const { name, specialty, bio, hygieneRating, imageUrl } = req.body;
    if (typeof name !== 'string' || !name.trim() || typeof specialty !== 'string' || !specialty.trim() || typeof bio !== 'string' || !bio.trim()) {
      return res.status(400).json({ message: 'Name, specialty, and bio are required.' });
    }

    let safeImage = '';
    if (typeof imageUrl === 'string' && imageUrl.trim()) {
      if (!isValidHttpUrl(imageUrl)) {
        return res.status(400).json({ message: 'Image URL must be a valid http:// or https:// URL.' });
      }
      safeImage = imageUrl.trim();
    }

    const rating = hygieneRating !== undefined ? Math.min(5, Math.max(1, Number(hygieneRating) || 5)) : 5;

    const cook = await Cook.create({
      name: name.trim().slice(0, 80),
      specialty: specialty.trim().slice(0, 120),
      bio: bio.trim().slice(0, 600),
      hygieneRating: rating,
      imageUrl: safeImage
    });
    return res.status(201).json(cook);
  } catch (error) {
    return next(error);
  }
};

// Admin update chef profile (strict whitelist)
const updateCook = async (req, res, next) => {
  try {
    const cook = await Cook.findById(req.params.id);
    if (!cook) return res.status(404).json({ message: 'Chef profile not found' });

    const { name, specialty, bio, hygieneRating, imageUrl } = req.body;
    if (typeof name === 'string' && name.trim()) cook.name = name.trim().slice(0, 80);
    if (typeof specialty === 'string' && specialty.trim()) cook.specialty = specialty.trim().slice(0, 120);
    if (typeof bio === 'string' && bio.trim()) cook.bio = bio.trim().slice(0, 600);
    if (hygieneRating !== undefined) {
      cook.hygieneRating = Math.min(5, Math.max(1, Number(hygieneRating) || 5));
    }
    if (imageUrl !== undefined) {
      if (typeof imageUrl === 'string' && imageUrl.trim()) {
        if (!isValidHttpUrl(imageUrl)) {
          return res.status(400).json({ message: 'Image URL must be a valid http:// or https:// URL.' });
        }
        cook.imageUrl = imageUrl.trim();
      } else {
        cook.imageUrl = '';
      }
    }

    const saved = await cook.save();
    return res.status(200).json(saved);
  } catch (error) {
    return next(error);
  }
};

// Admin delete chef profile
const deleteCook = async (req, res, next) => {
  try {
    const cook = await Cook.findById(req.params.id);
    if (!cook) return res.status(404).json({ message: 'Chef profile not found' });
    await cook.deleteOne();
    return res.status(200).json({ message: 'Chef profile deleted' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMeals,
  addMeal,
  updateMeal,
  deleteMeal,
  getCooks,
  addCook,
  updateCook,
  deleteCook
};
