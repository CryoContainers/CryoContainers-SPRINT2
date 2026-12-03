var database = require("../database/config");

// os 4 números do topo
function buscarResumo(idEmpresa) {
    var instrucaoSql = `
        SELECT total, normais, emAlerta, semConexao
        FROM vw_resumo_conteineres
        WHERE fk_empresa = ?;
    `;
    return database.executar(instrucaoSql, [idEmpresa]);
}

// os cards, filtrados por status e por texto
function buscarConteineres(idEmpresa, status, busca) {
    var instrucaoSql = `
        SELECT id, codigo_identificacao, local_origem, local_destino,
               temperatura, dt_hora, status_atual
        FROM vw_conteiner_status
        WHERE fk_empresa = ?
          AND (? = 'Todos' OR status_atual = ?)
          AND codigo_identificacao LIKE ?
        ORDER BY id DESC;
    `;
    return database.executar(instrucaoSql, [idEmpresa, status, status, busca]);
}

// Notificações
function buscarNotificacoes(idEmpresa) {
    var instrucaoSql = `
        SELECT id, tipo, codigo, temperatura, data, visto
        FROM vw_notificacoes
        WHERE fk_empresa = ?
        ORDER BY id DESC
        LIMIT 30;
    `;
    return database.executar(instrucaoSql, [idEmpresa]);
}

// cria "alerta" quando a leitura mais nova passou de -18
function gerarAlertas(idEmpresa) {
    var instrucaoSql = `
        INSERT INTO alerta (fk_leitura, fk_tipo_alerta)
        SELECT id_leitura, 1
        FROM vw_ultima_leitura_sensor
        WHERE fk_empresa = ?
          AND temperatura > -18
          AND dt_hora >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)
          AND ultimo_tipo_alerta <> 1;
    `;
    return database.executar(instrucaoSql, [idEmpresa]);
}

// cria "normalização" quando voltou para -18 ou menos
function gerarNormalizacoes(idEmpresa) {
    var instrucaoSql = `
        INSERT INTO alerta (fk_leitura, fk_tipo_alerta)
        SELECT id_leitura, 4
        FROM vw_ultima_leitura_sensor
        WHERE fk_empresa = ?
          AND temperatura <= -18
          AND dt_hora >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)
          AND ultimo_tipo_alerta = 1;
    `;
    return database.executar(instrucaoSql, [idEmpresa]);
}

// Notificações - marcar como visto (UPDATE, não tem select, não virou view)
function marcarVisto(idAlerta, visto) {
    var instrucaoSql = `
        UPDATE alerta 
        SET status_visto = ${Number(visto)} 
        WHERE id = ${Number(idAlerta)};
    `;
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarResumo,
    buscarConteineres,
    gerarAlertas,
    gerarNormalizacoes,
    buscarNotificacoes,
    marcarVisto
};