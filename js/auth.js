// Gestion de l'authentification et de la session utilisateur
document.addEventListener('DOMContentLoaded', function() {
    // Vérifier si l'utilisateur est déjà connecté via l'API
    checkAuthStatus();

    // Hooking up Form Submissions dynamically
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }

    // Role tabs listener in login page
    const authTabs = document.querySelectorAll('.auth-tab');
    if (authTabs.length > 0) {
        authTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                authTabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                // Store active tab role in form dataset
                if (loginForm) {
                    loginForm.dataset.role = this.getAttribute('data-tab');
                }
            });
        });
    }

    // Password view togglers
    const toggleButtons = document.querySelectorAll('.toggle-password');
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const icon = this.querySelector('i');
            if (input && input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            } else if (input) {
                input.type = 'password';
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        });
    });
});

// Vérifier le statut d'authentification auprès du backend
function checkAuthStatus() {
    fetch('/api/auth/me')
        .then(response => response.json())
        .then(data => {
            const currentPage = window.location.pathname;

            if (data.user) {
                // Mettre à jour l'interface pour montrer qu'il est connecté
                localStorage.setItem('jobintech_user', JSON.stringify(data.user));
                updateUIForLoggedInUser(data.user);

                // Rediriger depuis les pages login/register si déjà connecté
                if (currentPage.includes('login.html') || currentPage.includes('inscription.html') || currentPage.includes('register.html')) {
                    setTimeout(() => {
                        window.location.href = 'cours.html';
                    }, 800);
                }
            } else {
                localStorage.removeItem('jobintech_user');
                // Si l'utilisateur n'est pas connecté et essaie d'accéder à une page protégée
                const protectedPages = ['cours.html', 'resume.html', 'profile.html', 'cours-editor.html'];
                const isProtectedPage = protectedPages.some(page => currentPage.includes(page));

                if (isProtectedPage) {
                    showProtectedNotification();
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1500);
                }
            }
        })
        .catch(err => {
            console.error("Auth status verification error:", err);
            // Fallback locale si le serveur est inaccessible temporairement
            const user = localStorage.getItem('jobintech_user');
            if (user) {
                updateUIForLoggedInUser(JSON.parse(user));
            }
        });
}

// Notification d'accès restreint stylisée
function showProtectedNotification() {
    const notification = document.createElement('div');
    notification.style.cssText = 'position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background-color: #e74c3c; color: white; padding: 15px 30px; border-radius: var(--border-radius, 8px); box-shadow: 0 4px 15px rgba(0,0,0,0.2); z-index: 10000; font-family: "Poppins", sans-serif; text-align: center;';
    notification.innerHTML = '<i class="fas fa-exclamation-triangle" style="margin-right: 10px;"></i> Accès restreint. Veuillez vous connecter pour accéder à cette page.';
    document.body.appendChild(notification);
}

// Mettre à jour l'interface pour un utilisateur connecté
function updateUIForLoggedInUser(user) {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        // Supprimer d'abord les boutons de connexion/inscription statiques pour les remplacer
        const connLink = Array.from(navMenu.querySelectorAll('a')).find(a => a.href.includes('login.html'));
        const inscLink = Array.from(navMenu.querySelectorAll('a')).find(a => a.href.includes('inscription.html') || a.href.includes('register.html'));
        
        if (connLink) connLink.parentElement.remove();
        if (inscLink) inscLink.parentElement.remove();

        // Vérifier si le menu utilisateur personnalisé existe déjà
        if (!document.getElementById('userNavMenu')) {
            const isTeacher = user.role === 'prof';

            // Menu Dashboard / Profile
            const profileItem = document.createElement('li');
            profileItem.innerHTML = `<a href="profile.html"><i class="fas fa-id-card"></i> Mon Profil</a>`;
            navMenu.appendChild(profileItem);

            // Menu Forum Communautaire
            const forumItem = document.createElement('li');
            forumItem.innerHTML = `<a href="forum.html"><i class="fas fa-comments"></i> Communauté</a>`;
            navMenu.appendChild(forumItem);

            // Si c'est un enseignant, donner accès à l'éditeur de cours
            if (isTeacher) {
                const editorItem = document.createElement('li');
                editorItem.innerHTML = `<a href="cours-editor.html" style="color: var(--primary-color);"><i class="fas fa-plus-circle"></i> Créer Cours</a>`;
                navMenu.appendChild(editorItem);
            }

            const userItem = document.createElement('li');
            userItem.id = 'userNavMenu';
            userItem.innerHTML = `<span style="color: var(--accent-color); font-weight: 500; padding: 0.5rem 1rem; border: 1px solid var(--accent-color); border-radius: 20px;"><i class="fas fa-user-circle"></i> ${user.prenom} (${user.role === 'prof' ? 'Prof' : 'Étudiant'})</span>`;
            navMenu.appendChild(userItem);

            const logoutItem = document.createElement('li');
            logoutItem.innerHTML = `<a href="#" id="logoutLink" style="color: #e74c3c;"><i class="fas fa-sign-out-alt"></i> Déconnexion</a>`;
            navMenu.appendChild(logoutItem);

            // Assigner l'événement de déconnexion
            document.getElementById('logoutLink').addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
    }

    // Affichage des messages de bienvenue sur les pages correspondantes
    const welcomeElement = document.getElementById('userWelcome');
    if (welcomeElement) {
        welcomeElement.textContent = `Bienvenue, ${user.prenom} ${user.nom}`;
    }
}

// Gérer la soumission du formulaire de connexion
function handleLoginSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role = e.target.dataset.role || 'prof'; // Par défaut professeur selon l'onglet actif

    if (!email || !password) {
        showFormAlert('Veuillez remplir tous les champs.', 'error');
        return;
    }

    // Show loading indicator
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connexion en cours...';
    submitBtn.disabled = true;

    fetch('/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password, role })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw new Error(err.error || "Identifiants invalides"); });
        }
        return response.json();
    })
    .then(data => {
        showFormAlert('Connexion réussie ! Redirection en cours...', 'success');
        localStorage.setItem('jobintech_user', JSON.stringify(data.user));
        
        setTimeout(() => {
            window.location.href = 'cours.html';
        }, 1000);
    })
    .catch(err => {
        showFormAlert(err.message, 'error');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

// Gérer la soumission du formulaire d'inscription
function handleRegisterSubmit(e) {
    e.preventDefault();
    
    // We can support both register.html (step-based) and inscription.html (simple)
    const isStepBased = document.getElementById('firstName') !== null;

    let nom, prenom, email, password, confirmPassword, role, specialization;

    if (isStepBased) {
        prenom = document.getElementById('firstName').value.trim();
        nom = document.getElementById('lastName').value.trim();
        email = document.getElementById('email').value.trim();
        password = document.getElementById('password').value;
        confirmPassword = document.getElementById('confirmPassword').value;
        role = document.getElementById('userRole').value || 'etudiant';
        specialization = document.getElementById('specialization') ? document.getElementById('specialization').value : '';
    } else {
        // Single-page fallback (inscription.html)
        prenom = document.getElementById('prenom').value.trim();
        nom = document.getElementById('nom').value.trim();
        email = document.getElementById('email').value.trim();
        password = document.getElementById('password').value;
        confirmPassword = document.getElementById('confirmPassword').value;
        role = 'etudiant'; // Par défaut étudiant pour inscription directe
        specialization = '';
    }

    if (!nom || !prenom || !email || !password || !confirmPassword) {
        showFormAlert('Veuillez remplir tous les champs obligatoires.', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showFormAlert('Les mots de passe ne correspondent pas.', 'error');
        return;
    }

    // Submit payload
    fetch('/api/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nom, prenom, email, password, role, specialization })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(err => { throw new Error(err.error || "Erreur d'inscription"); });
        }
        return response.json();
    })
    .then(data => {
        localStorage.setItem('jobintech_user', JSON.stringify(data.user));
        if (isStepBased) {
            // Etape 3 is already triggered by register.html steps script, let's just make sure
            const currentStep = document.querySelector('.form-step.active');
            if (currentStep) currentStep.classList.remove('active');
            
            const step3 = document.getElementById('step3');
            if (step3) step3.classList.add('active');

            const steps = document.querySelectorAll('.step');
            steps.forEach(step => step.classList.add('active'));
        } else {
            showFormAlert('Inscription réussie ! Redirection en cours...', 'success');
            setTimeout(() => {
                window.location.href = 'cours.html';
            }, 1200);
        }
    })
    .catch(err => {
        showFormAlert(err.message, 'error');
    });
}

// Fonction de déconnexion
function logout() {
    fetch('/api/auth/logout', { method: 'POST' })
        .then(() => {
            localStorage.removeItem('jobintech_user');
            
            // Custom redirect notification
            const notification = document.createElement('div');
            notification.style.cssText = 'position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background-color: var(--accent-color, #1abc9c); color: white; padding: 15px 30px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.2); z-index: 10000; font-family: "Poppins", sans-serif;';
            notification.innerHTML = '<i class="fas fa-check-circle" style="margin-right: 10px;"></i> Déconnexion réussie. À bientôt !';
            document.body.appendChild(notification);

            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        })
        .catch(err => {
            console.error("Logout error:", err);
            localStorage.removeItem('jobintech_user');
            window.location.href = 'index.html';
        });
}

// Helper to show styled form feedback
function showFormAlert(message, type) {
    let alertDiv = document.getElementById('authFormAlert');
    if (!alertDiv) {
        alertDiv = document.createElement('div');
        alertDiv.id = 'authFormAlert';
        const form = document.querySelector('.auth-form') || document.getElementById('registerForm');
        if (form) {
            form.insertBefore(alertDiv, form.firstChild);
        }
    }

    alertDiv.style.cssText = `padding: 12px 18px; margin-bottom: 20px; border-radius: 6px; font-weight: 500; font-size: 0.95rem; font-family: "Poppins", sans-serif; display: flex; align-items: center; gap: 10px; transition: all 0.3s ease;`;
    
    if (type === 'success') {
        alertDiv.style.backgroundColor = 'rgba(46, 204, 113, 0.15)';
        alertDiv.style.color = '#2ecc71';
        alertDiv.style.border = '1px solid #2ecc71';
        alertDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    } else {
        alertDiv.style.backgroundColor = 'rgba(231, 76, 60, 0.15)';
        alertDiv.style.color = '#e74c3c';
        alertDiv.style.border = '1px solid #e74c3c';
        alertDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    }
}