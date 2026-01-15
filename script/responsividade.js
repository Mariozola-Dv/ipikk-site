// MOBILE MENU
const mobileBtn = document.querySelector('.mobile-menu');
const nav = document.querySelector('header .nav');

mobileBtn.addEventListener('click', () => {
    nav.classList.toggle('active');
    document.body.classList.toggle('menu-open');
    mobileBtn.textContent = nav.classList.contains('active') ? '✕' : '☰';
});

// TOGGLE SUBMENUS (clicáveis)
document.querySelectorAll('.dropdown > a, .dropdown-sub > a').forEach(link => {
    link.addEventListener('click', function(e){
        if (window.innerWidth <= 1024) { // mobile
            const parent = this.parentElement;
            const submenu = parent.querySelector('.submenu, .submenu2');

            if (submenu) {
                e.preventDefault();
                parent.classList.toggle('open');

                // Fecha outros submenus do mesmo nível
                parent.parentElement.querySelectorAll('.open').forEach(sibling => {
                    if (sibling !== parent) sibling.classList.remove('open');
                });
            }
        } else { // desktop
            e.preventDefault(); // impede link padrão para submenu
            this.parentElement.classList.toggle('open');
        }
    });
});

// FECHAR SUBMENUS AO CLICAR EM LINKS SEM SUBMENU (mobile)
document.querySelectorAll('.nav-menu > li > a').forEach(link => {
    const parent = link.parentElement;
    if (!parent.classList.contains('dropdown')) {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 1024) {
                nav.classList.remove('active');
                document.body.classList.remove('menu-open');
                mobileBtn.textContent = '☰';
            }
        });
    }
});
