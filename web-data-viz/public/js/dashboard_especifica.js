
var idConteiner = sessionStorage.ID_CONTEINER;

function buscarDados() {
    fetch(`/dashboard_especifica/dados/${idConteiner}`).then(function (resposta) {
        resposta.json().then(function (dados) {
            var c = dados[0];
            tituloConteiner.innerHTML = `Contêiner ${c.codigo_identificacao} - Dashboard de monitoramento térmico em tempo real`;
            dadosViagem.innerHTML = `${c.local_origem} - ${c.local_destino} ${c.dt_inicio} - ${c.dt_final}`;
        });
    });
}

function buscarAtual() {
    fetch(`/dashboard_especifica/atual/${idConteiner}`).then(function (resposta) {
        resposta.json().then(function (dados) {

            if (dados.length == 0) {
                temperaturaAtual.innerHTML = "--";
                situacaoAtual.innerHTML = "Sem leituras";
                return;
            }

            var temp = Number(dados[0].temperatura_sensor);
            temperaturaAtual.innerHTML = temp + "°C";

            if (temp > -18) {
                situacaoAtual.innerHTML = "Acima do limite!";
                temperaturaAtual.style.color = "red";
                situacaoAtual.style.color = "red";
            } else {
                situacaoAtual.innerHTML = "Dentro do limite";
                temperaturaAtual.style.color = "lightgreen";
                situacaoAtual.style.color = "lightgreen";
            }
        });
    });
}

function buscarTempoFora() {
    fetch(`/dashboard_especifica/tempo-fora/${idConteiner}`).then(function (resposta) {
        resposta.json().then(function (dados) {
            tempoForaLimite.innerHTML = dados[0].tempo;
        });
    });
}

function buscarMaiorDesvio() {
    fetch(`/dashboard_especifica/maior-desvio/${idConteiner}`).then(function (resposta) {
        resposta.json().then(function (dados) {

            if (dados[0].pico == null) {
                maiorDesvio.innerHTML = "0,0°C";
                picoMaximo.innerHTML = "Nenhuma leitura acima de -18°C";
            } else {
                maiorDesvio.innerHTML = Number(dados[0].desvio).toFixed(1) + "°C";
                picoMaximo.innerHTML = `Pico máximo: ${dados[0].pico}°C | Limite adequado: -18°C`;
            }
        });
    });
}

function buscarGrafico() {
    fetch(`/dashboard_especifica/grafico/${idConteiner}`).then(function (resposta) {
        resposta.json().then(function (dados) {
            dados.reverse();

            chart_temperatura.data.labels = dados.map(function (x) { return x.horario; });
            chart_temperatura.data.datasets[0].data = dados.map(function (x) { return Number(x.temperatura_sensor); });
            chart_temperatura.update();
        });
    });
}

function buscarHistorico() {
    fetch(`/dashboard_especifica/historico/${idConteiner}?data=${dataFiltro.value}`).then(function (resposta) {
        resposta.json().then(function (dados) {
            var html = "";

            for (var i = 0; i < dados.length; i++) {
                var classe = dados[i].status == "Atenção" ? "atencao" : "";

                html += `
                <div class="linhaHistorico">
                    <p>${dados[i].data}</p>
                    <p>${dados[i].hora}</p>
                    <p>${Number(dados[i].temperatura_sensor)} ºC</p>
                    <p class="${classe}">${dados[i].status}</p>
                </div>`;
            }

            linhasHistorico.innerHTML = html || "<p>Nenhum registro.</p>";
        });
    });
}

function atualizarTudo() {
    buscarAtual();
    buscarTempoFora();
    buscarMaiorDesvio();
    buscarGrafico();
    buscarHistorico();
}

document.addEventListener("DOMContentLoaded", function () {
    validarSessao();
    buscarDados();
    atualizarTudo();
    setInterval(atualizarTudo, 5000);
});