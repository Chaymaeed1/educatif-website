// JavaScript pour la gestion des boutons de cours - VERSION CORRIGÉE
document.addEventListener('DOMContentLoaded', function() {
    // Navigation mobile
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // Fermer le menu mobile en cliquant sur un lien
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (hamburger) hamburger.classList.remove('active');
            if (navMenu) navMenu.classList.remove('active');
        });
    });

    // Gestion des boutons de cours - CORRECTION
    const coursButtons = document.querySelectorAll('.cours-btn');
    const coursContents = document.querySelectorAll('.cours-content');

    // Fonction pour afficher un contenu spécifique
    function showCoursContent(coursId) {
        console.log("Affichage du cours :", coursId); // Pour déboguer

        // Masquer tous les contenus
        coursContents.forEach(content => {
            content.style.display = 'none';
            content.classList.remove('active');
        });

        // Afficher le contenu correspondant
        const targetContent = document.getElementById(coursId);
        if (targetContent) {
            targetContent.style.display = 'block';
            targetContent.classList.add('active');

            // Ajouter une animation
            targetContent.style.animation = 'fadeIn 0.5s ease';
        } else {
            console.error("Contenu non trouvé pour l'ID :", coursId);
        }

        // Mettre à jour les boutons actifs
        coursButtons.forEach(button => {
            button.classList.remove('active');
            if (button.getAttribute('data-cours') === coursId) {
                button.classList.add('active');
            }
        });

        // Défiler vers le contenu (sur mobile)
        if (window.innerWidth < 992 && targetContent) {
            setTimeout(() => {
                targetContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }

    // Ajouter des écouteurs d'événements aux boutons
    coursButtons.forEach(button => {
        button.addEventListener('click', function() {
            const coursId = this.getAttribute('data-cours');
            showCoursContent(coursId);
        });
    });

    // Afficher le premier cours par défaut
    if (coursButtons.length > 0) {
        // Masquer tous les contenus sauf le premier
        coursContents.forEach((content, index) => {
            if (index === 0) {
                content.style.display = 'block';
                content.classList.add('active');
            } else {
                content.style.display = 'none';
                content.classList.remove('active');
            }
        });

        // Activer le premier bouton
        coursButtons[0].classList.add('active');
    }

    // Animation au défilement
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);

    // Observer les éléments pour animation
    document.querySelectorAll('.cours-btn, .cours-content, .concept-details').forEach(element => {
        observer.observe(element);
    });

    // Simulation de chargement des images (dans un cas réel, ce seraient de vraies images)
    const imagePlaceholders = document.querySelectorAll('.image-placeholder');

    // Ajouter un effet de survol sur les éléments visuels
    const visualElements = document.querySelectorAll('.model-element, .competence-item, .scale-point, .path-point, .qualite-item, .equipe-role, .ecoute-element, .presentation-element');

    visualElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05)';
            this.style.transition = 'transform 0.3s ease';
        });

        element.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });

    // Ajouter des raccourcis clavier pour naviguer entre les cours
    document.addEventListener('keydown', function(event) {
        if (event.altKey) {
            const activeButton = document.querySelector('.cours-btn.active');
            if (!activeButton) return;

            let activeIndex = Array.from(coursButtons).indexOf(activeButton);

            switch (event.key) {
                case 'ArrowRight':
                case 'd':
                    activeIndex = (activeIndex + 1) % coursButtons.length;
                    break;
                case 'ArrowLeft':
                case 'q':
                    activeIndex = (activeIndex - 1 + coursButtons.length) % coursButtons.length;
                    break;
                default:
                    return; // Sortir si ce n'est pas une touche de navigation
            }

            const coursId = coursButtons[activeIndex].getAttribute('data-cours');
            showCoursContent(coursId);
            event.preventDefault(); // Empêcher le défilement de la page
        }
    });

    // Ajouter un indicateur de navigation clavier
    const keyboardHint = document.createElement('div');
    keyboardHint.className = 'keyboard-hint';
    keyboardHint.innerHTML = '<small>Astuce : Utilisez Alt + Flèches pour naviguer entre les cours</small>';
    keyboardHint.style.cssText = 'text-align: center; margin-top: 1rem; color: var(--gray-color); font-size: 0.9rem;';

    const buttonsSection = document.querySelector('.cours-buttons-section .container');
    if (buttonsSection) {
        buttonsSection.appendChild(keyboardHint);
    }
}); // Code de débogage
console.log("Nombre de boutons :", document.querySelectorAll('.cours-btn').length);
console.log("Nombre de contenus :", document.querySelectorAll('.cours-content').length);

// Vérifiez les correspondances
document.querySelectorAll('.cours-btn').forEach(btn => {
    const courseId = btn.getAttribute('data-cours');
    const content = document.getElementById(courseId);
    console.log(`Bouton ${courseId} -> Contenu trouvé :`, content ? "OUI" : "NON");
});