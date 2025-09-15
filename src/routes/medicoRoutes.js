const express = require('express');
const MedicoController = require('../controllers/medicoController');

const router = express.Router();

router.get('/', MedicoController.index);
router.get('/:id', MedicoController.show);
router.post('/', MedicoController.store);
router.put('/:id', MedicoController.update);
router.delete('/:id', MedicoController.destroy);

module.exports = router;