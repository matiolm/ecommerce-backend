import { Router } from 'express';
import Product from '../models/product.model.js';
import Cart from '../models/cart.model.js';

const router = Router();

router.get('/products', async (req, res) => {
  try {
    const { limit = 10, page = 1, query, sort } = req.query;
    const filter = {};
    if (query) {
      if (query === 'true' || query === 'false') filter.status = query === 'true';
      else filter.category = { $regex: query, $options: 'i' };
    }
    const sortOption = sort === 'asc' ? { price: 1 } : sort === 'desc' ? { price: -1 } : {};
    const result = await Product.paginate(filter, {
      limit: parseInt(limit), page: parseInt(page), sort: sortOption, lean: true
    });
    res.render('products', {
      products:    result.docs,
      totalPages:  result.totalPages,
      page:        result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevPage:    result.prevPage,
      nextPage:    result.nextPage,
    });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get('/products/:pid', async (req, res) => {
  try {
    const product = await Product.findById(req.params.pid).lean();
    if (!product) return res.status(404).send('Producto no encontrado');
    res.render('productDetail', { product });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.get('/carts/:cid', async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.cid).populate('products.product').lean();
    if (!cart) return res.status(404).send('Carrito no encontrado');
    res.render('cart', { cart });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

export default router;
