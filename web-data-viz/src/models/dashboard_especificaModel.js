var database = require("../database/config");

// título e viagem
function buscarDados(idConteiner) {
    var instrucaoSql = `
        SELECT c.codigo_identificacao, v.local_origem, v.local_destino,
               DATE_FORMAT(v.dt_inicio, '%d/%m/%Y') AS dt_inicio,
               DATE_FORMAT(v.dt_final, '%d/%m/%Y') AS dt_final
        FROM conteiner c
        JOIN viagem v ON c.fk_viagem = v.id
        WHERE c.id = ?;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// temperatura atual (a leitura mais nova)
function buscarAtual(idConteiner) {
    var instrucaoSql = `
        SELECT l.temperatura_sensor
        FROM leitura_sensor l
        JOIN sensor s ON l.fk_sensor = s.id
        WHERE s.fk_conteiner = ?
        ORDER BY l.id DESC LIMIT 1;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// tempo fora do limite: cada leitura acima de -18 vale 15 minutos
function buscarTempoFora(idConteiner) {
    var instrucaoSql = `
        SELECT SEC_TO_TIME(COUNT(*) * 15 * 60) AS tempo
        FROM leitura_sensor l
        JOIN sensor s ON l.fk_sensor = s.id
        WHERE s.fk_conteiner = ? AND l.temperatura_sensor > -18;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// maior desvio: a maior temperatura acima de -18
function buscarMaiorDesvio(idConteiner) {
    var instrucaoSql = `
        SELECT MAX(l.temperatura_sensor) AS pico,
               MAX(l.temperatura_sensor) + 18 AS desvio
        FROM leitura_sensor l
        JOIN sensor s ON l.fk_sensor = s.id
        WHERE s.fk_conteiner = ? AND l.temperatura_sensor > -18;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// gráfico: últimas 10 leituras; cada uma vale 15 minutos a partir da primeira
function buscarGrafico(idConteiner) {
    var instrucaoSql = `
        SELECT * FROM (
            SELECT l.id, l.temperatura_sensor,
                   DATE_FORMAT(
                       DATE_ADD(MIN(l.dt_hora) OVER (),
                                INTERVAL (ROW_NUMBER() OVER (ORDER BY l.id) - 1) * 15 MINUTE),
                       '%H:%i') AS horario
            FROM leitura_sensor l
            JOIN sensor s ON l.fk_sensor = s.id
            WHERE s.fk_conteiner = ?
        ) AS todas
        ORDER BY id DESC LIMIT 10;
    `;
    return database.executar(instrucaoSql, [idConteiner]);
}

// histórico: últimas 10 leituras (e, se vier uma data, só daquele dia)
function buscarHistorico(idConteiner, data) {
    var instrucaoSql = `
        SELECT DATE_FORMAT(l.dt_hora, '%d/%m/%Y') AS data,
               DATE_FORMAT(l.dt_hora, '%H:%i:%s') AS hora,
               l.temperatura_sensor,
               IF(l.temperatura_sensor > -18, 'Atenção', 'Normal') AS status
        FROM leitura_sensor l
        JOIN sensor s ON l.fk_sensor = s.id
        WHERE s.fk_conteiner = ? AND l.dt_hora LIKE ?
        ORDER BY l.id DESC;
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