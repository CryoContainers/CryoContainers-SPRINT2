var database = require("../database/config");

// Consulta base: cada contêiner com a última leitura e o status.
// As duas funções abaixo reaproveitam este texto.
var consultaBase = `
    SELECT
        c.id,
        c.codigo_identificacao,
        v.local_origem,
        v.local_destino,
        ultima.temperatura_sensor,
        DATE_FORMAT(ultima.dt_hora, '%d/%m/%Y %H:%i:%s') AS dt_hora,
        CASE
            WHEN ultima.dt_hora IS NULL THEN 'Sem conexão'
            WHEN ultima.status_sensor <> 'Ativo' THEN 'Sem conexão'
            WHEN ultima.dt_hora < DATE_SUB(NOW(), INTERVAL 15 MINUTE) THEN 'Sem conexão'
            WHEN ultima.temperatura_sensor > -18 THEN 'Em alerta'
            ELSE 'Normal'
        END AS status_atual
    FROM conteiner c
    LEFT JOIN viagem v ON c.fk_viagem = v.id
    LEFT JOIN (
        SELECT s.fk_conteiner, s.status_sensor, l.temperatura_sensor, l.dt_hora
        FROM sensor s
        LEFT JOIN leitura_sensor l ON l.id = (
            SELECT MAX(l2.id) FROM leitura_sensor l2 WHERE l2.fk_sensor = s.id
        )
    ) AS ultima ON ultima.fk_conteiner = c.id
    WHERE c.fk_empresa = ?
`;

// os 4 números do topo
function buscarResumo(idEmpresa) {
    var instrucaoSql = `
        SELECT COUNT(*) AS total,
               IFNULL(SUM(status_atual = 'Normal'), 0) AS normais,
               IFNULL(SUM(status_atual = 'Em alerta'), 0) AS emAlerta,
               IFNULL(SUM(status_atual = 'Sem conexão'), 0) AS semConexao
        FROM (${consultaBase}) AS t;
    `;
    return database.executar(instrucaoSql, [idEmpresa]);
}

// os cards, já filtrados por status e por texto
function buscarConteineres(idEmpresa, status, busca) {
    var instrucaoSql = `
        SELECT * FROM (${consultaBase}) AS t
        WHERE (? = 'Todos' OR status_atual = ?)
          AND codigo_identificacao LIKE ?
        ORDER BY id DESC;
    `;
    return database.executar(instrucaoSql, [idEmpresa, status, status, busca]);
}

// Notificações
function buscarNotificacoes(idEmpresa) {
    var instrucaoSql = `
        SELECT a.id,
               IF(a.fk_tipo_alerta = 4, 'normalizacao', 'alerta') AS tipo,
               c.codigo_identificacao AS codigo,
               l.temperatura_sensor AS temperatura,
               DATE_FORMAT(a.dt_hora, '%d/%m/%Y %H:%i:%s') AS data,
               a.status_visto AS visto
        FROM alerta a
        JOIN leitura_sensor l ON a.fk_leitura = l.id
        JOIN sensor s ON l.fk_sensor = s.id
        JOIN conteiner c ON s.fk_conteiner = c.id
        WHERE c.fk_empresa = ?
        ORDER BY a.id DESC
        LIMIT 30;
    `;
    return database.executar(instrucaoSql, [idEmpresa]);
}

// cria "alerta" quando a leitura mais nova passou de -18
function gerarAlertas(idEmpresa) {
    var instrucaoSql = `
        INSERT INTO alerta (fk_leitura, fk_tipo_alerta)
        SELECT l.id, 1
        FROM sensor s
        JOIN conteiner c ON s.fk_conteiner = c.id
        JOIN leitura_sensor l ON l.id = (
            SELECT MAX(l3.id) FROM leitura_sensor l3 WHERE l3.fk_sensor = s.id
        )
        WHERE c.fk_empresa = ?
          AND l.temperatura_sensor > -18
          AND l.dt_hora >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)
          AND IFNULL((
                SELECT a2.fk_tipo_alerta
                FROM alerta a2
                JOIN leitura_sensor l2 ON a2.fk_leitura = l2.id
                WHERE l2.fk_sensor = s.id
                ORDER BY a2.id DESC LIMIT 1
              ), 0) <> 1;
    `;
    return database.executar(instrucaoSql, [idEmpresa]);
}

// cria "normalização" quando voltou para -18 ou menos
function gerarNormalizacoes(idEmpresa) {
    var instrucaoSql = `
        INSERT INTO alerta (fk_leitura, fk_tipo_alerta)
        SELECT l.id, 4
        FROM sensor s
        JOIN conteiner c ON s.fk_conteiner = c.id
        JOIN leitura_sensor l ON l.id = (
            SELECT MAX(l3.id) FROM leitura_sensor l3 WHERE l3.fk_sensor = s.id
        )
        WHERE c.fk_empresa = ?
          AND l.temperatura_sensor <= -18
          AND l.dt_hora >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)
          AND IFNULL((
                SELECT a2.fk_tipo_alerta
                FROM alerta a2
                JOIN leitura_sensor l2 ON a2.fk_leitura = l2.id
                WHERE l2.fk_sensor = s.id
                ORDER BY a2.id DESC LIMIT 1), 0) = 1;
    `;
    return database.executar(instrucaoSql, [idEmpresa]);
}

// Notificações - marcar como visto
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

