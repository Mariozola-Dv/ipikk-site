document.addEventListener("DOMContentLoaded", () => {

    const mobileMenu = document.querySelector(".mobile-menu");
    const nav = document.querySelector(".nav");

    /* =========================
       MENU MOBILE
    ========================= */

    mobileMenu.addEventListener("click", () => {

        nav.classList.toggle("active");

        document.body.classList.toggle("menu-open");

        // TROCA ÍCONE
        if(nav.classList.contains("active")){
            mobileMenu.innerHTML = "✖";
        }else{
            mobileMenu.innerHTML = "☰";
        }

    });

    /* =========================
       DROPDOWNS MOBILE
    ========================= */

    const dropdowns = document.querySelectorAll(".dropdown");

    dropdowns.forEach(drop => {

        const link = drop.querySelector("a");

        link.addEventListener("click", (e) => {

            if(window.innerWidth <= 1024){

                e.preventDefault();

                drop.classList.toggle("open");

            }

        });

    });

    /* =========================
       SUBMENUS LEVEL 2
    ========================= */

    const dropdownSubs = document.querySelectorAll(".dropdown-sub");

    dropdownSubs.forEach(sub => {

        const link = sub.querySelector("a");

        link.addEventListener("click", (e) => {

            if(window.innerWidth <= 1024){

                e.preventDefault();

                sub.classList.toggle("open");

            }

        });

    });

    /* =========================
       FECHAR AO CLICAR FORA
    ========================= */

    document.addEventListener("click", (e) => {

        if(
            !nav.contains(e.target) &&
            !mobileMenu.contains(e.target)
        ){

            nav.classList.remove("active");

            document.body.classList.remove("menu-open");

            mobileMenu.innerHTML = "☰";

        }

    });

});