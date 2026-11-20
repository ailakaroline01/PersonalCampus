const express = require('express');
const autenticar = require('../middlewares/auth');
const controller = require('../controllers/perfil.controller');

const router = express.Router();

router.use(autenticar);

router.get('/', controller.obter);
router.put('/', controller.atualizar);
router.put('/senha', controller.alterarSenha);
router.delete('/', controller.excluir);

module.exports = router;
