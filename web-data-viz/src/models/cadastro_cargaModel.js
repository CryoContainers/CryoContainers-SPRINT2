var database = require("../database/config");

function buscarPorCodigo(codigo) {
    var instrucaoSql = `SELECT id FROM conteiner WHERE codigo_identificacao = ?;`;
    return database.executar(instrucaoSql, [codigo]);
}

function cadastrarViagem(origem, destino, dtInicio, dtFinal) {
    var instrucaoSql = `
        INSERT INTO viagem (local_origem, local_destino, dt_inicio, dt_final, status)
        VALUES (?, ?, ?, ?,
            CASE
                WHEN CURDATE() < ? THEN 'Planejada'
                WHEN CURDATE() > ? THEN 'Finalizada'
                ELSE 'Em andamento'
            END);
    `;
    return database.executar(instrucaoSql, [origem, destino, dtInicio, dtFinal, dtInicio, dtFinal]);
}

function cadastrarConteiner(codigo, idEmpresa, idViagem) {
    var instrucaoSql = `
        INSERT INTO conteiner (codigo_identificacao, fk_empresa, fk_viagem)
        VALUES (?, ?, ?);
    `;
    return database.executar(instrucaoSql, [codigo, idEmpresa, idViagem]);
}

function cadastrarSensor(idConteiner) {
    var instrucaoSql = `
        INSERT INTO sensor (tipo, status_sensor, fk_conteiner)
        VALUES ('Temp', 'Ativo', ?);
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

module.exports = {
    buscarPorCodigo,
    cadastrarViagem,
    cadastrarConteiner,
    cadastrarSensor
};