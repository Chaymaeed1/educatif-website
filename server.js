const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 8000;

// Body parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configurations
app.use(session({
    secret: 'eduskills_super_secret_key_123!@#',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // Set to true if using HTTPS
        maxAge: 24 * 60 * 60 * 1000 // 1 day
    }
}));

// Helper middleware to check if user is logged in
const requireAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: "Authentification requise. Veuillez vous connecter." });
    }
    next();
};

// Helper middleware to check if user is a teacher
const requireTeacher = (req, res, next) => {
    if (!req.session.userId || req.session.userRole !== 'prof') {
        return res.status(403).json({ error: "Accès refusé. Cette action est réservée aux enseignants." });
    }
    next();
};

/* ==========================================================================
   AUTHENTICATION API ENDPOINTS
   ========================================================================== */

// Register new user
app.post('/api/auth/register', (req, res) => {
    try {
        const { nom, prenom, email, password, role, specialization } = req.body;

        if (!nom || !prenom || !email || !password) {
            return res.status(400).json({ error: "Tous les champs obligatoires (nom, prénom, email, mot de passe) doivent être remplis." });
        }

        const existingUser = db.getUserByEmail(email);
        if (existingUser) {
            return res.status(409).json({ error: "Un compte avec cette adresse email existe déjà." });
        }

        // Hash password securely
        const salt = bcrypt.genSaltSync(10);
        const passwordHash = bcrypt.hashSync(password, salt);

        const newUser = db.createUser({
            nom,
            prenom,
            email,
            passwordHash,
            role: role || 'etudiant',
            specialization
        });

        // Initialize session
        req.session.userId = newUser.id;
        req.session.userRole = newUser.role;

        // Strip password hash from response
        const { passwordHash: _, ...safeUser } = newUser;
        res.status(201).json({ message: "Compte créé avec succès.", user: safeUser });
    } catch (err) {
        console.error("Register error:", err);
        res.status(500).json({ error: "Une erreur interne est survenue lors de l'inscription." });
    }
});

// Login existing user
app.post('/api/auth/login', (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Veuillez fournir un email et un mot de passe." });
        }

        const user = db.getUserByEmail(email);
        if (!user) {
            return res.status(401).json({ error: "Email ou mot de passe incorrect." });
        }

        // Verify password
        const isPasswordCorrect = bcrypt.compareSync(password, user.passwordHash);
        if (!isPasswordCorrect) {
            return res.status(401).json({ error: "Email ou mot de passe incorrect." });
        }

        // Initialize session
        req.session.userId = user.id;
        req.session.userRole = user.role;

        const { passwordHash: _, ...safeUser } = user;
        res.json({ message: "Connexion réussie.", user: safeUser });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Une erreur interne est survenue lors de la connexion." });
    }
});

// Get currently logged-in user details
app.get('/api/auth/me', (req, res) => {
    if (!req.session.userId) {
        return res.status(200).json({ user: null });
    }
    const user = db.getUserById(req.session.userId);
    if (!user) {
        req.session.destroy();
        return res.status(200).json({ user: null });
    }
    const { passwordHash: _, ...safeUser } = user;
    res.json({ user: safeUser });
});

// Update user profile details
app.post('/api/auth/profile', requireAuth, (req, res) => {
    try {
        const { nom, prenom, bio, specialization, avatar } = req.body;
        const updatedUser = db.updateUser(req.session.userId, {
            nom,
            prenom,
            bio,
            specialization,
            avatar
        });

        if (!updatedUser) {
            return res.status(404).json({ error: "Utilisateur introuvable." });
        }

        const { passwordHash: _, ...safeUser } = updatedUser;
        res.json({ message: "Profil mis à jour avec succès.", user: safeUser });
    } catch (err) {
        console.error("Profile update error:", err);
        res.status(500).json({ error: "Erreur lors de la mise à jour du profil." });
    }
});

// Logout user
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);
            return res.status(500).json({ error: "Impossible de se déconnecter." });
        }
        res.clearCookie('connect.sid');
        res.json({ message: "Déconnexion réussie." });
    });
});

/* ==========================================================================
   COURSES & LEARNING API ENDPOINTS
   ========================================================================== */

// Get all courses (including dynamically added ones)
app.get('/api/courses', (req, res) => {
    try {
        const courses = db.getCourses();
        res.json(courses);
    } catch (err) {
        console.error("Get courses error:", err);
        res.status(500).json({ error: "Impossible de charger la liste des cours." });
    }
});

// Get a single course detail
app.get('/api/courses/:id', (req, res) => {
    try {
        const course = db.getCourseById(req.params.id);
        if (!course) {
            return res.status(404).json({ error: "Cours introuvable." });
        }
        res.json(course);
    } catch (err) {
        console.error("Get course detail error:", err);
        res.status(500).json({ error: "Impossible de charger le cours." });
    }
});

// Enroll in a specific course
app.post('/api/courses/:id/enroll', requireAuth, (req, res) => {
    try {
        const course = db.getCourseById(req.params.id);
        if (!course) {
            return res.status(404).json({ error: "Cours introuvable." });
        }

        const updatedUser = db.enrollInCourse(req.session.userId, course.id);
        const { passwordHash: _, ...safeUser } = updatedUser;
        res.json({ message: "Inscription au cours réussie.", user: safeUser });
    } catch (err) {
        console.error("Enroll error:", err);
        res.status(500).json({ error: "Impossible de s'inscrire au cours." });
    }
});

// Update course progress (and optionally submit quiz answers)
app.post('/api/courses/:id/progress', requireAuth, (req, res) => {
    try {
        const { percentage, quizAnswers } = req.body;
        const course = db.getCourseById(req.params.id);
        if (!course) {
            return res.status(404).json({ error: "Cours introuvable." });
        }

        let progressPercentage = percentage || 0;

        // If a quiz is submitted, validate it
        if (quizAnswers && Array.isArray(quizAnswers)) {
            let correctCount = 0;
            course.quiz.forEach((q, idx) => {
                if (quizAnswers[idx] === q.answer) {
                    correctCount++;
                }
            });

            const scorePercentage = (correctCount / course.quiz.length) * 100;
            if (scorePercentage >= 60) {
                // Passed! Set course progress to 100%
                progressPercentage = 100;
            } else {
                // Partial progress based on quiz
                progressPercentage = Math.max(progressPercentage, Math.round(scorePercentage));
            }
        }

        const updatedUser = db.updateCourseProgress(req.session.userId, course.id, progressPercentage);
        const { passwordHash: _, ...safeUser } = updatedUser;

        res.json({
            message: "Progression mise à jour.",
            progress: progressPercentage,
            user: safeUser
        });
    } catch (err) {
        console.error("Progress update error:", err);
        res.status(500).json({ error: "Impossible de mettre à jour la progression." });
    }
});

// Create new course (Teachers only)
app.post('/api/courses', requireTeacher, (req, res) => {
    try {
        const { title, category, icon, description, concept, points, conclusion, quiz } = req.body;

        if (!title || !description || !concept || !conclusion) {
            return res.status(400).json({ error: "Tous les champs structurels (titre, description, concept, conclusion) sont requis." });
        }

        const newCourse = db.createCourse({
            title,
            category,
            icon,
            description,
            concept,
            points: points || { items1: [], items2: [] },
            conclusion,
            quiz: quiz || []
        });

        res.status(201).json({ message: "Nouveau cours créé avec succès.", course: newCourse });
    } catch (err) {
        console.error("Create course error:", err);
        res.status(500).json({ error: "Erreur serveur lors de la création du cours." });
    }
});

// Get course feedback comments
app.get('/api/courses/:id/feedback', (req, res) => {
    try {
        const feedback = db.getCourseFeedback(req.params.id);
        res.json(feedback);
    } catch (err) {
        console.error("Get feedback error:", err);
        res.status(500).json({ error: "Erreur de chargement des commentaires." });
    }
});

// Post a new course feedback comment
app.post('/api/courses/:id/feedback', requireAuth, (req, res) => {
    try {
        const { comment } = req.body;
        if (!comment || comment.trim() === '') {
            return res.status(400).json({ error: "Le contenu du commentaire ne peut pas être vide." });
        }
        
        const user = db.getUserById(req.session.userId);
        if (!user) {
            return res.status(404).json({ error: "Utilisateur introuvable." });
        }
        
        const newFeedback = db.addCourseFeedback(req.params.id, {
            authorName: `${user.prenom} ${user.nom}`,
            authorRole: user.role,
            avatar: user.avatar,
            comment: comment
        });
        
        if (!newFeedback) {
            return res.status(404).json({ error: "Cours introuvable pour ajouter un commentaire." });
        }
        
        res.status(201).json(newFeedback);
    } catch (err) {
        console.error("Post feedback error:", err);
        res.status(500).json({ error: "Erreur de publication du commentaire." });
    }
});

// Get currently logged in user analytics and badges
app.get('/api/users/analytics', requireAuth, (req, res) => {
    try {
        const user = db.getUserById(req.session.userId);
        if (!user) {
            return res.status(404).json({ error: "Utilisateur introuvable." });
        }
        
        const courses = db.getCourses();
        const enrolledCount = user.enrolledCourses.length;
        
        let completedCount = 0;
        let sumProgress = 0;
        const enrolledDetails = [];
        
        user.enrolledCourses.forEach(courseId => {
            const course = courses.find(c => c.id === courseId);
            if (course) {
                const prog = user.progress[courseId] || 0;
                if (prog === 100) {
                    completedCount++;
                }
                sumProgress += prog;
                
                enrolledDetails.push({
                    id: course.id,
                    title: course.title,
                    category: course.category,
                    icon: course.icon,
                    progress: prog,
                    imageUrl: course.imageUrl
                });
            }
        });
        
        const avgProgress = enrolledCount > 0 ? Math.round(sumProgress / enrolledCount) : 0;
        
        // Define premium custom badges based on completed courses
        const badges = [];
        const badgeMapping = {
            "droits": { name: "Éthique Pro", desc: "Pionnier de la déontologie", icon: "fa-balance-scale", color: "#FFC107" },
            "communication": { name: "Communicateur", desc: "Maître du flux Jakobson", icon: "fa-comments", color: "#2196F3" },
            "competences": { name: "Futuriste", desc: "Expert des compétences 21e", icon: "fa-brain", color: "#9C27B0" },
            "assertivite": { name: "Assertif", desc: "Équilibre et confiance", icon: "fa-user-check", color: "#4CAF50" },
            "resilience": { name: "Résilient", desc: "Rend les obstacles surmontables", icon: "fa-mountain", color: "#FF5722" },
            "qualites": { name: "Introspectif", desc: "Excellence interpersonnelle", icon: "fa-user-tag", color: "#E91E63" },
            "gestion-equipe": { name: "Synergie d'Équipe", desc: "Tuckman Master", icon: "fa-users", color: "#00BCD4" },
            "reunion": { name: "Timekeeper", desc: "Rend les réunions ultra-productives", icon: "fa-clipboard-list", color: "#3F51B5" },
            "ecoute": { name: "Écoute Active", desc: "Empathie et reformulation", icon: "fa-ear-listen", color: "#009688" },
            "leadership": { name: "Leader Inspirant", desc: "Guider par la confiance", icon: "fa-flag", color: "#FF9800" },
            "conflict": { name: "Médiateur", desc: "Résolution collaborative", icon: "fa-handshake", color: "#673AB7" },
            "presentation": { name: "Orateur", desc: "Prestation percutante sur scène", icon: "fa-chart-line", color: "#795548" }
        };
        
        // Add badges for completed courses
        courses.forEach(c => {
            const progress = user.progress[c.id] || 0;
            if (progress === 100 && badgeMapping[c.id]) {
                badges.push(badgeMapping[c.id]);
            }
        });
        
        // Default onboarding badge if no course is completed yet
        if (badges.length === 0) {
            badges.push({ name: "Novice EduSkills", desc: "Bienvenue à l'Academy !", icon: "fa-graduation-cap", color: "#757575" });
        }
        
        res.json({
            enrolledCount,
            completedCount,
            avgProgress,
            badges,
            enrolledDetails
        });
    } catch (err) {
        console.error("Analytics load error:", err);
        res.status(500).json({ error: "Erreur de chargement des statistiques." });
    }
});

/* ==========================================================================
   COMMUNITY FORUM API ENDPOINTS
   ========================================================================== */

// Get all forum posts
app.get('/api/forum', (req, res) => {
    try {
        const posts = db.getForumPosts();
        res.json(posts);
    } catch (err) {
        console.error("Get forum posts error:", err);
        res.status(500).json({ error: "Impossible de charger le forum." });
    }
});

// Create new post in the forum
app.post('/api/forum', requireAuth, (req, res) => {
    try {
        const { title, content, category } = req.body;
        const user = db.getUserById(req.session.userId);

        if (!title || !content) {
            return res.status(400).json({ error: "Le titre et le contenu du post sont requis." });
        }

        const newPost = db.createForumPost({
            title,
            content,
            category,
            authorName: `${user.prenom} ${user.nom}`,
            authorRole: user.role
        });

        res.status(201).json(newPost);
    } catch (err) {
        console.error("Create forum post error:", err);
        res.status(500).json({ error: "Erreur lors de l'ajout du post." });
    }
});

// Reply to a forum post
app.post('/api/forum/:id/replies', requireAuth, (req, res) => {
    try {
        const { content } = req.body;
        const user = db.getUserById(req.session.userId);

        if (!content) {
            return res.status(400).json({ error: "Le contenu de la réponse est requis." });
        }

        const updatedPost = db.addForumReply(req.params.id, {
            content,
            authorName: `${user.prenom} ${user.nom}`,
            authorRole: user.role
        });

        if (!updatedPost) {
            return res.status(404).json({ error: "Post introuvable." });
        }

        res.status(201).json(updatedPost);
    } catch (err) {
        console.error("Reply to forum post error:", err);
        res.status(500).json({ error: "Erreur lors de l'ajout de la réponse." });
    }
});

/* ==========================================================================
   AI ASSISTANT CHATBOT BACKEND
   ========================================================================== */

app.post('/api/chatbot', (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: "Message manquant." });
        }

        const lowerMsg = message.toLowerCase().trim();
        let reply = "";

        // Highly advanced, customized multi-lingual knowledge base for Soft Skills & Communication
        if (lowerMsg.includes('salam') || lowerMsg.includes('bonjour') || lowerMsg.includes('hello')) {
            reply = "Marhaban ! Bonjour ! Je suis votre Assistant Éducatif expert en Soft Skills et Modèles de Communication. Comment puis-je vous aider dans votre apprentissage aujourd'hui ? 🎓";
        } 
        else if (lowerMsg.includes('soft skills') || lowerMsg.includes('competences douces') || lowerMsg.includes('competence du 21e')) {
            reply = "Les **Soft Skills** (compétences comportementales) sont cruciales en entreprise. Les 5 compétences clés du 21e siècle abordées sur notre plateforme sont :\n" +
                    "1. 🧠 **Pensée Critique** : Analyser les problèmes logiquement.\n" +
                    "2. 💡 **Créativité** : Concevoir des solutions innovantes.\n" +
                    "3. 🗣️ **Communication** : S'exprimer clairement et écouter activement.\n" +
                    "4. 👥 **Collaboration** : Travailler efficacement en synergie.\n" +
                    "5. 🔄 **Flexibilité Cognitive** : S'adapter rapidement au changement.\n" +
                    "Vous pouvez tester vos acquis directement dans l'onglet **Cours** !";
        }
        else if (lowerMsg.includes('communication') || lowerMsg.includes('shannon') || lowerMsg.includes('schéma')) {
            reply = "La communication est régie par un processus complet appelé **Schéma de Communication** (inspiré de Shannon & Weaver ou Jakobson) :\n" +
                    "• 👤 **Émetteur** : Encode le message.\n" +
                    "• 💬 **Message** : L'information transmise.\n" +
                    "• 📻 **Canal** : Le moyen de transmission (oral, email, etc.).\n" +
                    "• 👥 **Récepteur** : Décode le message.\n" +
                    "• 🔄 **Feedback** : Indispensable pour valider la bonne compréhension.\n" +
                    "Faites attention aux bruits (perturbations physiques ou psychologiques) !";
        }
        else if (lowerMsg.includes('assertivite') || lowerMsg.includes('assertif') || lowerMsg.includes('dire non')) {
            reply = "L'**Assertivité** consiste à exprimer clairement et avec confiance ses besoins, opinions et sentiments, tout en respectant l'autre.\n" +
                    "Elle s'oppose à trois attitudes courantes :\n" +
                    "• 😞 *La Passivité* : Se taire par peur.\n" +
                    "• 😡 *L'Agressivité* : Imposer ses idées par la force.\n" +
                    "• 🎭 *La Manipulation* : User de détours malhonnêtes.\n" +
                    "Une astuce pour commencer : Utilisez le **'Je'** au lieu de accuser avec le **'Tu'** !";
        }
        else if (lowerMsg.includes('resilience') || lowerMsg.includes('echec') || lowerMsg.includes('surmonter')) {
            reply = "La **Résilience** est la capacité à rebondir après un choc, un échec ou une épreuve professionnelle.\n" +
                    "Pour la développer :\n" +
                    "1. Acceptez la réalité objective de la situation.\n" +
                    "2. Focalisez-vous sur ce qui dépend de vous (cercle d'influence).\n" +
                    "3. Tirez-en une leçon ('Je ne perds jamais, soit j'apprends, soit je gagne').\n" +
                    "4. Entretenez un réseau de soutien solide.";
        }
        else if (lowerMsg.includes('ecoute') || lowerMsg.includes('entendre')) {
            reply = "L'**Écoute Active** consiste à écouter pour *comprendre* et non pour *répondre*.\n" +
                    "Elle repose sur :\n" +
                    "• 👁️ Un contact visuel et une posture attentive.\n" +
                    "• 🔄 La **Reformulation** ('Si je te comprends bien...').\n" +
                    "• ❓ Des **Questions Ouvertes** pour approfondir.\n" +
                    "• 🤫 L'acceptation du silence.";
        }
        else if (lowerMsg.includes('leadership') || lowerMsg.includes('leader')) {
            reply = "Le **Leadership** est l'art d'inspirer et d'engager une équipe vers un but commun.\n" +
                    "La différence clé :\n" +
                    "• Un *Manager* administre, planifie et s'appuie sur l'autorité formelle.\n" +
                    "• Un *Leader* innove, inspire et s'appuie sur la confiance et l'empathie.\n" +
                    "Le leadership le plus estimé est le **Leadership Transformationnel** !";
        }
        else if (lowerMsg.includes('conflit') || lowerMsg.includes('dispute') || lowerMsg.includes('resolu')) {
            reply = "Pour résoudre un **Conflit** de manière constructive, privilégiez le mode **Collaboration (Gagnant-Gagnant / Win-Win)** :\n" +
                    "1. Instaurer un climat calme en séparant les émotions de la situation factuelle.\n" +
                    "2. Explorer les besoins profonds (pourquoi c'est important) plutôt que de camper sur des positions.\n" +
                    "3. Co-créer des solutions adaptées.\n" +
                    "N'hésitez pas à consulter le module dédié sur notre site pour vous entraîner !";
        }
        else if (lowerMsg.includes('reunion') || lowerMsg.includes('reunir')) {
            reply = "Une **Réunion Efficace** suit la règle des 3 temps :\n" +
                    "• **Avant** : Ordre du jour clair et timing défini.\n" +
                    "• **Pendant** : Rôles clairs (Animateur, Scribe, Timekeeper) et respect du temps.\n" +
                    "• **Après** : Compte-rendu envoyé sous 24h avec plan d'action (Qui fait Quoi pour Quand).\n" +
                    "Pour un maximum d'efficacité, limitez les réunions à 45 minutes ! ⏱️";
        }
        else if (lowerMsg.includes('chokran') || lowerMsg.includes('merci') || lowerMsg.includes('thanks')) {
            reply = "Je vous en prie ! Sur les chapeaux de roues ! C'est un plaisir de vous accompagner. N'hésitez pas si vous avez d'autres questions sur les soft skills ou les cours. Bonne formation ! 🚀";
        } 
        else if (lowerMsg.includes('darija') || lowerMsg.includes('maroc') || lowerMsg.includes('t3lem') || lowerMsg.includes('bghit')) {
            reply = "Ahlan bik! Had l-platforma kat3lmk ga3 les **Soft Skills** (l-maharat l-hayatya) li ghatkhlik tkon wa3r f khdemtek:\n" +
                    "• Kifach thdar w t-communiqi f l'informatique 🗣️\n" +
                    "• Kifach d-giri l'stress d-l'khdma (La Résilience) 🏔️\n" +
                    "• Kifach t-giri les conflits m3a s7abek 🤝\n" +
                    "Kat9dar dwez des **quizz** interactifs f kolla dars bach t-testi rasek w tchouf l-progress dyalek! Khtar ay dars bghiti mn l-fo9 w ghadi t3lem dakchi b l'pratique! 🚀";
        }
        else {
            reply = "C'est une excellente question ! Pour en savoir plus sur ce sujet, je vous invite à explorer nos modules interactifs de formation dans l'onglet **Cours**. Vous y trouverez des concepts illustrés, des résumés pratiques, ainsi que des quiz pour évaluer vos soft skills et votre progression. 📚✨";
        }

        res.json({ reply });
    } catch (err) {
        console.error("Chatbot error:", err);
        res.status(500).json({ error: "Une erreur interne s'est produite." });
    }
});

/* ==========================================================================
   STATIC WEBSITE FILES SERVING & ROUTING
   ========================================================================== */

// Host all static files in the root workspace
app.use(express.static(path.join(__dirname)));

// Dynamic route fallbacks for SPA behavior or redirection if needed
app.get('*splat', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start the fullstack express server
app.listen(PORT, () => {
    console.log(`====================================================================`);
    console.log(`🚀 EduSkills Academy FULL-STACK server running successfully!`);
    console.log(`🌍 Local Access Address: http://localhost:${PORT}`);
    console.log(`====================================================================`);
});
