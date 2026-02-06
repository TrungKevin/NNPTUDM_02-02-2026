var express = require('express');
var router = express.Router();
var slugify = require('slugify');

let { categories } = require('../utils/categories');
let { data } = require('../utils/data');
let { IncrementalId } = require('../utils/IncrementalIdHandler');

// ==================== CATEGORIES CRUD ====================
// Base: /api/v1/categories

/**
 * GET /api/v1/categories?name=xxx
 * getAll: truy vấn theo name (không phân biệt hoa thường)
 */
router.get('/', function (req, res) {
  let nameQ = req.query.name ? String(req.query.name) : '';
  let result = categories.filter(function (c) {
    return (!c.isDeleted) && String(c.name || '').toLowerCase().includes(nameQ.toLowerCase());
  });
  res.status(200).send(result);
});

/**
 * GET /api/v1/categories/slug/:slug
 * getBySlug
 */
router.get('/slug/:slug', function (req, res) {
  let slug = req.params.slug;
  let result = categories.find(function (c) {
    return (!c.isDeleted) && c.slug === slug;
  });
  if (result) {
    res.status(200).send(result);
  } else {
    res.status(404).send({ message: 'SLUG NOT FOUND' });
  }
});

/**
 * GET /api/v1/categories/:id
 * getById
 */
router.get('/:id', function (req, res) {
  let result = categories.find(function (c) {
    return (!c.isDeleted) && c.id == req.params.id;
  });
  if (result) {
    res.status(200).send(result);
  } else {
    res.status(404).send({ message: 'ID NOT FOUND' });
  }
});

/**
 * GET /api/v1/categories/:id/products
 * Trả về toàn bộ products (trong file utils/data.js) có category.id tương ứng
 */
router.get('/:id/products', function (req, res) {
  let categoryId = req.params.id;
  let result = data.filter(function (p) {
    return (!p.isDeleted) && p.category && p.category.id == categoryId;
  });
  res.status(200).send(result);
});

/**
 * POST /api/v1/categories
 * create
 * Body: { name, image }
 */
router.post('/', function (req, res) {
  let name = req.body.name ? String(req.body.name).trim() : '';
  let image = req.body.image ? String(req.body.image).trim() : '';

  if (!name) {
    res.status(400).send({ message: 'NAME IS REQUIRED' });
    return;
  }

  let newObj = {
    id: IncrementalId(categories),
    name: name,
    slug: slugify(name, { replacement: '-', lower: true, locale: 'vi' }),
    image: image || 'https://placehold.co/600x400',
    creationAt: new Date(Date.now()).toISOString(),
    updatedAt: new Date(Date.now()).toISOString(),
    isDeleted: false
  };
  categories.push(newObj);
  res.status(201).send(newObj);
});

/**
 * PUT /api/v1/categories/:id
 * edit
 */
router.put('/:id', function (req, res) {
  let result = categories.find(function (c) {
    return c.id == req.params.id;
  });
  if (!result || result.isDeleted) {
    res.status(404).send({ message: 'ID NOT FOUND' });
    return;
  }

  let body = req.body || {};
  if (body.name != null) {
    let newName = String(body.name).trim();
    if (!newName) {
      res.status(400).send({ message: 'NAME IS REQUIRED' });
      return;
    }
    result.name = newName;
    result.slug = slugify(newName, { replacement: '-', lower: true, locale: 'vi' });
  }
  if (body.image != null) {
    result.image = String(body.image).trim();
  }

  result.updatedAt = new Date(Date.now()).toISOString();
  res.status(200).send(result);
});

/**
 * DELETE /api/v1/categories/:id
 * delete (soft delete)
 */
router.delete('/:id', function (req, res) {
  let result = categories.find(function (c) {
    return c.id == req.params.id;
  });
  if (!result || result.isDeleted) {
    res.status(404).send({ message: 'ID NOT FOUND' });
    return;
  }
  result.isDeleted = true;
  result.updatedAt = new Date(Date.now()).toISOString();
  res.status(200).send(result);
});

module.exports = router;

