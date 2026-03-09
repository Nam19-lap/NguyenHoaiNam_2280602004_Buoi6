var express = require('express');
var router = express.Router();
let productModel = require('../schemas/products');
let { ConvertTitleToSlug } = require('../utils/titleHandler');
let { getMaxID } = require('../utils/IdHandler');
let { checkRole, checkLogin } = require('../utils/authHandler');

// GET: Accessible for all users (including not logged in)
router.get('/', async function (req, res, next) {
  let products = await productModel.find({});
  res.send(products);
});

// GET by ID: Accessible for all users
router.get('/:id', async function (req, res, next) {
  try {
    let result = await productModel.find({ _id: req.params.id });
    if (result.length > 0) {
      res.send(result);
    } else {
      res.status(404).send({
        message: "id not found"
      });
    }
  } catch (error) {
    res.status(404).send({
      message: "id not found"
    });
  }
});

// POST: Only mod and admin
router.post('/', checkLogin, checkRole('mod', 'admin'), async function (req, res, next) {
  let newItem = new productModel({
    title: req.body.title,
    slug: ConvertTitleToSlug(req.body.title),
    price: req.body.price,
    description: req.body.description,
    category: req.body.category
  });
  await newItem.save();
  res.send(newItem);
});

// PUT: Only mod and admin
router.put('/:id', checkLogin, checkRole('mod', 'admin'), async function (req, res, next) {
  let id = req.params.id;
  let updatedItem = await productModel.findByIdAndUpdate(
    id, req.body, {
      new: true
    }
  );
  res.send(updatedItem);
});

// DELETE: Only admin
router.delete('/:id', checkLogin, checkRole('admin'), async function (req, res, next) {
  let id = req.params.id;
  let updatedItem = await productModel.findByIdAndUpdate(
    id, {
      isDeleted: true
    }, {
      new: true
    }
  );
  res.send(updatedItem);
});

module.exports = router;
