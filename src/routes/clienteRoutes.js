const express = require('express');
const ClienteController = require('../controllers/clienteController');

const router = express.Router();

router.get('/', ClienteController.index);
router.get('/:id', ClienteController.show);
router.post('/', ClienteController.store);
router.put('/:id', ClienteController.update);
router.delete('/:id', ClienteController.destroy);

module.exports = router;