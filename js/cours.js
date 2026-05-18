// JavaScript pour la gestion des cours dynamiques, du système d'évaluation interactif et des commentaires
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

    // Fermer le menu mobile
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (hamburger) hamburger.classList.remove('active');
            if (navMenu) navMenu.classList.remove('active');
        });
    });

    let allCourses = [];
    let currentUser = null;

    // Éléments du DOM
    const buttonsContainer = document.getElementById('dynamic-buttons-container');
    const coursesContainer = document.getElementById('dynamic-courses-container');
    const anonymousCta = document.getElementById('anonymous-cta');

    // Récupérer l'utilisateur connecté
    fetch('/api/auth/me')
        .then(res => res.json())
        .then(data => {
            currentUser = data.user;
            if (currentUser) {
                if (anonymousCta) anonymousCta.style.display = 'none';
                
                // Mettre à jour les liens de navigation si connectés
                const loginLink = document.getElementById('nav-login-link');
                const registerLink = document.getElementById('nav-register-link');
                if (loginLink) {
                    loginLink.innerHTML = `<i class="fas fa-user-circle"></i> ${currentUser.prenom}`;
                    loginLink.href = 'profile.html';
                }
                if (registerLink) {
                    registerLink.innerHTML = `<i class="fas fa-sign-out-alt"></i> Déconnexion`;
                    registerLink.href = '#';
                    registerLink.addEventListener('click', function(e) {
                        e.preventDefault();
                        fetch('/api/auth/logout', { method: 'POST' })
                            .then(() => window.location.reload());
                    });
                }
            }
            loadCoursesFromServer();
        })
        .catch(err => {
            console.warn("Offline or unauthenticated:", err);
            loadCoursesFromServer();
        });

    // Charger les cours depuis le serveur
    function loadCoursesFromServer() {
        fetch('/api/courses')
            .then(res => res.json())
            .then(courses => {
                allCourses = courses;
                
                // Mettre à jour le compteur global
                const countStat = document.getElementById('stat-courses-count');
                if (countStat) {
                    countStat.textContent = `${courses.length} Cours Disponibles`;
                }

                renderCoursesUI();
            })
            .catch(err => {
                console.error("Error loading courses from server:", err);
                if (coursesContainer) {
                    coursesContainer.innerHTML = `
                        <div style="text-align: center; color: #e74c3c; padding: 3rem;">
                            <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                            <p>Impossible de charger la liste des cours. Veuillez actualiser la page.</p>
                        </div>
                    `;
                }
            });
    }

    // Générer les boutons de sélection et le squelette HTML des cours
    function renderCoursesUI() {
        if (allCourses.length === 0) return;

        // 1. Rendre les boutons
        buttonsContainer.innerHTML = allCourses.map((course, idx) => `
            <button class="cours-btn ${idx === 0 ? 'active' : ''}" data-cours="${course.id}" style="display: flex; align-items: center; justify-content: center; gap: 10px; padding: 12px 18px; border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; background: #161622; color: #94a3b8; font-weight: 500; cursor: pointer; transition: all 0.25s ease;">
                <i class="fas ${course.icon || 'fa-book-open'}" style="color: var(--accent-color, #1abc9c);"></i>
                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${course.title}</span>
            </button>
        `).join('');

        // 2. Rendre le squelette des cours
        coursesContainer.innerHTML = allCourses.map(course => {
            const isEnrolled = currentUser && currentUser.enrolledCourses.includes(course.id);
            const progress = currentUser && currentUser.progress[course.id] !== undefined ? currentUser.progress[course.id] : 0;
            
            return `
                <div id="${course.id}" class="cours-content" style="display: none;">
                    <div class="content-header" style="margin-bottom: 2rem; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 1.5rem;">
                        <span style="color: var(--accent-color, #1abc9c); font-size: 0.85rem; text-transform: uppercase; font-weight: bold; letter-spacing: 1px;">${course.category || 'Soft Skills'}</span>
                        <h2 style="font-size: 2rem; font-weight: 700; color: white; margin: 5px 0 10px 0; display: flex; align-items: center; gap: 12px;">
                            <i class="fas ${course.icon}" style="color: var(--accent-color, #1abc9c);"></i> ${course.title}
                        </h2>
                        <p class="cours-description" style="color: #94a3b8; font-size: 1.05rem; line-height: 1.5; margin-bottom: 15px;">${course.description}</p>
                        
                        <div class="enrollment-status-area" id="enroll-area-${course.id}">
                            ${isEnrolled ? `
                                <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 12px 18px; margin-top: 15px;">
                                    <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: #a4b0be; margin-bottom: 8px;">
                                        <span><i class="fas fa-play-circle" style="color: var(--accent-color);"></i> Progression du cours</span>
                                        <strong>${progress}%</strong>
                                    </div>
                                    <div style="background: rgba(255,255,255,0.1); border-radius: 10px; height: 8px; overflow: hidden;">
                                        <div style="background: var(--accent-color, #1abc9c); width: ${progress}%; height: 100%; transition: width 0.4s ease; border-radius: 10px;"></div>
                                    </div>
                                </div>
                            ` : `
                                <button class="btn btn-primary btn-enroll" data-course="${course.id}" style="padding: 10px 20px; font-size: 0.9rem; font-weight: bold; border-radius: 6px; margin-top: 10px;">
                                    <i class="fas fa-plus-circle"></i> Commencer le module et s'inscrire
                                </button>
                            `}
                        </div>
                    </div>

                    <div class="content-body" style="display: flex; flex-direction: column; gap: 2rem;">
                        <!-- Banner Unsplash Image -->
                        <div class="cours-image" style="background-image: linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(7,7,13,0.9) 100%), url('${course.imageUrl}'); background-size: cover; background-position: center; border-radius: 12px; height: 320px; filter: drop-shadow(0 15px 30px rgba(0,0,0,0.45)); border: 1px solid rgba(255,255,255,0.05);">
                        </div>

                        <div class="cours-text" style="background: #11111a; padding: 2rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.02);">
                            <h3 style="color: white; font-size: 1.35rem; margin-bottom: 1rem; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 8px;">
                                <i class="fas fa-lightbulb" style="color: #f1c40f;"></i> Concept Fondamental
                            </h3>
                            <p style="color: #cbd5e1; line-height: 1.6; font-size: 1rem; margin-bottom: 2rem;">${course.concept}</p>

                            <div class="concept-details" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; margin-bottom: 2rem;">
                                <div class="detail-column" style="background: #161622; padding: 1.5rem; border-radius: 8px; border-left: 4px solid var(--accent-color, #1abc9c);">
                                    <h4 style="color: white; font-size: 1.05rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 8px;">
                                        <i class="fas fa-star" style="color: var(--accent-color, #1abc9c);"></i> ${course.points.title1 || "Points Fondamentaux"}
                                    </h4>
                                    <ul style="color: #94a3b8; display: flex; flex-direction: column; gap: 10px; padding-left: 1rem;">
                                        ${(course.points.items1 || []).map(item => `<li style="line-height: 1.4;">${item}</li>`).join('')}
                                    </ul>
                                </div>

                                <div class="detail-column" style="background: #161622; padding: 1.5rem; border-radius: 8px; border-left: 4px solid #f1c40f;">
                                    <h4 style="color: white; font-size: 1.05rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 8px;">
                                        <i class="fas fa-check-circle" style="color: #f1c40f;"></i> ${course.points.title2 || "Pratiques et Actions"}
                                    </h4>
                                    <ul style="color: #94a3b8; display: flex; flex-direction: column; gap: 10px; padding-left: 1rem;">
                                        ${(course.points.items2 || []).map(item => `<li style="line-height: 1.4;">${item}</li>`).join('')}
                                    </ul>
                                </div>
                            </div>

                            <div class="cours-conclusion" style="background: rgba(26,188,156,0.05); padding: 1.5rem; border-radius: 8px; border: 1px solid rgba(26,188,156,0.1);">
                                <h4 style="color: var(--accent-color); font-size: 1.1rem; margin-bottom: 8px;"><i class="fas fa-flag-checkered"></i> Synthèse Académique</h4>
                                <p style="color: #cbd5e1; line-height: 1.5; font-size: 0.95rem; margin: 0;">${course.conclusion}</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Quiz Container Target -->
                    <div class="quiz-target-container" id="quiz-container-${course.id}"></div>
                    
                    <!-- Premium Comments / Feedback Section -->
                    <div class="feedback-section" style="margin-top: 3rem; padding: 2rem; border-radius: 12px; background: #11111a; border: 1px solid rgba(255,255,255,0.02);">
                        <h3 style="color: white; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between;">
                            <span style="display: flex; align-items: center; gap: 10px;">
                                <i class="fas fa-comments" style="color: var(--accent-color);"></i> Retours d'expérience et discussions
                            </span>
                            <span style="font-size: 0.8rem; color: #57606f; font-weight: normal;">${course.title}</span>
                        </h3>
                        
                        <div class="comments-list" id="comments-list-${course.id}" style="display: flex; flex-direction: column; gap: 15px; margin-bottom: 2rem;">
                            <!-- Populated dynamically via loadComments() -->
                        </div>
                        
                        ${currentUser ? `
                            <form class="comment-form" id="comment-form-${course.id}" style="display: flex; flex-direction: column; gap: 12px;">
                                <div style="display: flex; gap: 10px; align-items: flex-start;">
                                    <img src="${currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80'}" alt="Avatar" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                                    <div style="flex: 1;">
                                        <textarea class="comment-textarea" placeholder="Rédigez votre avis constructif..." required style="width: 100%; background: #161622; border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; color: white; padding: 12px; font-family: inherit; font-size: 0.95rem; resize: vertical; min-height: 80px; transition: border 0.3s;" onfocus="this.style.borderColor='var(--accent-color)'" onblur="this.style.borderColor='rgba(255,255,255,0.05)'"></textarea>
                                    </div>
                                </div>
                                <button type="submit" class="btn btn-primary" style="align-self: flex-end; padding: 8px 20px; font-size: 0.9rem; font-weight: 600;">
                                    <i class="fas fa-paper-plane"></i> Publier mon avis
                                </button>
                            </form>
                        ` : `
                            <div style="background: rgba(255,255,255,0.01); border: 1px dashed rgba(255,255,255,0.08); border-radius: 8px; padding: 18px; text-align: center; color: #8e9bb0; font-size: 0.9rem;">
                                <i class="fas fa-lock" style="margin-right: 8px; color: #e74c3c;"></i> 
                                Veuillez vous <a href="login.html" style="color: var(--accent-color); font-weight: 600; text-decoration: underline;">connecter</a> pour participer aux discussions et partager votre témoignage.
                            </div>
                        `}
                    </div>
                </div>
            `;
        }).join('');

        initializeLearningEngine();
    }

    // Moteur d'apprentissage interactif
    function initializeLearningEngine() {
        const coursButtons = document.querySelectorAll('.cours-btn');
        const coursContents = document.querySelectorAll('.cours-content');

        function showCoursContent(coursId) {
            // Masquer tous les cours
            coursContents.forEach(content => {
                content.style.display = 'none';
                content.classList.remove('active');
            });

            // Afficher le cours actif
            const targetContent = document.getElementById(coursId);
            if (targetContent) {
                targetContent.style.display = 'block';
                targetContent.classList.add('active');
                targetContent.style.animation = 'fadeIn 0.4s ease-out';

                // Injecter le quiz
                injectQuiz(coursId, targetContent.querySelector('.quiz-target-container'));
                
                // Charger les commentaires
                loadComments(coursId);
            }

            // Mettre à jour le bouton actif
            coursButtons.forEach(button => {
                button.classList.remove('active');
                button.style.background = '#161622';
                button.style.color = '#94a3b8';
                button.style.borderColor = 'rgba(255,255,255,0.05)';
                if (button.getAttribute('data-cours') === coursId) {
                    button.classList.add('active');
                    button.style.background = 'rgba(26,188,156,0.1)';
                    button.style.color = 'white';
                    button.style.borderColor = 'var(--accent-color, #1abc9c)';
                }
            });

            // Gérer les soumissions de commentaires
            const commentForm = document.getElementById(`comment-form-${coursId}`);
            if (commentForm) {
                commentForm.addEventListener('submit', function(e) {
                    handleCommentSubmit(e, coursId);
                });
            }
        }

        // Click sur les boutons
        coursButtons.forEach(button => {
            button.addEventListener('click', function() {
                const coursId = this.getAttribute('data-cours');
                showCoursContent(coursId);
            });
        });

        // Click sur s'inscrire
        document.addEventListener('click', function(e) {
            if (e.target && (e.target.classList.contains('btn-enroll') || e.target.closest('.btn-enroll'))) {
                const btn = e.target.classList.contains('btn-enroll') ? e.target : e.target.closest('.btn-enroll');
                const courseId = btn.getAttribute('data-course');
                enrollInCourse(courseId, btn);
            }
        });

        // Afficher le premier cours par défaut
        if (coursButtons.length > 0) {
            const defaultCoursId = coursButtons[0].getAttribute('data-cours');
            showCoursContent(defaultCoursId);
        }
    }

    // Gestion de l'inscription à un cours
    function enrollInCourse(courseId, buttonElement) {
        if (!currentUser) {
            window.location.href = 'login.html?redirect=cours.html';
            return;
        }

        buttonElement.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Inscription...';
        buttonElement.disabled = true;

        fetch(`/api/courses/${courseId}/enroll`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        })
        .then(res => {
            if (res.status === 401) {
                window.location.href = 'login.html?redirect=cours.html';
                return;
            }
            return res.json();
        })
        .then(data => {
            if (data && data.user) {
                currentUser = data.user;
                
                // Mettre à jour l'affichage de l'en-tête (progress bar)
                const enrollArea = document.getElementById(`enroll-area-${courseId}`);
                if (enrollArea) {
                    enrollArea.innerHTML = `
                        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 12px 18px; margin-top: 15px; animation: slideDown 0.3s ease;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: #a4b0be; margin-bottom: 8px;">
                                <span><i class="fas fa-play-circle" style="color: var(--accent-color);"></i> Progression du cours</span>
                                <strong>0%</strong>
                            </div>
                            <div style="background: rgba(255,255,255,0.1); border-radius: 10px; height: 8px; overflow: hidden;">
                                <div style="background: var(--accent-color, #1abc9c); width: 0%; height: 100%; transition: width 0.4s ease; border-radius: 10px;"></div>
                            </div>
                        </div>
                    `;
                }

                // Ré-injecter le quiz interactif (active le bouton soumettre si inscrit)
                const quizTarget = document.getElementById(`quiz-container-${courseId}`);
                if (quizTarget) {
                    quizTarget.innerHTML = '';
                    injectQuiz(courseId, quizTarget);
                }
            }
        })
        .catch(err => {
            console.error("Enrollment error:", err);
            buttonElement.innerHTML = '<i class="fas fa-plus-circle"></i> Commencer le module et s\'inscrire';
            buttonElement.disabled = false;
        });
    }

    // Charger les commentaires dynamiquement
    function loadComments(courseId) {
        const listContainer = document.getElementById(`comments-list-${courseId}`);
        if (!listContainer) return;
        
        listContainer.innerHTML = '<div style="color: #94a3b8; font-size: 0.95rem; text-align: center; padding: 1rem;"><i class="fas fa-spinner fa-spin" style="color: var(--accent-color);"></i> Chargement des avis...</div>';
        
        fetch(`/api/courses/${courseId}/feedback`)
            .then(res => res.json())
            .then(feedbacks => {
                if (feedbacks.length === 0) {
                    listContainer.innerHTML = '<div style="color: #64748b; font-size: 0.95rem; font-style: italic; text-align: center; padding: 1.5rem; border: 1px dashed rgba(255,255,255,0.03); border-radius: 8px;"><i class="fas fa-comment-slash"></i> Aucun commentaire pour le moment. Soyez le premier à donner votre avis !</div>';
                    return;
                }
                
                listContainer.innerHTML = feedbacks.map(f => {
                    const formattedDate = new Date(f.date).toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    });
                    
                    const roleBadge = f.authorRole === 'prof' 
                        ? `<span style="background: rgba(46, 204, 113, 0.15); color: #2ecc71; border: 1px solid rgba(46, 204, 113, 0.3); padding: 2px 8px; border-radius: 20px; font-size: 0.75rem; font-weight: bold;"><i class="fas fa-chalkboard-teacher"></i> Enseignant</span>`
                        : `<span style="background: rgba(52, 152, 219, 0.15); color: #3498db; border: 1px solid rgba(52, 152, 219, 0.3); padding: 2px 8px; border-radius: 20px; font-size: 0.75rem; font-weight: bold;"><i class="fas fa-user-graduate"></i> Étudiant</span>`;
                    
                    return `
                        <div style="background: #161622; border-radius: 10px; padding: 15px; border: 1px solid rgba(255,255,255,0.03); display: flex; gap: 15px; animation: fadeIn 0.3s ease-out;">
                            <img src="${f.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80'}" alt="${f.authorName}" style="width: 45px; height: 45px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(26,188,156,0.2);">
                            <div style="flex: 1;">
                                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 8px;">
                                    <div style="display: flex; align-items: center; gap: 10px;">
                                        <strong style="color: white; font-size: 0.95rem;">${f.authorName}</strong>
                                        ${roleBadge}
                                    </div>
                                    <span style="color: #64748b; font-size: 0.8rem;">${formattedDate}</span>
                                </div>
                                <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.5; margin: 0; white-space: pre-line;">${f.comment}</p>
                            </div>
                        </div>
                    `;
                }).join('');
            })
            .catch(err => {
                console.error("Error loading comments:", err);
                listContainer.innerHTML = '<div style="color: #ef4444; font-size: 0.95rem; text-align: center; padding: 1rem;"><i class="fas fa-exclamation-triangle"></i> Erreur de chargement des commentaires.</div>';
            });
    }

    // Publier un nouveau commentaire
    function handleCommentSubmit(e, courseId) {
        e.preventDefault();
        const textarea = e.target.querySelector('textarea');
        const comment = textarea.value.trim();
        if (!comment) return;
        
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const origHTML = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publication...';
        submitBtn.disabled = true;
        
        fetch(`/api/courses/${courseId}/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ comment })
        })
        .then(res => {
            if (!res.ok) throw new Error("Post feedback failed");
            return res.json();
        })
        .then(() => {
            textarea.value = '';
            loadComments(courseId);
        })
        .catch(err => {
            console.error(err);
            alert("Erreur lors de la publication du commentaire. Veuillez réessayer.");
        })
        .finally(() => {
            submitBtn.innerHTML = origHTML;
            submitBtn.disabled = false;
        });
    }

    // Système d'injection du Quiz Interactif
    function injectQuiz(coursId, container) {
        if (!container) return;

        const courseData = allCourses.find(c => c.id === coursId);
        if (!courseData || !courseData.quiz || courseData.quiz.length === 0) return;

        const isEnrolled = currentUser && currentUser.enrolledCourses.includes(coursId);

        // Créer l'élément conteneur du quiz
        const quizWrapper = document.createElement('div');
        quizWrapper.className = 'quiz-wrapper';
        quizWrapper.style.cssText = 'margin-top: 2.5rem; padding: 2rem; border-radius: 12px; background-color: #11111a; border: 1px solid rgba(26, 188, 156, 0.15); box-shadow: 0 10px 30px rgba(0,0,0,0.15);';

        // En-tête du quiz
        let htmlContent = `
            <div class="quiz-header" style="margin-bottom: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 1rem;">
                <h3 style="color: var(--accent-color, #1abc9c); display: flex; align-items: center; gap: 10px; font-size: 1.35rem; margin-bottom: 5px;">
                    <i class="fas fa-edit"></i> Évaluation Interactive : Soft Skills Test
                </h3>
                <p style="color: #94a3b8; font-size: 0.9rem;">Validez ce module en obtenant au moins 60% de bonnes réponses.</p>
            </div>
            <form class="quiz-form" id="form-quiz-${coursId}">
        `;

        // Questions du quiz
        courseData.quiz.forEach((q, qIdx) => {
            htmlContent += `
                <div class="quiz-question" style="margin-bottom: 1.5rem;">
                    <h4 style="color: white; font-weight: 500; font-size: 1.05rem; margin-bottom: 0.8rem; display: flex; gap: 8px;">
                        <span style="color: var(--accent-color, #1abc9c); font-weight: bold;">Q${qIdx + 1}.</span> ${q.question}
                    </h4>
                    <div class="quiz-options" style="display: flex; flex-direction: column; gap: 8px; padding-left: 1.5rem;">
            `;

            q.options.forEach((opt, optIdx) => {
                htmlContent += `
                    <label class="quiz-option-label" style="display: flex; align-items: center; gap: 10px; color: #cbd5e1; font-size: 0.95rem; cursor: pointer; transition: color 0.2s;">
                        <input type="radio" name="question-${qIdx}" value="${optIdx}" required ${!isEnrolled ? 'disabled' : ''} style="accent-color: var(--accent-color); width: 18px; height: 18px;">
                        <span>${opt}</span>
                    </label>
                `;
            });

            htmlContent += `
                    </div>
                </div>
            `;
        });

        // Bouton de validation ou invite
        if (!currentUser) {
            htmlContent += `
                <div style="background-color: rgba(239, 68, 68, 0.08); border: 1px solid #ef4444; border-radius: 6px; padding: 12px; margin-top: 1rem; text-align: center; color: #f87171;">
                    <i class="fas fa-lock" style="margin-right: 8px;"></i>
                    Veuillez vous <a href="login.html" style="color: var(--accent-color); font-weight: bold; text-decoration: underline;">connecter</a> pour passer le quiz et valider votre progression.
                </div>
            `;
        } else if (!isEnrolled) {
            htmlContent += `
                <div style="background-color: rgba(245, 158, 11, 0.08); border: 1px solid #f59e0b; border-radius: 6px; padding: 12px; margin-top: 1rem; text-align: center; color: #fbbf24;">
                    <i class="fas fa-lock" style="margin-right: 8px;"></i>
                    Inscrivez-vous d'abord à ce module ci-dessus pour débloquer le quiz interactif.
                </div>
            `;
        } else {
            htmlContent += `
                <button type="submit" class="btn btn-primary" style="width: 100%; font-weight: 600; padding: 12px; margin-top: 1rem; border-radius: 8px;">
                    <i class="fas fa-clipboard-check"></i> Soumettre mes réponses
                </button>
            `;
        }

        htmlContent += `
            </form>
            <div class="quiz-result" style="display: none; margin-top: 1.5rem; padding: 1.2rem; border-radius: 8px; font-weight: 500; font-family: 'Poppins', sans-serif;"></div>
        `;

        quizWrapper.innerHTML = htmlContent;
        container.appendChild(quizWrapper);

        // Assigner l'événement submit
        const form = quizWrapper.querySelector('form');
        if (form && isEnrolled) {
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                submitQuizAnswers(coursId, form, quizWrapper);
            });
        }

        // Mettre à jour l'état visuel initial (si déjà validé)
        updateQuizUIState(coursId, container);
    }

    function updateQuizUIState(coursId, container) {
        if (!currentUser || !currentUser.progress) return;
        const progress = currentUser.progress[coursId];

        if (progress === 100) {
            const quizWrapper = container.querySelector('.quiz-wrapper');
            if (!quizWrapper) return;
            
            const resultDiv = quizWrapper.querySelector('.quiz-result');
            const submitBtn = quizWrapper.querySelector('.quiz-form button[type="submit"]');

            if (resultDiv) {
                resultDiv.style.display = 'block';
                resultDiv.style.backgroundColor = 'rgba(46, 204, 113, 0.1)';
                resultDiv.style.color = '#2ecc71';
                resultDiv.style.border = '1px solid rgba(46, 204, 113, 0.3)';
                resultDiv.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <i class="fas fa-medal" style="font-size: 2.2rem; color: #f1c40f;"></i>
                        <div>
                            <h4 style="margin: 0; color: #2ecc71;">Félicitations, module validé !</h4>
                            <p style="margin: 3px 0 0 0; font-size: 0.85rem; color: #94a3b8;">Vous avez obtenu 100% à ce quiz. Votre progression a été enregistrée.</p>
                        </div>
                    </div>
                `;

                // Désactiver les inputs radio
                const radios = quizWrapper.querySelectorAll('input[type="radio"]');
                radios.forEach(r => r.disabled = true);

                if (submitBtn) {
                    submitBtn.style.display = 'none';
                }
            }
        }
    }

    function submitQuizAnswers(coursId, form, quizWrapper) {
        const answers = [];
        const courseData = allCourses.find(c => c.id === coursId);

        courseData.quiz.forEach((q, idx) => {
            const selected = form.querySelector(`input[name="question-${idx}"]:checked`);
            answers.push(selected ? parseInt(selected.value) : -1);
        });

        const submitBtn = form.querySelector('button[type="submit"]');
        const origHTML = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Correction en cours...';
        submitBtn.disabled = true;

        fetch(`/api/courses/${coursId}/progress`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quizAnswers: answers })
        })
        .then(res => res.json())
        .then(data => {
            const resultDiv = quizWrapper.querySelector('.quiz-result');
            resultDiv.style.display = 'block';

            if (data.progress === 100) {
                resultDiv.style.backgroundColor = 'rgba(46, 204, 113, 0.1)';
                resultDiv.style.color = '#2ecc71';
                resultDiv.style.border = '1px solid rgba(46, 204, 113, 0.3)';
                resultDiv.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 12px; animation: bounceIn 0.6s ease;">
                        <i class="fas fa-check-circle" style="font-size: 2rem;"></i>
                        <div>
                            <h4 style="margin: 0; color: #2ecc71;">Quiz Réussi ! Score : 100%</h4>
                            <p style="margin: 3px 0 0 0; font-size: 0.85rem; color: #94a3b8;">Excellent travail ! Ce module de Soft Skills est validé avec succès. Votre progression a été synchronisée.</p>
                        </div>
                    </div>
                `;
                
                currentUser = data.user;
                submitBtn.style.display = 'none';
                form.querySelectorAll('input[type="radio"]').forEach(r => r.disabled = true);

                // Mettre à jour l'affichage de l'en-tête (progress bar)
                const enrollArea = document.getElementById(`enroll-area-${coursId}`);
                if (enrollArea) {
                    enrollArea.innerHTML = `
                        <div style="background: rgba(46, 204, 113, 0.05); border: 1px solid rgba(46, 204, 113, 0.15); border-radius: 8px; padding: 12px 18px; margin-top: 15px;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: #2ecc71; margin-bottom: 8px;">
                                <span><i class="fas fa-check-circle"></i> Module Complété</span>
                                <strong>100%</strong>
                            </div>
                            <div style="background: rgba(255,255,255,0.1); border-radius: 10px; height: 8px; overflow: hidden;">
                                <div style="background: #2ecc71; width: 100%; height: 100%; border-radius: 10px;"></div>
                            </div>
                        </div>
                    `;
                }
            } else {
                resultDiv.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                resultDiv.style.color = '#ef4444';
                resultDiv.style.border = '1px solid rgba(239, 68, 68, 0.3)';
                resultDiv.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <i class="fas fa-times-circle" style="font-size: 2rem;"></i>
                        <div>
                            <h4 style="margin: 0; color: #ef4444;">Score insuffisant</h4>
                            <p style="margin: 3px 0 0 0; font-size: 0.85rem; color: #94a3b8;">Vous n'avez pas obtenu la note requise pour valider ce module. Relisez attentivement le concept et réessayez !</p>
                        </div>
                    </div>
                `;
                submitBtn.innerHTML = '<i class="fas fa-redo"></i> Réessayer le test';
                submitBtn.disabled = false;
            }
        })
        .catch(err => {
            console.error("Quiz submission error:", err);
            submitBtn.innerHTML = origHTML;
            submitBtn.disabled = false;
        });
    }
});