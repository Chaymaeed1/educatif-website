// Chatbot functionality
document.addEventListener('DOMContentLoaded', function() {
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotContainer = document.querySelector('.chatbot-container');
    const chatbotSend = document.getElementById('chatbotSend');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotMessages = document.getElementById('chatbotMessages');

    // Questions/réponses prédéfinies
    const chatbotResponses = {
        "bonjour": "Bonjour ! Comment puis-je vous aider aujourd'hui ?",
        "salut": "Salut ! Je suis l'assistant d'EduSkills. Posez-moi vos questions sur les modèles de communication.",
        "modèle de communication": "Les modèles de communication sont des représentations théoriques qui décrivent le processus de communication. Les plus connus sont ceux de Shannon et Weaver, Jakobson, et Schramm.",
        "shannon": "Le modèle de Shannon et Weaver (1948) est un modèle linéaire qui comprend un émetteur, un message, un canal, un récepteur et le bruit. C'est l'un des premiers modèles de communication.",
        "jakobson": "Le modèle de Jakobson (1960) identifie six fonctions du langage : référentielle, émotive, conative, phatique, métalinguistique et poétique.",
        "cours": "Les cours disponibles couvrent : Introduction aux modèles de communication, Modèles linéaires et interactifs, Communication numérique et pédagogie, et d'autres modules. Consultez la page 'Cours' pour plus de détails.",
        "inscription": "Pour vous inscrire, cliquez sur 'Inscription' dans le menu de navigation et remplissez le formulaire.",
        "professeur": "Cette formation est destinée aux enseignants d'EduSkills. Pour y accéder, vous devez vous inscrire avec votre email professionnel.",
        "éducation": "Dans le contexte éducatif, la communication est essentielle pour la transmission des connaissances, la gestion de classe et les interactions avec les élèves et les parents.",
        "objectif": "Les objectifs de cette formation sont : 1) Comprendre les modèles de communication, 2) Appliquer ces modèles en contexte éducatif, 3) Améliorer les compétences communicationnelles des enseignants.",
        "aide": "Je peux vous aider avec : les modèles de communication, les cours disponibles, l'inscription, et les objectifs de la formation. Posez-moi une question spécifique !",
        "merci": "De rien ! N'hésitez pas si vous avez d'autres questions.",
        "au revoir": "Au revoir ! Bonne continuation dans votre formation."
    };

    // Variantes des questions pour améliorer la reconnaissance
    const questionVariants = {
        "bonjour": ["bonjour", "salut", "hello", "coucou", "bonsoir"],
        "modèle de communication": ["modèle de communication", "modèle communication", "modèles", "communication"],
        "shannon": ["shannon", "shannon et weaver", "modèle shannon"],
        "jakobson": ["jakobson", "modèle jakobson"],
        "cours": ["cours", "formation", "module", "leçons"],
        "inscription": ["inscription", "s'inscrire", "inscrire", "formulaire"],
        "professeur": ["professeur", "enseignant", "prof", "formateur"],
        "éducation": ["éducation", "pédagogie", "enseignement", "école"],
        "objectif": ["objectif", "but", "finalité", "objectifs"],
        "aide": ["aide", "assistance", "help", "soutien"],
        "merci": ["merci", "thanks", "thank you"],
        "au revoir": ["au revoir", "bye", "adieu", "à bientôt"]
    };

    // Ouvrir/fermer le chatbot
    if (chatbotToggle) {
        chatbotToggle.addEventListener('click', () => {
            chatbotContainer.classList.add('active');
        });
    }

    if (chatbotClose) {
        chatbotClose.addEventListener('click', () => {
            chatbotContainer.classList.remove('active');
        });
    }

    // Envoyer un message
    function sendMessage() {
        const message = chatbotInput.value.trim();

        if (message === '') return;

        // Ajouter le message de l'utilisateur
        addMessage(message, 'user');

        // Effacer le champ de saisie
        chatbotInput.value = '';

        // Appel dynamique à notre API backend
        fetch('/api/chatbot', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: message })
        })
        .then(response => response.json())
        .then(data => {
            if (data.reply) {
                // Remplacer les retours à la ligne par des balises br pour l'affichage HTML
                const formattedReply = data.reply.replace(/\n/g, '<br>');
                addMessage(formattedReply, 'bot');
            } else {
                addMessage("Désolé, je ne parviens pas à traiter votre demande pour le moment.", 'bot');
            }
        })
        .catch(err => {
            console.error("Chatbot API Error:", err);
            // Simuler un délai de réponse avec le moteur local
            setTimeout(() => {
                const response = getChatbotResponse(message);
                addMessage(response, 'bot');
            }, 500);
        });
    }

    // Ajouter un message à l'interface
    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        messageDiv.innerHTML = `<p>${text}</p>`;

        chatbotMessages.appendChild(messageDiv);

        // Défiler vers le bas
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }

    // Obtenir une réponse du chatbot
    function getChatbotResponse(question) {
        const questionLower = question.toLowerCase();

        // Chercher une correspondance directe
        for (const [key, response] of Object.entries(chatbotResponses)) {
            if (questionLower.includes(key)) {
                return response;
            }
        }

        // Chercher dans les variantes
        for (const [key, variants] of Object.entries(questionVariants)) {
            for (const variant of variants) {
                if (questionLower.includes(variant)) {
                    return chatbotResponses[key];
                }
            }
        }

        // Réponse par défaut
        const defaultResponses = [
            "Je ne suis pas sûr de comprendre. Pouvez-vous reformuler votre question ?",
            "Je suis spécialisé dans les modèles de communication et la formation EduSkills. Pouvez-vous poser une question sur ce sujet ?",
            "Désolé, je n'ai pas d'information sur cela. Essayez de poser une question sur les modèles de communication ou les cours disponibles.",
            "Pourriez-vous préciser votre question ? Je peux vous aider avec les modèles de communication, les cours, ou l'inscription."
        ];

        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    // Événements d'envoi de message
    if (chatbotSend) {
        chatbotSend.addEventListener('click', sendMessage);
    }

    if (chatbotInput) {
        chatbotInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }

    // Ajouter quelques questions suggérées
    function addSuggestedQuestions() {
        const suggestedQuestions = [
            "Quels sont les modèles de communication ?",
            "Expliquez le modèle de Shannon",
            "Comment s'inscrire aux cours ?",
            "Quels sont les objectifs de la formation ?"
        ];

        const suggestionsDiv = document.createElement('div');
        suggestionsDiv.className = 'suggested-questions';
        suggestionsDiv.style.marginTop = '1rem';
        suggestionsDiv.style.display = 'flex';
        suggestionsDiv.style.flexWrap = 'wrap';
        suggestionsDiv.style.gap = '0.5rem';

        suggestedQuestions.forEach(question => {
            const button = document.createElement('button');
            button.textContent = question;
            button.style.padding = '0.5rem 0.8rem';
            button.style.backgroundColor = 'var(--primary-light)';
            button.style.color = 'var(--secondary-dark)';
            button.style.border = 'none';
            button.style.borderRadius = '15px';
            button.style.fontSize = '0.8rem';
            button.style.cursor = 'pointer';
            button.style.transition = 'var(--transition)';

            button.addEventListener('mouseenter', () => {
                button.style.backgroundColor = 'var(--primary-color)';
            });

            button.addEventListener('mouseleave', () => {
                button.style.backgroundColor = 'var(--primary-light)';
            });

            button.addEventListener('click', () => {
                chatbotInput.value = question;
                sendMessage();
            });

            suggestionsDiv.appendChild(button);
        });

        // Ajouter après le champ de saisie
        const chatbotInputContainer = document.querySelector('.chatbot-input');
        if (chatbotInputContainer) {
            chatbotInputContainer.parentNode.insertBefore(suggestionsDiv, chatbotInputContainer.nextSibling);
        }
    }

    // Ajouter les questions suggérées après un délai
    setTimeout(addSuggestedQuestions, 2000);
});