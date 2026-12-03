var dashboard_especificaModel = require("../models/dashboard_especificaModel");

function buscarDados(req, res) {
    dashboard_especificaModel.buscarDados(req.params.idConteiner).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarAtual(req, res) {
    dashboard_especificaModel.buscarAtual(req.params.idConteiner).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarTempoFora(req, res) {
    dashboard_especificaModel.buscarTempoFora(req.params.idConteiner).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarMaiorDesvio(req, res) {
    dashboard_especificaModel.buscarMaiorDesvio(req.params.idConteiner).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarGrafico(req, res) {
    dashboard_especificaModel.buscarGrafico(req.params.idConteiner).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

function buscarHistorico(req, res) {
    var data = req.query.data || "";

    dashboard_especificaModel.buscarHistorico(req.params.idConteiner, data).then(function (resultado) {
        res.status(200).json(resultado);
    }).catch(function (erro) {
        console.log(erro);
        res.status(500).json(erro.sqlMessage);
    });
}

module.exports = {
    buscarDados, buscarAtual, buscarTempoFora,
    buscarMaiorDesvio, buscarGrafico, buscarHistorico
};