/* ============================= */
/*  SAFE INIT - EVITA ERROS     */
/* ============================= */

function safe(fn) {
    try {
        fn();
    } catch (e) {
        console.warn("Erro ignorado:", e.message);
    }
}

/* ============================= */
/*  MOBILE MENU (CORRIGIDO)     */
/* ============================= */

safe(() => {
    const mobileBtn = document.querySelector('.mobile-menu');
    const nav = document.querySelector('header .nav');

    if (mobileBtn && nav) {
        mobileBtn.addEventListener('click', () => {
            nav.classList.toggle('active');
            document.body.classList.toggle('menu-open');
            mobileBtn.innerHTML = nav.classList.contains('active') ? '✕' : '☰';
        });
    }
});

/* ============================= */
/*  SCROLL TO SECTION           */
/* ============================= */

function scrollToSection(sectionId) {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

/* ============================= */
/*  PARTICLES (PROTEGIDO)       */
/* ============================= */

safe(() => {
    const canvas = document.getElementById("particles");
    const ctx = canvas ? canvas.getContext("2d") : null;

    if (!canvas || !ctx) return;

    const carouselSection = document.querySelector('.carousel');
    if (!carouselSection) return;

    let particles = [];

    function resize() {
        canvas.width = carouselSection.offsetWidth;
        canvas.height = carouselSection.offsetHeight;

        particles = [];
        for (let i = 0; i < 50; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                r: Math.random() * 2,
                dx: (Math.random() - 0.5),
                dy: (Math.random() - 0.5)
            });
        }
    }

    resize();
    window.addEventListener("resize", resize);

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255,255,255,0.5)";
            ctx.fill();

            p.x += p.dx;
            p.y += p.dy;

            if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        });

        requestAnimationFrame(animate);
    }

    animate();
});

/* ============================= */
/*  SLIDER SIMPLES              */
/* ============================= */

safe(() => {
    const box = document.querySelector('.slider');
    if (!box) return;

    const imgs = box.querySelectorAll('img');
    let i = 0;

    setInterval(() => {
        i = (i + 1) % imgs.length;
        box.style.transform = `translateX(${-i * 100}%)`;
    }, 4000);
});

/* ============================= */
/*  STATS COUNTER              */
/* ============================= */

safe(() => {
    const stats = document.querySelectorAll('.stat-number');

    function animate() {
        stats.forEach(el => {
            const target = +el.getAttribute("data-count");
            let count = 0;

            const interval = setInterval(() => {
                count += Math.ceil(target / 100);
                if (count >= target) {
                    el.textContent = target;
                    clearInterval(interval);
                } else {
                    el.textContent = count;
                }
            }, 20);
        });
    }

    const section = document.querySelector('.stats');
    if (!section) return;

    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) animate();
        });
    }, { threshold: 0.4 });

    obs.observe(section);
});

/* ============================= */
/*  HEADER SCROLL              */
/* ============================= */

safe(() => {
    const header = document.querySelector('header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
});

/* ============================= */
/*  CHAT IPPIK FUNCIONAL       */
/* ============================= */

safe(() => {
    const abrir = document.getElementById("abrir-chat");
    const fechar = document.getElementById("fechar-chat");
    const caixa = document.getElementById("caixa-chat");
    const input = document.getElementById("input-chat");
    const enviar = document.getElementById("enviar-chat");
    const mensagens = document.getElementById("mensagens-chat");

    if (!abrir || !caixa) return;

    abrir.addEventListener("click", () => {
        caixa.style.display = "flex";
    });

    if (fechar) {
        fechar.addEventListener("click", () => {
            caixa.style.display = "none";
        });
    }

    function send() {
        if (!input || !mensagens) return;

        const text = input.value.trim();
        if (!text) return;

        mensagens.innerHTML += `
            <div class="mensagem usuario">${text}</div>
        `;

        input.value = "";

        setTimeout(() => {
            mensagens.innerHTML += `
                <div class="mensagem bot">
                    Obrigado! Vamos responder em breve.
                </div>
            `;
            mensagens.scrollTop = mensagens.scrollHeight;
        }, 700);
    }

    if (enviar) enviar.addEventListener("click", send);

    if (input) {
        input.addEventListener("keypress", e => {
            if (e.key === "Enter") send();
        });
    }
}); 