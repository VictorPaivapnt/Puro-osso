const express = require('express');
const ConsultaController = require('../controllers/consultaController');

const router = express.Router();

router.get('/', ConsultaController.index);
router.get('/:id', ConsultaController.show);
router.post('/', ConsultaController.store);
router.put('/:id', ConsultaController.update);
router.delete('/:id', ConsultaController.destroy);

module.exports = router;