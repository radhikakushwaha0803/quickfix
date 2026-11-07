const Service = require('../models/Service');

// GET /api/services?category=&area=&q=&minPrice=&maxPrice=&sort=
// Public: search + filter
exports.getServices = async (req, res, next) => {
  try {
    const { category, area, q, minPrice, maxPrice, sort } = req.query;
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (area) filter.area = new RegExp(area, 'i');
    if (q) filter.$or = [{ title: new RegExp(q, 'i') }, { description: new RegExp(q, 'i') }];
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { avgRating: -1 },
      newest: { createdAt: -1 },
    };

    const services = await Service.find(filter)
      .populate('provider', 'name phone area')
      .sort(sortMap[sort] || { createdAt: -1 });

    res.json(services);
  } catch (err) {
    next(err);
  }
};

// GET /api/services/categories
exports.getCategories = (req, res) => res.json(Service.CATEGORIES);

// GET /api/services/mine  (provider)
exports.getMyServices = async (req, res, next) => {
  try {
    const services = await Service.find({ provider: req.user._id }).sort({ createdAt: -1 });
    res.json(services);
  } catch (err) {
    next(err);
  }
};

// GET /api/services/:id
exports.getService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate('provider', 'name phone area');
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }
    res.json(service);
  } catch (err) {
    next(err);
  }
};

// POST /api/services  (approved provider)
exports.createService = async (req, res, next) => {
  try {
    if (!req.user.isApproved) {
      res.status(403);
      throw new Error('Your provider account is waiting for admin approval');
    }
    const { title, category, description, price, area } = req.body;
    const service = await Service.create({
      provider: req.user._id,
      title,
      category,
      description,
      price,
      area,
    });
    res.status(201).json(service);
  } catch (err) {
    next(err);
  }
};

// PUT /api/services/:id  (owner provider)
exports.updateService = async (req, res, next) => {
  try {
    const service = await Service.findOne({ _id: req.params.id, provider: req.user._id });
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }
    ['title', 'category', 'description', 'price', 'area', 'isActive'].forEach((f) => {
      if (req.body[f] !== undefined) service[f] = req.body[f];
    });
    await service.save();
    res.json(service);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/services/:id  (owner provider)
exports.deleteService = async (req, res, next) => {
  try {
    const service = await Service.findOneAndDelete({ _id: req.params.id, provider: req.user._id });
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }
    res.json({ message: 'Service deleted' });
  } catch (err) {
    next(err);
  }
};
