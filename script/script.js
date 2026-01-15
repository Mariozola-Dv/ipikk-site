// Canvas Particles CORRIGIDO
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

let particles = [];
let mouse = { x: null, y: null, radius: 120 };
let animationId;

function initParticles() {
    const carouselSection = document.querySelector('.carousel');
    if (!carouselSection || !canvas) return;

    function setCanvasSize() {
        canvas.width = carouselSection.offsetWidth;
        canvas.height = carouselSection.offsetHeight;
        
        // Reset particles quando o tamanho muda
        particles = [];
        for (let i = 0; i < 80; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 2 + 1,
                dx: (Math.random() - 0.5) * 1.5,
                dy: (Math.random() - 0.5) * 1.5,
                color: "rgba(255, 255, 255, 0.81)"
            });
        }
    }

    setCanvasSize();

    carouselSection.addEventListener("mousemove", e => {
        const rect = carouselSection.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    carouselSection.addEventListener("mouseleave", () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener("resize", setCanvasSize);

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();

            p.x += p.dx;
            p.y += p.dy;

            if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

            if (mouse.x && mouse.y) {
                let dx = mouse.x - p.x;
                let dy = mouse.y - p.y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < mouse.radius) {
                    p.x -= dx / 15;
                    p.y -= dy / 15;
                }
            }
        });

        for (let a = 0; a < particles.length; a++) {
            for (let b = a + 1; b < particles.length; b++) {
                let dx = particles[a].x - particles[b].x;
                let dy = particles[a].y - particles[b].y;
                let dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 80) {
                    ctx.beginPath();
                    ctx.strokeStyle = "rgba(255,255,255,0.1)";
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }

        animationId = requestAnimationFrame(animateParticles);
    }

    // Cancelar animação anterior se existir
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    animateParticles();
}

// ANIMAÇÃO DE DIGITAÇÃO
let typingTimeouts = [];
let restartTimeout;
let isTyping = false;
let currentAnimationId = 0;

const escrever = (elemento, textoCompleto, callback) => {
    currentAnimationId++;
    const thisAnimationId = currentAnimationId;
    
    typingTimeouts.forEach(timeout => clearTimeout(timeout));
    typingTimeouts = [];
    clearTimeout(restartTimeout);
    
    isTyping = true;
    elemento.innerHTML = '';
    
    elemento.setAttribute('data-original-text', textoCompleto);
    
    textoCompleto.split("").forEach((letra, index) => {
        const timeoutId = setTimeout(() => {
            if (thisAnimationId !== currentAnimationId) return;
            
            elemento.innerHTML += letra;
            
            if (index === textoCompleto.length - 1 && callback) {
                isTyping = false;
                setTimeout(() => {
                    if (thisAnimationId === currentAnimationId) {
                        callback();
                    }
                }, 500);
                
                restartTimeout = setTimeout(() => {
                    if (thisAnimationId === currentAnimationId) {
                        reiniciarAnimacao();
                    }
                }, 15000);
            }
        }, 100 * index);
        
        typingTimeouts.push(timeoutId);
    });
}

const adicionarCursor = (elemento) => {
    elemento.classList.add('typing-cursor');
}

const removerCursor = (elemento) => {
    elemento.classList.remove('typing-cursor');
}

function reiniciarAnimacao() {
    const titulo = document.querySelector('.carousel-caption h2');
    const paragrafo = document.querySelector('.carousel-caption p');
    const botao = document.querySelector('.btn-accent');
    
    if (titulo) {
        removerCursor(titulo);
        
        if (paragrafo) {
            paragrafo.style.animation = 'none';
            void paragrafo.offsetWidth;
            paragrafo.style.opacity = '0';
            paragrafo.style.transform = 'translateY(30px)';
        }
        
        if (botao) {
            botao.style.animation = 'none';
            void botao.offsetWidth;
            botao.style.opacity = '0';
            botao.style.transform = 'translateY(30px)';
        }
        
        setTimeout(() => {
            const textoOriginal = titulo.getAttribute('data-original-text') || titulo.textContent || titulo.innerText;
            
            if (paragrafo) {
                paragrafo.style.animation = 'fadeInUp 1s ease 0.5s forwards';
            }
            
            if (botao) {
                botao.style.animation = 'fadeInUp 1s ease 0.8s forwards';
            }
            
            escrever(titulo, textoOriginal, () => {
                adicionarCursor(titulo);
            });
        }, 500);
    }
}

// COMPORTAMENTO DO HEADER CORRIGIDO
function initHeaderBehavior() {
    const header = document.querySelector('header');
    const carouselSection = document.querySelector('.carousel');
    const cursosSection = document.querySelector('.cursos-tecnicos');
    
    if (!header) return;
    
    function handleHeaderScroll() {
        const currentScrollY = window.scrollY;
        const carouselHeight = carouselSection ? carouselSection.offsetHeight : 0;
        
        // Comportamento do scroll - mudar estilo quando passar do carousel
        if (currentScrollY > carouselHeight * 0.8) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Novo comportamento - esconder nos cursos técnicos
        if (cursosSection) {
            const cursosRect = cursosSection.getBoundingClientRect();
            const isInCursosSection = cursosRect.top <= 100 && cursosRect.bottom >= 100;
            
            if (isInCursosSection) {
                // Esconder header quando estiver na seção de cursos
                header.classList.add('header-hidden');
            } else {
                // Mostrar header em outras seções
                header.classList.remove('header-hidden');
            }
        }
    }
    
    // Scroll otimizado
    let ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            window.requestAnimationFrame(function() {
                handleHeaderScroll();
                ticking = false;
            });
            ticking = true;
        }
    });
    
    // Inicializar
    handleHeaderScroll();
}

// ANIMAÇÃO DE STATS
let statAnimations = [];

function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statAnimations.forEach(animation => clearInterval(animation));
    statAnimations = [];
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-count'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        stat.textContent = '0';
        
        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                current = target;
                clearInterval(timer);
                stat.textContent = target;
            } else {
                stat.textContent = Math.floor(current);
            }
        }, 16);
        
        statAnimations.push(timer);
    });
}

function initStatsObserver() {
    const statsSection = document.querySelector('.stats');
    
    if (!statsSection) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    animateStats();
                }, 300);
            }
        });
    }, { 
        threshold: 0.4
    });

    observer.observe(statsSection);
}

// SLIDER DA SECTION2
function initSection2Slider() {
    const box = document.querySelector('.slider');
    const imagens = box ? box.querySelectorAll('.slider img') : [];
    
    if (!box || imagens.length === 0) return;
    
    let contador = 0;

    function mostrarImagem() {
        contador++;
        if (contador >= imagens.length) {
            contador = 0;
        }
        box.style.transform = `translateX(${-contador * 100}%)`;
    }

    // Iniciar slider
    setInterval(mostrarImagem, 4000);
}




// INICIALIZAÇÃO GERAL
document.addEventListener('DOMContentLoaded', () => {
    // Animação do texto
    const titulo = document.querySelector('.carousel-caption h2');
    if (titulo) {
        const textoOriginal = titulo.textContent || titulo.innerText;
        titulo.setAttribute('data-original-text', textoOriginal);
        escrever(titulo, textoOriginal, () => {
            adicionarCursor(titulo);
        });
    }
    
    // Inicializar todos os componentes
    initParticles();
    initHeaderBehavior();
    initStatsObserver();
    initSection2Slider();
    initCursosCarousel();
});

// Event listeners globais
window.addEventListener('focus', () => {
    const titulo = document.querySelector('.carousel-caption h2');
    if (titulo && !isTyping) {
        reiniciarAnimacao();
    }
});

window.addEventListener('blur', () => {
    typingTimeouts.forEach(timeout => clearTimeout(timeout));
    typingTimeouts = [];
    clearTimeout(restartTimeout);
    
    const titulo = document.querySelector('.carousel-caption h2');
    if (titulo && isTyping) {
        const textoOriginal = titulo.getAttribute('data-original-text') || titulo.textContent || titulo.innerText;
        titulo.innerHTML = textoOriginal;
        removerCursor(titulo);
        isTyping = false;
    }
});

// Prevenir comportamento padrão em links
document.addEventListener('click', (e) => {
    if (e.target.matches('a[href="#"]')) {
        e.preventDefault();
    }
});
        // Utilitarios

        function scrollToSection(sectionId) {
            document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
        }




const mobileBtn = document.querySelector('.mobile-menu');
const nav = document.querySelector('header .nav');

mobileBtn.addEventListener('click', () => {
    nav.classList.toggle('active');
    document.body.classList.toggle('menu-open');
    mobileBtn.innerHTML = nav.classList.contains('active') ? '✕' : '☰';
});

/* ============================= */
/* DROPDOWNS (APENAS CLIQUE) */
/* ============================= */

/* NÍVEL 1 – Oferta Formativa / Sobre */
document.querySelectorAll('.dropdown > a').forEach(link => {
    link.addEventListener('click', function (e) {
        if (window.innerWidth <= 1024) {
            const parent = this.parentElement;
            const submenu = parent.querySelector('.submenu');

            if (submenu) {
                e.preventDefault(); // não navega
                e.stopPropagation();

                parent.classList.toggle('open');

                // Fecha SOMENTE outros dropdowns do mesmo nível
                document.querySelectorAll('.dropdown').forEach(item => {
                    if (item !== parent) item.classList.remove('open');
                });
            }
        }
    });
});

/* NÍVEL 2 – Submenus internos */
document.querySelectorAll('.dropdown-sub > a').forEach(link => {
    link.addEventListener('click', function (e) {
        if (window.innerWidth <= 1024) {
            const parent = this.parentElement;
            const submenu = parent.querySelector('.submenu2');

            if (submenu) {
                e.preventDefault(); // não navega
                e.stopPropagation();

                parent.classList.toggle('open');

                // Fecha apenas irmãos do mesmo nível
                parent.parentElement.querySelectorAll('.dropdown-sub').forEach(item => {
                    if (item !== parent) item.classList.remove('open');
                });
            }
        }
    });
});
