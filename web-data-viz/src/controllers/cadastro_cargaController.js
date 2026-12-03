var cadastro_cargaModel = require("../models/cadastro_cargaModel");

async function cadastrar(req, res) {

    var { codigo, idEmpresa, origem, destino, dtInicio, dtFinal } = req.body;

    if (!codigo || !idEmpresa || !origem || !destino || !dtInicio || !dtFinal) {
        return res.status(400).send("Preencha todos os campos!");
    }

    try {
        var existentes = await cadastro_cargaModel.buscarPorCodigo(codigo);

        if (existentes.length > 0) {
            return res.status(409).send("Esse contêiner já está cadastrado!");
        }

        // a ordem importa: cada cadastro usa o id do anterior
        var viagem = await cadastro_cargaModel.cadastrarViagem(origem, destino, dtInicio, dtFinal);
        var conteiner = await cadastro_cargaModel.cadastrarConteiner(codigo, idEmpresa, viagem.insertId);
        await cadastro_cargaModel.cadastrarSensor(conteiner.insertId);

        res.status(201).json({ id: conteiner.insertId });

    } catch (erro) {
        console.error(erro);
        res.status(500).send("Erro ao cadastrar o contêiner.");
    }

}

module.exports = {
    cadastrar
};