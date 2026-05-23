// =============================
// MOBILE MENU (CORRIGIDO)
// =============================

document.addEventListener("DOMContentLoaded", () => {

    const mobileBtn = document.querySelector('.mobile-menu');
    const nav = document.querySelector('header .nav');

    // proteção contra null
    if (!mobileBtn || !nav) {
        console.warn("Mobile menu: elementos não encontrados");
        return;
    }

    mobileBtn.addEventListener('click', () => {
        nav.classList.toggle('active');
        document.body.classList.toggle('menu-open');

        mobileBtn.textContent = nav.classList.contains('active')
            ? '✕'
            : '☰';
    });

    // =============================
    // TOGGLE SUBMENUS
    // =============================

    document.querySelectorAll('.dropdown > a, .dropdown-sub > a').forEach(link => {
        link.addEventListener('click', function (e) {

            if (window.innerWidth <= 1024) {
                const parent = this.parentElement;
                const submenu = parent.querySelector('.submenu, .submenu2');

                if (submenu) {
                    e.preventDefault();
                    parent.classList.toggle('open');

                    // fecha irmãos
                    parent.parentElement.querySelectorAll('.open').forEach(sibling => {
                        if (sibling !== parent) sibling.classList.remove('open');
                    });
                }

            } else {
                e.preventDefault();
                this.parentElement.classList.toggle('open');
            }
        });
    });

    // =============================
    // FECHAR MENU MOBILE AO CLICAR LINK
    // =============================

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

});