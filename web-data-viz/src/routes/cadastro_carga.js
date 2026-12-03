var express = require("express");
var router = express.Router();

var cadastro_cargaController = require("../controllers/cadastro_cargaController");

router.post("/cadastrar", function (req, res) {
    cadastro_cargaController.cadastrar(req, res);
});

module.exports = router;