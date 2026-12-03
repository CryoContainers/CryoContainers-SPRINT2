var database = require("../database/config");

// título e viagem
function buscarDados(idConteiner) {
    var instrucaoSql = `
        SELECT codigo_identificacao, local_origem, local_destino, dt_inicio, dt_final
        FROM vw_conteiner_viagem
        WHERE id_conteiner = ?;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// temperatura atual
function buscarAtual(idConteiner) {
    var instrucaoSql = `
        SELECT temperatura
        FROM vw_temperatura_atual
        WHERE id_conteiner = ?;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// tempo fora do limite
function buscarTempoFora(idConteiner) {
    var instrucaoSql = `
        SELECT tempo
        FROM vw_tempo_fora
        WHERE id_conteiner = ?;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// maior desvio
function buscarMaiorDesvio(idConteiner) {
    var instrucaoSql = `
        SELECT pico, desvio
        FROM vw_maior_desvio
        WHERE id_conteiner = ?;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// gráfico: últimas 10 leituras
function buscarGrafico(idConteiner) {
    var instrucaoSql = `
        SELECT id, temperatura, horario
        FROM vw_grafico
        WHERE id_conteiner = ?
        ORDER BY id DESC LIMIT 10;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// histórico (se vier uma data, só daquele dia)
function buscarHistorico(idConteiner, data) {
    var instrucaoSql = `
        SELECT data, hora, temperatura, status
        FROM vw_historico
        WHERE id_conteiner = ? AND dt_hora LIKE ?
        ORDER BY id DESC;
    `;
    return database.executar(instrucaoSql, [idConteiner, data + '%']);
}

module.exports = {
    buscarDados,
    buscarAtual,
    buscarTempoFora,
    buscarMaiorDesvio,
    buscarGrafico,
    buscarHistorico
};