import Product from '../models/product.model.js';

export const getProducts = async (req, res) => {
  try {
    const { limit = 10, page = 1, query, sort } = req.query;
    const filter = {};

    if (query) {
      // filter by category or availability
      if (query === 'true' || query === 'false') {
        filter.status = query === 'true';
      } else {
        filter.category = { $regex: query, $options: 'i' };
      }
    }

    const sortOption = sort === 'asc' ? { price: 1 } : sort === 'desc' ? { price: -1 } : {};

    const options = {
      limit: parseInt(limit),
      page:  parseInt(page),
      sort:  sortOption,
      lean:  true,
    };

    const result = await Product.paginate(filter, options);

    const buildLink = (p) =>
      p ? `/api/products?limit=${limit}&page=${p}${query ? `&query=${query}` : ''}${sort ? `&sort=${sort}` : ''}` : null;

    res.json({
      status:      'success',
      payload:     result.docs,
      totalPages:  result.totalPages,
      prevPage:    result.prevPage,
      nextPage:    result.nextPage,
      page:        result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink:    buildLink(result.prevPage),
      nextLink:    buildLink(result.nextPage),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.pid);
    if (!product) return res.status(404).json({ status: 'error', message: 'Producto no encontrado' });
    res.json({ status: 'success', payload: product });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { title, description, code, price, status, stock, category, thumbnails } = req.body;
    const product = await Product.create({ title, description, code, price, status, stock, category, thumbnails });
    res.status(201).json({ status: 'success', payload: product });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { pid } = req.params;
    const updates = { ...req.body };
    delete updates._id;
    const product = await Product.findByIdAndUpdate(pid, updates, { new: true });
    if (!product) return res.status(404).json({ status: 'error', message: 'Producto no encontrado' });
    res.json({ status: 'success', payload: product });
  } catch (err) {
    res.status(400).json({ status: 'error', message: err.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.pid);
    if (!product) return res.status(404).json({ status: 'error', message: 'Producto no encontrado' });
    res.json({ status: 'success', message: 'Producto eliminado' });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
};
