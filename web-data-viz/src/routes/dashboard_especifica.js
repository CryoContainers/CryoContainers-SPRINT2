var express = require("express");
var router = express.Router();

var dashboard_especificaController = require("../controllers/dashboard_especificaController");

router.get("/dados/:idConteiner", function (req, res) {
    dashboard_especificaController.buscarDados(req, res);
});

router.get("/atual/:idConteiner", function (req, res) {
    dashboard_especificaController.buscarAtual(req, res);
});

router.get("/tempo-fora/:idConteiner", function (req, res) {
    dashboard_especificaController.buscarTempoFora(req, res);
});

router.get("/maior-desvio/:idConteiner", function (req, res) {
    dashboard_especificaController.buscarMaiorDesvio(req, res);
});

router.get("/grafico/:idConteiner", function (req, res) {
    dashboard_especificaController.buscarGrafico(req, res);
});

router.get("/historico/:idConteiner", function (req, res) {
    dashboard_especificaController.buscarHistorico(req, res);
});

module.exports = router;