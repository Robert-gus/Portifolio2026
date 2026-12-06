// ===================== SAUDAÇÃO =====================
function exibirSaudacao() {
    const horaAtual = new Date().getHours();
    let mensagem = "";

    if (horaAtual >= 5 && horaAtual < 12) {
        mensagem = "Bom dia!";
    } else if (horaAtual >= 12 && horaAtual < 18) {
        mensagem = "Boa tarde!";
    } else {
        mensagem = "Boa noite!";
    }
    document.getElementById("saudacao").innerText = mensagem;
}

exibirSaudacao();

// ===================== MENU MOBILE =====================
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    const aberto = navLinks.classList.toggle("aberto");
    menuToggle.classList.toggle("aberto", aberto);
    menuToggle.setAttribute("aria-expanded", aberto);
});

navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("aberto");
        menuToggle.classList.remove("aberto");
        menuToggle.setAttribute("aria-expanded", false);
    });
});

// ===================== NAV AO ROLAR + VOLTAR AO TOPO =====================
const topo = document.getElementById("topo");
const voltarTopo = document.getElementById("voltarTopo");

function aoRolar() {
    topo.classList.toggle("rolado", window.scrollY > 20);
    voltarTopo.classList.toggle("visivel", window.scrollY > 600);
}

window.addEventListener("scroll", aoRolar, { passive: true });
aoRolar();

// ===================== LINK ATIVO NO MENU =====================
const secoes = document.querySelectorAll("main section[id]");
const linksMenu = document.querySelectorAll(".nav-links a[href^='#']");

const observadorSecoes = new IntersectionObserver(
    (entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                linksMenu.forEach((link) => {
                    link.classList.toggle("ativo", link.getAttribute("href") === `#${entrada.target.id}`);
                });
            }
        });
    },
    { rootMargin: "-45% 0px -50% 0px" }
);

secoes.forEach((secao) => observadorSecoes.observe(secao));

// ===================== ANIMAÇÃO AO APARECER =====================
const observadorRevelar = new IntersectionObserver(
    (entradas) => {
        entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("visivel");
                observadorRevelar.unobserve(entrada.target);
            }
        });
    },
    { threshold: 0.12 }
);

document.querySelectorAll(".revelar").forEach((el) => observadorRevelar.observe(el));

// ===================== ABAS DOS CARDS DE PROJETO =====================
document.querySelectorAll(".abas").forEach((abas) => {
    const botoes = abas.querySelectorAll(".aba-btn");
    const paineis = abas.querySelectorAll(".aba-painel");

    botoes.forEach((botao) => {
        botao.addEventListener("click", () => {
            botoes.forEach((b) => b.classList.remove("ativa"));
            paineis.forEach((p) => p.classList.remove("ativa"));
            botao.classList.add("ativa");
            abas.querySelector(`[data-painel="${botao.dataset.aba}"]`).classList.add("ativa");
        });
    });
});

// ===================== IMAGENS DOS PROJETOS =====================
function carregarImagem(src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(src);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}

document.querySelectorAll(".projeto-imagem").forEach(async (bloco) => {
    const lista = (bloco.dataset.imagens || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const existentes = (await Promise.all(lista.map(carregarImagem))).filter(Boolean);
    bloco._imagens = existentes;

    if (existentes.length === 0) {
        bloco.classList.add("sem-imagem");
        return;
    }

    const capa = bloco.querySelector("img");
    if (capa.getAttribute("src") !== existentes[0]) capa.src = existentes[0];

    const contador = bloco.querySelector(".projeto-ampliar");
    if (contador && existentes.length > 1) {
        contador.querySelector(".ampliar-texto").textContent = `Ver ${existentes.length} imagens`;
    }

    bloco.addEventListener("click", () => abrirLightbox(existentes, 0, bloco.dataset.titulo));
});

const lightbox = document.getElementById("lightbox");
const lbImagem = document.getElementById("lbImagem");
const lbLegenda = document.getElementById("lbLegenda");
const lbAnterior = document.getElementById("lbAnterior");
const lbProxima = document.getElementById("lbProxima");

let lbLista = [];
let lbIndice = 0;
let lbTitulo = "";

function mostrarImagem() {
    lbImagem.src = lbLista[lbIndice];
    lbImagem.alt = `${lbTitulo} - imagem ${lbIndice + 1}`;
    lbLegenda.textContent = `${lbTitulo} — ${lbIndice + 1} / ${lbLista.length}`;
    const varias = lbLista.length > 1;
    lbAnterior.style.display = varias ? "" : "none";
    lbProxima.style.display = varias ? "" : "none";
}

function abrirLightbox(lista, indice, titulo) {
    lbLista = lista;
    lbIndice = indice;
    lbTitulo = titulo || "";
    mostrarImagem();
    lightbox.classList.add("aberto");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function fecharLightbox() {
    lightbox.classList.remove("aberto");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

function navegar(passo) {
    lbIndice = (lbIndice + passo + lbLista.length) % lbLista.length;
    mostrarImagem();
}

document.getElementById("lbFechar").addEventListener("click", fecharLightbox);
lbAnterior.addEventListener("click", () => navegar(-1));
lbProxima.addEventListener("click", () => navegar(1));

lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) fecharLightbox();
});

document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("aberto")) return;
    if (e.key === "Escape") fecharLightbox();
    if (e.key === "ArrowLeft") navegar(-1);
    if (e.key === "ArrowRight") navegar(1);
});

// ===================== "VER MAIS" DOS CARDS DE PROJETO =====================
document.querySelectorAll(".ver-mais").forEach((botao) => {
    botao.addEventListener("click", () => {
        const card = botao.closest(".projeto-card");
        const aberto = card.classList.toggle("expandido");
        botao.setAttribute("aria-expanded", aberto);
        botao.querySelector("span").textContent = aberto ? "Ver menos" : "Ver mais";
    });
});

// ===================== CARROSSEL DE PROJETOS =====================
document.querySelectorAll(".carrossel").forEach((carrossel) => {
    const trilha = carrossel.querySelector(".carrossel-trilha");
    const btnAnterior = carrossel.querySelector(".carrossel-anterior");
    const btnProximo = carrossel.querySelector(".carrossel-proximo");
    const pontosBox = carrossel.querySelector(".carrossel-pontos");
    const cards = () => trilha.querySelectorAll(".projeto-card");

    if (cards().length === 0) return;

    // Distância de um card + espaçamento
    const passo = () => {
        const gap = parseFloat(getComputedStyle(trilha).columnGap) || 0;
        return cards()[0].getBoundingClientRect().width + gap;
    };

    const visiveis = () => Math.max(1, Math.round((trilha.clientWidth + 1) / passo()));
    const totalPosicoes = () => Math.max(1, cards().length - visiveis() + 1);
    const posicaoAtual = () => Math.round(trilha.scrollLeft / passo());

    const irPara = (indice) => {
        const limite = totalPosicoes() - 1;
        const alvo = Math.min(Math.max(indice, 0), limite);
        trilha.scrollTo({ left: alvo * passo() });
    };

    function criarPontos() {
        const total = totalPosicoes();
        if (pontosBox.children.length === total) return;
        pontosBox.innerHTML = "";
        for (let i = 0; i < total; i++) {
            const ponto = document.createElement("button");
            ponto.className = "carrossel-ponto";
            ponto.setAttribute("aria-label", `Ir para posição ${i + 1}`);
            ponto.addEventListener("click", () => irPara(i));
            pontosBox.appendChild(ponto);
        }
    }

    function atualizar() {
        const maxScroll = trilha.scrollWidth - trilha.clientWidth;
        carrossel.classList.toggle("sem-rolagem", maxScroll <= 2);

        btnAnterior.disabled = trilha.scrollLeft <= 2;
        btnProximo.disabled = trilha.scrollLeft >= maxScroll - 2;

        criarPontos();
        const atual = Math.min(posicaoAtual(), pontosBox.children.length - 1);
        Array.from(pontosBox.children).forEach((p, i) => p.classList.toggle("ativo", i === atual));
    }

    btnAnterior.addEventListener("click", () => irPara(posicaoAtual() - 1));
    btnProximo.addEventListener("click", () => irPara(posicaoAtual() + 1));

    trilha.addEventListener("keydown", (e) => {
        if (e.target !== trilha) return;
        if (e.key === "ArrowRight") { e.preventDefault(); irPara(posicaoAtual() + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); irPara(posicaoAtual() - 1); }
    });

    let quadro = null;
    trilha.addEventListener("scroll", () => {
        if (quadro) return;
        quadro = requestAnimationFrame(() => { quadro = null; atualizar(); });
    }, { passive: true });

    window.addEventListener("resize", () => { pontosBox.innerHTML = ""; atualizar(); });
    atualizar();
});
