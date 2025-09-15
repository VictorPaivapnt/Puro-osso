const express = require('express');
const EspecializacaoController = require('../controllers/especializacaoController');

const router = express.Router();

router.get('/', EspecializacaoController.index);
router.get('/:id', EspecializacaoController.show);
router.post('/', EspecializacaoController.store);
router.put('/:id', EspecializacaoController.update);
router.delete('/:id', EspecializacaoController.destroy);

module.exports = router;