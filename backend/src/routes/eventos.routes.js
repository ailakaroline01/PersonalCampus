const express = require('express');
const controller = require('../controllers/eventos.controller');
const autenticar = require('../middlewares/auth');

const router = express.Router();
router.use(autenticar);

router.get('/', controller.listar);
router.post('/', controller.criar);
router.put('/:id', controller.atualizar);
router.patch('/:id/concluido', controller.concluir);
router.delete('/:id', controller.excluir);

module.exports = router;