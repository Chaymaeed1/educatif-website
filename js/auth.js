// Gestion de l'authentification
document.addEventListener('DOMContentLoaded', function() {
    // Vérifier si l'utilisateur est déjà connecté
    checkAuthStatus();

    // Gestion de la déconnexion
    const logoutLink = document.getElementById('logoutLink');
    if (logoutLink) {
        logoutLink.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
});

// Vérifier le statut d'authentification
function checkAuthStatus() {
    const user = localStorage.getItem('jobintech_user');
    const currentPage = window.location.pathname;

    // Si l'utilisateur est connecté
    if (user) {
        // Mettre à jour l'interface pour montrer qu'il est connecté
        updateUIForLoggedInUser(JSON.parse(user));

        // Rediriger depuis les pages login/register si déjà connecté
        if (currentPage.includes('login.html') || currentPage.includes('inscription.html')) {
            setTimeout(() => {
                window.location.href = 'cours.html';
            }, 1000);
        }
    } else {
        // Si l'utilisateur n'est pas connecté et essaie d'accéder à une page protégée
        const protectedPages = ['cours.html', 'resume.html'];
        const isProtectedPage = protectedPages.some(page => currentPage.includes(page));

        if (isProtectedPage) {
            // Rediriger vers la page de connexion
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        }
    }
}

// Mettre à jour l'interface pour un utilisateur connecté
function updateUIForLoggedInUser(user) {
    // Mettre à jour le menu de navigation
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        // Vérifier si le lien de déconnexion existe déjà
        if (!document.getElementById('logoutLink')) {
            const userItem = document.createElement('li');
            userItem.innerHTML = `<span style="color: var(--primary-color);"><i class="fas fa-user"></i> ${user.prenom}</span>`;

            const logoutItem = document.createElement('li');
            logoutItem.innerHTML = `<a href="#" id="logoutLink"><i class="fas fa-sign-out-alt"></i> Déconnexion</a>`;

            // Ajouter à la fin du menu
            navMenu.appendChild(userItem);
            navMenu.appendChild(logoutItem);

            // Ajouter l'événement de déconnexion
            document.getElementById('logoutLink').addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
    }

    // Mettre à jour le contenu de la page d'accueil
    const welcomeElement = document.getElementById('userWelcome');
    if (welcomeElement) {
        welcomeElement.textContent = `Bienvenue, ${user.prenom} ${user.nom}`;
    }
}

// Fonction de connexion
function login(email, password) {
    // Simulation d'une requête d'authentification
    // Dans une application réelle, cela serait une requête AJAX vers un serveur

    // Vérification basique
    if (!email || !password) {
        return { success: false, message: 'Veuillez remplir tous les champs' };
    }

    // Simulation d'utilisateurs existants
    const users = JSON.parse(localStorage.getItem('jobintech_users')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        // Stocker les informations de l'utilisateur (sans le mot de passe)
        const userToStore = {
            id: user.id,
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            role: user.role || 'enseignant'
        };

        localStorage.setItem('jobintech_user', JSON.stringify(userToStore));

        return { success: true, message: 'Connexion réussie', user: userToStore };
    } else {
        return { success: false, message: 'Email ou mot de passe incorrect' };
    }
}

// Fonction d'inscription
function register(userData) {
    // Validation des données
    if (!userData.nom || !userData.prenom || !userData.email || !userData.password || !userData.confirmPassword) {
        return { success: false, message: 'Veuillez remplir tous les champs' };
    }

    if (userData.password !== userData.confirmPassword) {
        return { success: false, message: 'Les mots de passe ne correspondent pas' };
    }

    if (userData.password.length < 6) {
        return { success: false, message: 'Le mot de passe doit contenir au moins 6 caractères' };
    }

    // Vérifier si l'utilisateur existe déjà
    const users = JSON.parse(localStorage.getItem('jobintech_users')) || [];
    const userExists = users.some(u => u.email === userData.email);

    if (userExists) {
        return { success: false, message: 'Un compte avec cet email existe déjà' };
    }

    // Créer un nouvel utilisateur
    const newUser = {
        id: Date.now(), // ID simple basé sur le timestamp
        nom: userData.nom,
        prenom: userData.prenom,
        email: userData.email,
        password: userData.password, // Dans une app réelle, le mot de passe serait hashé
        role: 'enseignant',
        dateInscription: new Date().toISOString()
    };

    // Ajouter à la liste des utilisateurs
    users.push(newUser);
    localStorage.setItem('jobintech_users', JSON.stringify(users));

    // Stocker les informations de l'utilisateur (sans le mot de passe)
    const userToStore = {
        id: newUser.id,
        nom: newUser.nom,
        prenom: newUser.prenom,
        email: newUser.email,
        role: newUser.role
    };

    localStorage.setItem('jobintech_user', JSON.stringify(userToStore));

    return {
        success: true,
        message: 'Inscription réussie !',
        user: userToStore
    };
}

// Fonction de déconnexion
function logout() {
    localStorage.removeItem('jobintech_user');
    window.location.href = 'index.html';
}

// Exposer les fonctions au scope global
window.login = login;
window.register = register;
window.logout = logout;