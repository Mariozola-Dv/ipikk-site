
            const track = document.getElementById('sliderTrack');
            const cards = document.querySelectorAll('.escola-card');
            
            let index = 0;
            let sliderInterval;
            
            function slide() {
                const card = document.querySelector('.escola-card');
                const cardWidth = card.offsetWidth + 30;
                index++;
            
                if (index > track.children.length - 3) {
                    index = 0;
                }
            
                track.style.transform = `translateX(-${index * cardWidth}px)`;
            }
            
            function startSlider() {
                sliderInterval = setInterval(slide, 4500);
            }
            
            function stopSlider() {
                clearInterval(sliderInterval);
            }
            
            /* pausa quando o mouse entra */
            cards.forEach(card => {
                card.addEventListener('mouseenter', stopSlider);
                card.addEventListener('mouseleave', startSlider);
            });
            
            /* inicia o slider */
            startSlider();