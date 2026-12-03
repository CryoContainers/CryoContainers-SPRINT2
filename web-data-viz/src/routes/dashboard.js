var express = require("express");
var router = express.Router();

var dashboardController = require("../controllers/dashboardController");

router.get("/resumo/:idEmpresa", function (req, res) {
    dashboardController.buscarResumo(req, res);
});

router.get("/conteineres/:idEmpresa", function (req, res) {
    dashboardController.buscarConteineres(req, res);
});

router.get("/notificacoes/:idEmpresa", function (req, res) {
    dashboardController.buscarNotificacoes(req, res);
});

router.post("/visto/:idAlerta/:visto", function (req, res) {
    dashboardController.marcarVisto(req, res);
}); 




module.exports = router;