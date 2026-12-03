CREATE DATABASE MONITORAMENTO;
USE MONITORAMENTO;

CREATE TABLE empresa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_ativacao VARCHAR(50) UNIQUE,
    razao_social VARCHAR(50) NOT NULL,
    nome_fantasia VARCHAR(70),
    cnpj CHAR(14) NOT NULL UNIQUE
);

CREATE TABLE usuario (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    cpf CHAR(11) NOT NULL UNIQUE,
    telefone VARCHAR(20) NULL UNIQUE,
    senha VARCHAR(200) NOT NULL,
    dt_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
    fk_empresa INT NOT NULL,
    CONSTRAINT ckFk_empresa_usuario FOREIGN KEY (fk_empresa)
    REFERENCES empresa (id)
);

CREATE TABLE viagem (
    id INT AUTO_INCREMENT PRIMARY KEY,
    local_origem VARCHAR(45),
    local_destino VARCHAR(45),
    dt_inicio DATE,
    dt_final DATE,
    situacao VARCHAR(45),
    CONSTRAINT chk_status_viagem CHECK (situacao IN('Planejada', 'Em andamento', 'Finalizada' ))
);

CREATE TABLE conteiner (
    id INT PRIMARY KEY AUTO_INCREMENT,
    codigo_identificacao VARCHAR(11) UNIQUE NOT NULL,
    fk_empresa INT NOT NULL,
    fk_viagem INT NOT NULL,
    CONSTRAINT ckFk_empresa_conteiner FOREIGN KEY (fk_empresa) 
    REFERENCES empresa (id),
    CONSTRAINT ckFk_viagem_conteiner FOREIGN KEY (fk_viagem)
    REFERENCES viagem(id)
);


CREATE TABLE sensor (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tipo VARCHAR(10),
    statuss VARCHAR(15) DEFAULT 'Inativo',
    fk_conteiner INT NOT NULL,
    CONSTRAINT ckStatus_sensor CHECK (status_sensor IN ('Inativo', 'Ativo')),
    CONSTRAINT ckFK_conteiner_sensor FOREIGN KEY (fk_conteiner)
    REFERENCES conteiner (id)
);

CREATE TABLE leitura (
    id INT PRIMARY KEY AUTO_INCREMENT,
    temperatura DECIMAL(6,2),
    dt_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    fk_sensor INT NOT NULL,
    CONSTRAINT ckFK_sensor_leitura_sensor FOREIGN KEY (fk_sensor)
    REFERENCES sensor (id)
);

CREATE TABLE tipo_alerta (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome_alerta VARCHAR(45) NOT NULL,
    descricao VARCHAR(100)
);

CREATE TABLE alerta (
    id INT PRIMARY KEY AUTO_INCREMENT,
    dt_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    status_visto TINYINT DEFAULT 0,
    fk_leitura INT NOT NULL,
    fk_tipo_alerta INT NOT NULL,
    CONSTRAINT chkstatus CHECK (status_visto IN(0, 1)),
    CONSTRAINT ckFK_tipo_alerta FOREIGN KEY (fk_tipo_alerta)
    REFERENCES tipo_alerta(id),
    CONSTRAINT ckFK_leitura_alerta FOREIGN KEY (fk_leitura)
    REFERENCES leitura (id)  
);

USE MONITORAMENTO;

-- 1) empresa (ids 1 a 4)
INSERT INTO empresa (codigo_ativacao, razao_social, nome_fantasia, cnpj) VALUES
('ATV-2026-0001', 'Frigorifico Atlantico Ltda', 'Atlantico Frios', '12345678000190'),
('ATV-2026-0002', 'Hortifruti Sul Exportadora SA', 'Sul Export', '98765432000110'),
('ATV-2026-0003', 'Pescados do Norte Ltda', 'Norte Pescados', '11222333000144'),
('ATV-2026-0004', 'Laticinios Serra Azul SA', 'Serra Azul', '55666777000188');

-- 2) usuario
INSERT INTO usuario (nome, email, cpf, telefone, senha, fk_empresa) VALUES
('Carlos Mendes', 'carlos.mendes@atlantico.com.br', '12345678901', '11987654321', 'hash_senha_carlos_123', 1),
('Fernanda Lima', 'fernanda.lima@norte.com.br', '98765432100', '11912345678', 'hash_senha_fernanda_456', 3),
('Rafael Souza', 'rafael.souza@sulexport.com.br', '45678912300', '11955556666', 'hash_senha_rafael_789', 2),
('Juliana Costa', 'juliana.costa@serraazul.com.br', '32165498700', NULL, 'hash_senha_juliana_321', 4);

-- 3) viagem (ids 1 a 4)
INSERT INTO viagem (local_origem, local_destino, dt_inicio, dt_final, situacao) VALUES
('Santos - SP', 'Roterda - NL', '2026-10-01', '2026-10-25', 'Em andamento'),
('Paranagua - PR', 'Hamburgo - DE', '2026-11-05', '2026-11-28', 'Planejada'),
('Santos - SP', 'Antuerpia - BE', '2026-09-01', '2026-09-22', 'Finalizada'),
('Itajai - SC', 'Valencia - ES', '2026-10-15', '2026-11-08', 'Em andamento');

-- 4) conteiner (ids 1 a 4)
INSERT INTO conteiner (codigo_identificacao, fk_empresa, fk_viagem) VALUES
('MSCU1234567', 1, 1),
('HLXU7654321', 2, 2),
('MAEU9988776', 3, 3),
('CMAU5544332', 4, 4);

-- 6) sensor (ids 1 a 4)
INSERT INTO sensor (tipo, statuss, fk_conteiner) VALUES
('Temp', 'Ativo', 1),
('Temp', 'Ativo', 2),
('Temp', 'Inativo', 3),
('Temp', 'Ativo', 4);

-- 7) leitura_sensor (ids 1 a 8)
INSERT INTO leitura (temperatura, dt_hora, fk_sensor) VALUES
(-18.50, '2026-10-10 08:00:00', 1),
(-16.20, '2026-10-10 08:05:00', 1),
(-9.80,  '2026-10-10 08:10:00', 1),
(1.20,   '2026-10-12 09:00:00', 2),
(9.30,   '2026-10-12 09:05:00', 2),
(-19.70, '2026-09-10 10:00:00', 3),
(5.20,   '2026-10-20 14:00:00', 4),
(11.40,  '2026-10-20 14:05:00', 4);

-- 8) tipo_alerta (ids 1 a 3)
INSERT INTO tipo_alerta (nome_alerta, descricao) VALUES
('Temperatura critica', 'Temperatura acima do limite critico da carga'),
('Temperatura fora do ideal', 'Temperatura fora da faixa ideal, abaixo do limite critico'),
('Perda de comunicacao', 'Sensor sem enviar leituras por tempo acima do esperado'),
('Normalizacao', 'Temperatura voltou ao limite');

-- 9) alerta
INSERT INTO alerta (dt_hora, status_visto, fk_leitura, fk_tipo_alerta) VALUES
('2026-10-10 08:10:30', 0, 3, 1),
('2026-10-12 09:00:30', 1, 4, 2),
('2026-10-12 09:05:30', 0, 5, 2),
('2026-10-20 14:05:30', 0, 8, 1);


SELECT * FROM conteiner;

CREATE USER 'inserirDadosTemperatura'@'%' IDENTIFIED BY 'inserirDadosTemperatura';
GRANT INSERT, SELECT ON MONITORAMENTO.leitura TO 'inserirDadosTemperatura'@'%';
FLUSH PRIVILEGES;

INSERT INTO leitura (temperatura, fk_sensor) VALUES 
(-29, 1);

INSERT INTO leitura (temperatura, fk_sensor) VALUES (-20, 1);

-- buscarDados
CREATE OR REPLACE VIEW vw_conteiner_viagem AS
SELECT c.id AS id_conteiner,
       c.codigo_identificacao,
       v.local_origem,
       v.local_destino,
       DATE_FORMAT(v.dt_inicio, '%d/%m/%Y') AS dt_inicio,
       DATE_FORMAT(v.dt_final, '%d/%m/%Y') AS dt_final
FROM conteiner c
JOIN viagem v ON c.fk_viagem = v.id;

-- buscarAtual (leitura mais nova de cada contêiner)
CREATE OR REPLACE VIEW vw_temperatura_atual AS
SELECT s.fk_conteiner AS id_conteiner,
       l.temperatura
FROM leitura l
JOIN sensor s ON l.fk_sensor = s.id
WHERE l.id = (
    SELECT MAX(l2.id)
    FROM leitura l2
    JOIN sensor s2 ON l2.fk_sensor = s2.id
    WHERE s2.fk_conteiner = s.fk_conteiner
);

-- buscarTempoFora (cada leitura acima de -18 vale 15 minutos)
CREATE OR REPLACE VIEW vw_tempo_fora AS
SELECT c.id AS id_conteiner,
       SEC_TO_TIME(COUNT(l.id) * 15 * 60) AS tempo
FROM conteiner c
LEFT JOIN sensor s ON s.fk_conteiner = c.id
LEFT JOIN leitura l ON l.fk_sensor = s.id AND l.temperatura > -18
GROUP BY c.id;

-- buscarMaiorDesvio
CREATE OR REPLACE VIEW vw_maior_desvio AS
SELECT c.id AS id_conteiner,
       MAX(l.temperatura) AS pico,
       MAX(l.temperatura) + 18 AS desvio
FROM conteiner c
LEFT JOIN sensor s ON s.fk_conteiner = c.id
LEFT JOIN leitura l ON l.fk_sensor = s.id AND l.temperatura > -18
GROUP BY c.id;

-- buscarGrafico (cada leitura vale 15 minutos a partir da primeira do contêiner)
CREATE OR REPLACE VIEW vw_grafico AS
SELECT s.fk_conteiner AS id_conteiner,
       l.id,
       l.temperatura,
       DATE_FORMAT(
           DATE_ADD(MIN(l.dt_hora) OVER (PARTITION BY s.fk_conteiner),
                    INTERVAL (ROW_NUMBER() OVER (PARTITION BY s.fk_conteiner ORDER BY l.id) - 1) * 15 MINUTE),
           '%H:%i') AS horario
FROM leitura l
JOIN sensor s ON l.fk_sensor = s.id;

-- buscarHistorico
CREATE OR REPLACE VIEW vw_historico AS
SELECT s.fk_conteiner AS id_conteiner,
       l.id,
       l.dt_hora,
       DATE_FORMAT(l.dt_hora, '%d/%m/%Y') AS data,
       DATE_FORMAT(l.dt_hora, '%H:%i:%s') AS hora,
       l.temperatura,
       IF(l.temperatura > -18, 'Atenção', 'Normal') AS status
FROM leitura l
JOIN sensor s ON l.fk_sensor = s.id;