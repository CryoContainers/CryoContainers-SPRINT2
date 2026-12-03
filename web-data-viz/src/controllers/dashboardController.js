var dashboardModel = require("../models/dashboardModel");

function buscarResumo(req, res) {
    dashboardModel.buscarResumo(req.params.idEmpresa).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarConteineres(req, res) {
    var status = req.query.status || "Todos";
    var busca = "%" + (req.query.busca || "") + "%";

    dashboardModel.buscarConteineres(req.params.idEmpresa, status, busca).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

// Notificações
function buscarNotificacoes(req, res) {
    var idEmpresa = req.params.idEmpresa;

    dashboardModel.gerarAlertas(idEmpresa).then(function () {
        return dashboardModel.gerarNormalizacoes(idEmpresa);
    }).then(function () {
        return dashboardModel.buscarNotificacoes(idEmpresa);
    }).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

// Notificações - marcar como visto
function marcarVisto(req, res) {
    dashboardModel.marcarVisto(req.params.idAlerta, req.params.visto).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}



module.exports = {
    buscarResumo,
    buscarConteineres,
    marcarVisto,
    buscarNotificacoes
};