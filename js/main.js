// Navigation mobile
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Fermer le menu en cliquant sur un lien
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// Gestion des formulaires
document.addEventListener('DOMContentLoaded', function() {
    // Gestion du formulaire de connexion
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            // Validation basique
            if (!email || !password) {
                showAlert('Veuillez remplir tous les champs', 'error');
                return;
            }

            // Simulation de connexion
            showAlert('Connexion en cours...', 'success');

            // Redirection après délai
            setTimeout(() => {
                window.location.href = 'cours.html';
            }, 1500);
        });
    }

    // Gestion du formulaire d'inscription
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const nom = document.getElementById('nom').value;
            const prenom = document.getElementById('prenom').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            // Validation
            if (!nom || !prenom || !email || !password || !confirmPassword) {
                showAlert('Veuillez remplir tous les champs', 'error');
                return;
            }

            if (password !== confirmPassword) {
                showAlert('Les mots de passe ne correspondent pas', 'error');
                return;
            }

            if (password.length < 6) {
                showAlert('Le mot de passe doit contenir au moins 6 caractères', 'error');
                return;
            }

            // Simulation d'inscription
            showAlert('Inscription réussie ! Redirection vers la page de connexion...', 'success');

            // Redirection après délai
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        });
    }

    // Fonction pour afficher des alertes
    function showAlert(message, type) {
        // Créer l'élément d'alerte
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.textContent = message;

        // Styles de l'alerte
        alertDiv.style.position = 'fixed';
        alertDiv.style.top = '20px';
        alertDiv.style.right = '20px';
        alertDiv.style.padding = '1rem 1.5rem';
        alertDiv.style.borderRadius = 'var(--border-radius)';
        alertDiv.style.zIndex = '2000';
        alertDiv.style.fontWeight = '600';
        alertDiv.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';

        if (type === 'success') {
            alertDiv.style.backgroundColor = '#d4edda';
            alertDiv.style.color = '#155724';
            alertDiv.style.border = '1px solid #c3e6cb';
        } else {
            alertDiv.style.backgroundColor = '#f8d7da';
            alertDiv.style.color = '#721c24';
            alertDiv.style.border = '1px solid #f5c6cb';
        }

        // Ajouter au document
        document.body.appendChild(alertDiv);

        // Supprimer après 5 secondes
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }

    // Chargement dynamique des cours
    if (window.location.pathname.includes('cours.html')) {
        loadCours();
    }

    // Chargement dynamique des résumés
    if (window.location.pathname.includes('resume.html')) {
        loadResumes();
    }
});

// Fonction pour charger les cours (simulation)
function loadCours() {
    const coursList = document.querySelector('.cours-list');

    if (!coursList) return;

    // Simulation de données
    const coursData = [{
            id: 1,
            titre: "Module 1: Introduction aux modèles de communication",
            description: "Fondamentaux des modèles de communication",
            duree: "2h",
            niveau: "Débutant",
            date: "15/10/2025"
        },
        {
            id: 2,
            titre: "Module 2: Modèles linéaires et interactifs",
            description: "Shannon, Weaver, Jakobson et autres modèles",
            duree: "3h",
            niveau: "Intermédiaire",
            date: "22/10/2025"
        },
        {
            id: 3,
            titre: "Module 3: Communication numérique et pédagogie",
            description: "Application des modèles en contexte éducatif numérique",
            duree: "2h30",
            niveau: "Avancé",
            date: "29/10/2025"
        },
        {
            id: 4,
            titre: "Module 4: Communication non verbale et paraverbale",
            description: "Les dimensions non verbales de la communication",
            duree: "2h",
            niveau: "Intermédiaire",
            date: "05/11/2025"
        },
        {
            id: 5,
            titre: "Module 5: Communication en équipe pédagogique",
            description: "Collaboration et communication entre enseignants",
            duree: "3h",
            niveau: "Intermédiaire",
            date: "12/11/2025"
        },
        {
            id: 6,
            titre: "Module 6: Évaluation des compétences communicationnelles",
            description: "Méthodes et outils d'évaluation",
            duree: "2h30",
            niveau: "Avancé",
            date: "19/11/2025"
        }
    ];

    // Effacer le contenu existant
    coursList.innerHTML = '';

    // Ajouter chaque cours
    coursData.forEach(cours => {
        const coursItem = document.createElement('div');
        coursItem.className = 'cours-item';
        coursItem.innerHTML = `
            <div class="cours-info">
                <h3>${cours.titre}</h3>
                <p>${cours.description}</p>
                <div class="cours-meta">
                    <span><i class="far fa-clock"></i> ${cours.duree}</span>
                    <span><i class="fas fa-signal"></i> ${cours.niveau}</span>
                    <span><i class="far fa-calendar"></i> ${cours.date}</span>
                </div>
            </div>
            <div class="cours-actions">
                <a href="#" class="btn btn-primary" onclick="openCours(${cours.id})">Accéder</a>
            </div>
        `;

        coursList.appendChild(coursItem);
    });
}

// Fonction pour charger les résumés (simulation)
function loadResumes() {
    const resumeContainer = document.querySelector('.resume-container');

    if (!resumeContainer) return;

    // Simulation de données
    const resumeContent = `
        <div class="resume-header">
            <h1>Résumé des modèles de communication</h1>
            <p>Synthèse des modules de formation JobInTech</p>
        </div>
        
        <div class="resume-content">
            <h2>Introduction</h2>
            <p>Ce document présente une synthèse des principaux modèles de communication étudiés dans le cadre de la formation des enseignants de JobInTech.</p>
            
            <h3>1. Modèle de Shannon et Weaver (1948)</h3>
            <p>Modèle linéaire basé sur la théorie de l'information :</p>
            <ul>
                <li><strong>Émetteur</strong> : Source du message</li>
                <li><strong>Message</strong> : Information à transmettre</li>
                <li><strong>Canal</strong> : Support de transmission</li>
                <li><strong>Récepteur</strong> : Destinataire du message</li>
                <li><strong>Bruit</strong> : Perturbations possibles</li>
            </ul>
            
            <!-- PLACEHOLDER: Insérez votre schéma ici -->
            <div class="schema-placeholder">
                <p><strong>Schéma du modèle de Shannon et Weaver</strong></p>
                <div class="schema-img-placeholder">
                    <i class="fas fa-image"></i>
                    <p>Insérez le schéma du modèle ici</p>
                </div>
            </div>
            
            <h3>2. Modèle de Jakobson (1960)</h3>
            <p>Modèle qui introduit six fonctions de la communication :</p>
            <ol>
                <li>Fonction référentielle (contexte)</li>
                <li>Fonction émotive (émetteur)</li>
                <li>Fonction conative (récepteur)</li>
                <li>Fonction phatique (contact)</li>
                <li>Fonction métalinguistique (code)</li>
                <li>Fonction poétique (message)</li>
            </ol>
            
            <!-- PLACEHOLDER: Insérez votre schéma ici -->
            <div class="schema-placeholder">
                <p><strong>Schéma du modèle de Jakobson</strong></p>
                <div class="schema-img-placeholder">
                    <i class="fas fa-image"></i>
                    <p>Insérez le schéma du modèle ici</p>
                </div>
            </div>
            
            <h3>3. Modèle de la communication éducative</h3>
            <p>Adaptation des modèles au contexte pédagogique :</p>
            <ul>
                <li>Communication ascendante (élève → enseignant)</li>
                <li>Communication descendante (enseignant → élève)</li>
                <li>Communication horizontale (élève ↔ élève)</li>
                <li>Communication transversale (enseignant ↔ institution)</li>
            </ul>
            
            <h3>Conclusion</h3>
            <p>La maîtrise des modèles de communication permet aux enseignants d'optimiser leurs interactions pédagogiques et d'adapter leurs stratégies en fonction des contextes et des objectifs d'apprentissage.</p>
            
            <!-- PLACEHOLDER: Syntaxes/exemples de code -->
            <div class="syntax-placeholder">
                <h4>Exemples de schémas de communication en code</h4>
                <pre><code>// Modèle de communication simplifié en pseudo-code
class ModeleCommunication {
    constructor(emetteur, recepteur, message) {
        this.emetteur = emetteur;
        this.recepteur = recepteur;
        this.message = message;
        this.feedback = null;
    }
    
    transmettre() {
        // Encodage du message
        const messageEncode = this.encoder(this.message);
        
        // Transmission via un canal
        const messageRecu = this.canal.transmettre(messageEncode);
        
        // Décodage par le récepteur
        const messageDecode = this.recepteur.decoder(messageRecu);
        
        // Génération de feedback
        this.feedback = this.recepteur.repondre(messageDecode);
        
        return this.feedback;
    }
    
    encoder(message) {
        // Logique d'encodage
        return message;
    }
}</code></pre>
            </div>
        </div>
        
        <a href="#" class="btn btn-primary download-btn">
            <i class="fas fa-download"></i> Télécharger le résumé complet (PDF)
        </a>
    `;

    resumeContainer.innerHTML = resumeContent;
}

// Fonction pour ouvrir un cours (simulation)
function openCours(id) {
    // PLACEHOLDER: Implémentez la logique d'ouverture du cours
    alert(`Ouverture du cours ${id}. Cette fonctionnalité est à implémenter.`);
    return false;
}

// Initialisation quand la page est chargée
document.addEventListener('DOMContentLoaded', function() {
    console.log('Site JobInTech Éducation chargé');

    // Vérifier si l'utilisateur est connecté (simulation)
    const userLoggedIn = localStorage.getItem('jobintech_user_logged');

    if (userLoggedIn && document.querySelector('.nav-menu')) {
        // Ajouter un lien de déconnexion
        const navMenu = document.querySelector('.nav-menu');
        const logoutItem = document.createElement('li');
        logoutItem.innerHTML = `<a href="#" id="logoutLink"><i class="fas fa-sign-out-alt"></i> Déconnexion</a>`;
        navMenu.appendChild(logoutItem);

        // Gérer la déconnexion
        document.getElementById('logoutLink').addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('jobintech_user_logged');
            window.location.href = 'index.html';
        });
    }
});