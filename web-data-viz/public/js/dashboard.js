var idEmpresa = sessionStorage.FK_EMPRESA;
var filtroStatus = "Todos";
var filtroNotificacao = "Todas";

/* ---------- 4 números do topo ---------- */
function buscarResumo() {
    fetch(`/dashboard/resumo/${idEmpresa}`).then(function (resposta) {
        resposta.json().then(function (dados) {
            totalConteineres.innerHTML = dados[0].total;
            conteineresNormais.innerHTML = dados[0].normais;
            conteineresAlerta.innerHTML = dados[0].emAlerta;
            conteineresSemConexao.innerHTML = dados[0].semConexao;
        });
    });
}

/* ---------- cards (o filtro e a busca são feitos no SQL) ---------- */
function buscarConteineres() {
    fetch(`/dashboard/conteineres/${idEmpresa}?status=${filtroStatus}&busca=${inputBusca.value}`).then(function (resposta) {
        resposta.json().then(function (dados) {
            var html = "";

            for (var i = 0; i < dados.length; i++) {
                var c = dados[i];
                var card = "card-conteiner-card-sem-conexao";
                var temp = "card-temperatura-sem-conexao";
                var tag = "tag-status-status-cinza";

                if (c.status_atual == "Em alerta") {
                    card = "card-conteiner-card-alerta";
                    temp = "card-temperatura-temp-alerta";
                    tag = "tag-status-status-laranja";
                } else if (c.status_atual == "Normal") {
                    card = "card-conteiner-card-normal";
                    temp = "card-temperatura";
                    tag = "tag-status-status-verde";
                }

                var temperatura = "-- ºC";
                if (c.temperatura_sensor != null) {
                    temperatura = Number(c.temperatura_sensor).toFixed(1).replace(".", ",") + " ºC";
                }

                html += `
                <a href="../dashboard/dashboard.html" onclick="sessionStorage.ID_CONTEINER = ${c.id}">
                    <div class="${card}">
                        <div class="card-cabecalho">
                            <h3>${c.codigo_identificacao}</h3>
                            <div class="${tag}">${c.status_atual}</div>
                        </div>
                        <div class="${temp}">${temperatura}</div>
                        <div class="card-rodape">
                            <span>Limite: -18 °C</span><br>
                            <span>Atualizado: ${c.dt_hora || "Sem registros"}</span><br>
                            <span class="viagem">${c.local_origem} - ${c.local_destino}</span>
                        </div>
                    </div>
                </a>`;
            }

            gridConteineres.innerHTML = html || "<p>Nenhum contêiner encontrado.</p>";
        });
    });
}

// chamada pelos botões de filtro (onclick)
function filtrar(status, botao) {
    var botoes = document.querySelectorAll(".botoes-filtro button");
    for (var i = 0; i < botoes.length; i++) {
        botoes[i].className = "btn-filtro";
    }
    botao.className = "btn-filtro-ativo";

    filtroStatus = status;
    buscarConteineres();
}

/* ---------- notificações (guardadas no banco) ---------- */
var listaNotificacoes = [];

function buscarNotificacoes() {
    fetch(`/dashboard/notificacoes/${idEmpresa}`).then(function (resposta) {
        resposta.json().then(function (dados) {
            listaNotificacoes = dados;
            mostrarNotificacoes();
        });
    });
}

function mostrarNotificacoes() {
    var html = "";
    var novas = 0;

    for (var i = 0; i < listaNotificacoes.length; i++) {
        var n = listaNotificacoes[i];

        if (n.visto == 0) {
            novas++;
        }

        if (filtroNotificacao == "Alertas" && n.tipo != "alerta") continue;
        if (filtroNotificacao == "Normalizacoes" && n.tipo != "normalizacao") continue;

        var classe = "card-alerta-alerta-sucesso";
        var titulo = "Temperatura normalizada";
        if (n.tipo == "alerta") {
            classe = "card-alerta-alerta-perigo";
            titulo = "Temperatura em alerta";
        }

        html += `
        <div class="${classe}">
            <b>${titulo}</b>
            <div class="texto-checkbox">
                <p>Contêiner ${n.codigo}: ${Number(n.temperatura).toFixed(1).replace(".", ",")} ºC</p>
                <label>
                    <input type="checkbox" ${n.visto == 1 ? "checked" : ""} onchange="marcarVisto(${n.id}, this.checked)"> Visto
                </label>
            </div>
            <p>${n.data}</p>
        </div>`;
    }

    listaAlertas.innerHTML = html || "<p>Nenhuma notificação.</p>";
    etiquetaNova.innerHTML = novas + " novas";
}
//Funcao de marcar visto
function marcarVisto(idAlerta, marcado) {
    if (marcado) {
    var visto = 1;
    } else {
    var visto = 0;
    };
    fetch(`/dashboard/visto/${idAlerta}/${visto}`, { method: "POST" }).then(function () {
        buscarNotificacoes();
    });
}
// chamada pelos links Todas / Alertas / Normalizações (onclick)
function filtrarNotificacoes(tipo, link) {
    var links = document.querySelectorAll(".filtros-linha a");
    for (var i = 0; i < links.length; i++) {
        links[i].className = "";
    }
    link.className = "link-ver-todas";

    filtroNotificacao = tipo;
    mostrarNotificacoes();
}

/* ---------- ao abrir a tela ---------- */
function atualizarTudo() {
    buscarResumo();
    buscarConteineres();
    buscarNotificacoes();
}

document.addEventListener("DOMContentLoaded", function () {
    validarSessao();
    atualizarTudo();
    setInterval(atualizarTudo, 5000);
});