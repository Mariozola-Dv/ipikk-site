document.addEventListener("DOMContentLoaded", () => {

    const abrirChat = document.getElementById("abrir-chat");
    const fecharChat = document.getElementById("fechar-chat");
    const caixaChat = document.getElementById("caixa-chat");
    const enviarChat = document.getElementById("enviar-chat");
    const inputChat = document.getElementById("input-chat");
    const mensagensChat = document.getElementById("mensagens-chat");

    if (!abrirChat || !caixaChat) return;

    /* =========================
       ABRIR / FECHAR CHAT
    ========================== */
    abrirChat.addEventListener("click", () => {
        caixaChat.style.display = "flex";
    });

    fecharChat.addEventListener("click", () => {
        caixaChat.style.display = "none";
    });

    /* =========================
       CRIAR MENSAGEM
    ========================== */
    function criarMensagem(texto, tipo) {
        const div = document.createElement("div");
        div.classList.add("mensagem", tipo);
        div.innerHTML = texto;
        mensagensChat.appendChild(div);
        mensagensChat.scrollTop = mensagensChat.scrollHeight;
    }

    /* =========================
       BASE DE CONHECIMENTO (IA SIMPLES)
    ========================== */
    function responderPergunta(texto) {

        const t = texto.toLowerCase();

        // 📍 localização
        if (t.includes("localização") || t.includes("onde fica") || t.includes("localizado")) {
            return "📍 O Instituto Politécnico Industrial do Kilamba Kiaxi está localizado no Kilamba Kiaxi, Luanda - Angola.";
        }

        // 👨‍🏫 diretor
        if (t.includes("diretor") || t.includes("quem dirige")) {
            return "👨‍🏫 O diretor da instituição é Ferreira Manuel Fragoso.";
        }

        // 📚 cursos
        if (t.includes("curso") || t.includes("formação")) {
            return "📚 O instituto possui vários cursos técnicos como Informática, Electricidade, Construção Civil, Mecânica e outros.";
        }

        // 📝 matrículas
        if (t.includes("matrícula") || t.includes("inscrição")) {
            return "📝 As matrículas geralmente abrem no início do ano lectivo. Recomenda-se acompanhar o site para datas oficiais.";
        }

        // 🎓 geral
        if (t.includes("ipikk") || t.includes("instituto")) {
            return "🎓 O IPIKK é uma instituição de ensino técnico focada na formação profissional em Angola.";
        }

        // fallback inteligente
        return "🤖 Não encontrei uma resposta exacta para isso, mas podes reformular a pergunta ou perguntar sobre cursos, diretor, localização ou matrículas.";
    }

    /* =========================
       ENVIAR MENSAGEM
    ========================== */
    function enviarMensagem() {

        const texto = inputChat.value.trim();
        if (!texto) return;

        criarMensagem(texto, "usuario");
        inputChat.value = "";

        // efeito "a escrever"
        const loading = document.createElement("div");
        loading.classList.add("mensagem", "bot");
        loading.innerHTML = "⏳ A processar...";
        mensagensChat.appendChild(loading);
        mensagensChat.scrollTop = mensagensChat.scrollHeight;

        setTimeout(() => {
            loading.remove();

            const resposta = responderPergunta(texto);
            criarMensagem(resposta, "bot");

        }, 900);
    }

    enviarChat.addEventListener("click", enviarMensagem);

    inputChat.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            enviarMensagem();
        }
    });

});