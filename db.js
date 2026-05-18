const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data.json');

// Initial default database structure with all 12 Soft Skills & interactive quiz questions
const initialData = {
    users: [],
    courses: [
        {
            id: "droits",
            title: "Droits et Devoirs au Travail",
            category: "Éthique & Professionnalisme",
            icon: "fa-balance-scale",
            description: "L'équilibre juridique et éthique dans l'environnement professionnel",
            concept: "Un environnement de travail sain repose sur la reconnaissance et le respect mutuel des droits et devoirs de chaque partie, employés comme employeurs.",
            points: {
                title1: "Droits Fondamentaux",
                items1: [
                    "Sécurité et santé au travail",
                    "Respect de la dignité et non-discrimination",
                    "Rémunération juste et équitable",
                    "Accès à la formation continue",
                    "Liberté d'expression et de syndicalisation"
                ],
                title2: "Devoirs et Responsabilités",
                items2: [
                    "Ponctualité et assiduité",
                    "Respect des règles et procédures internes",
                    "Confidentialité des informations",
                    "Collaboration et esprit d'équipe",
                    "Diligence dans l'exécution des tâches"
                ]
            },
            conclusion: "L'équilibre entre ces droits et devoirs est la clé d'un environnement professionnel juste, productif et respectueux du bien-être de chacun.",
            quiz: [
                {
                    question: "Quel est un devoir fondamental d'un employé au travail ?",
                    options: ["Accéder à la formation continue", "Respecter la confidentialité des informations", "Choisir son propre salaire"],
                    answer: 1
                },
                {
                    question: "Quel droit garantit qu'un employé ne soit pas traité différemment en raison de ses origines ou croyances ?",
                    options: ["La non-discrimination", "La liberté de syndicalisation", "La ponctualité"],
                    answer: 0
                }
            ]
        },
        {
            id: "communication",
            title: "Communication et Schéma de Communication",
            category: "Communication",
            icon: "fa-comments",
            description: "Comprendre le flux complet d'un message de l'émetteur au récepteur",
            concept: "Le processus de communication est complexe et dynamique, impliquant plusieurs éléments essentiels qui interagissent pour que le message soit compris.",
            points: {
                title1: "Éléments du Schéma",
                items1: [
                    "Émetteur : Source du message, qui encode l'information",
                    "Message : L'information ou l'idée sous forme verbale/non-verbale",
                    "Canal : Le moyen par lequel le message est transmis",
                    "Récepteur : La personne qui décode et interprète le message",
                    "Feedback : La réaction du récepteur permettant d'ajuster le flux"
                ],
                title2: "Obstacles Courants",
                items2: [
                    "Le bruit (physique ou psychologique)",
                    "Les préjugés et filtres personnels",
                    "L'incompatibilité des codes ou langages utilisés",
                    "Le manque de feedback constructif"
                ]
            },
            conclusion: "Les obstacles comme le bruit peuvent perturber ce flux, d'où l'importance cruciale d'un feedback constructif pour valider la bonne compréhension.",
            quiz: [
                {
                    question: "Quel élément permet de s'assurer que le récepteur a bien compris le message ?",
                    options: ["L'émetteur", "Le canal", "Le feedback"],
                    answer: 2
                },
                {
                    question: "Qu'est-ce que 'l'encodage' dans le schéma de communication ?",
                    options: ["Le décryptage du message", "La traduction des idées en un message transmissible", "Le bruit environnant"],
                    answer: 1
                }
            ]
        },
        {
            id: "competences",
            title: "5 Compétences du 21e Siècle",
            category: "Développement Personnel",
            icon: "fa-brain",
            description: "Les compétences indispensables pour s'épanouir professionnellement et personnellement",
            concept: "Face aux défis et opportunités du monde moderne, ces compétences sont devenues essentielles pour réussir dans le paysage professionnel actuel.",
            points: {
                title1: "Les 4C Principaux",
                items1: [
                    "Pensée Critique : Analyser les informations de manière logique",
                    "Créativité : Imaginer des solutions originales et innovantes",
                    "Communication : Exprimer ses idées et écouter activement",
                    "Collaboration : Travailler efficacement avec des profils divers"
                ],
                title2: "La 5e Compétence Vitale",
                items2: [
                    "Flexibilité Cognitive : S'adapter aux changements technologiques",
                    "Apprentissage continu : Apprendre et désapprendre constamment",
                    "Intelligence émotionnelle : Gérer le stress et comprendre autrui"
                ]
            },
            conclusion: "Ces compétences ne sont pas de simples 'soft skills', mais des piliers indispensables pour naviguer avec succès dans un monde en constante évolution.",
            quiz: [
                {
                    question: "Quelles sont les compétences regroupées sous l'appellation des '4C' ?",
                    options: [
                        "Calcul, Codage, Commerce, Clarté",
                        "Pensée Critique, Créativité, Communication, Collaboration",
                        "Confiance, Courage, Calme, Concentration"
                    ],
                    answer: 1
                },
                {
                    question: "Que signifie la 'flexibilité cognitive' ?",
                    options: [
                        "Faire du sport régulièrement",
                        "La capacité d'adapter sa pensée face aux changements et nouveaux contextes",
                        "Ignorer les nouvelles technologies"
                    ],
                    answer: 1
                }
            ]
        },
        {
            id: "assertivite",
            title: "L'Assertivité",
            category: "Communication",
            icon: "fa-user-check",
            description: "Exprimer clairement et respectueusement ses opinions, sentiments et droits",
            concept: "L'assertivité est la capacité à exprimer ses opinions, besoins et sentiments avec confiance et respect, tant envers les autres qu'envers soi-même.",
            points: {
                title1: "Les Piliers de l'Assertivité",
                items1: [
                    "Dire ce que l'on pense sans agressivité ni passivité",
                    "Savoir dire « non » sans culpabilité",
                    "Respecter ses propres droits autant que ceux des autres",
                    "Utiliser le message au 'Je' plutôt que le 'Tu' accusateur"
                ],
                title2: "Les Alternatives Dysfonctionnelles",
                items2: [
                    "La Passivité : Subir et taire ses besoins par peur du conflit",
                    "L'Agressivité : Imposer ses opinions par la force et le mépris",
                    "La Manipulation : Utiliser des voies détournées et malhonnêtes"
                ]
            },
            conclusion: "Une communication assertive crée des relations professionnelles saines, basées sur le respect mutuel et la clarté des attentes.",
            quiz: [
                {
                    question: "Quel comportement caractérise au mieux l'assertivité ?",
                    options: [
                        "Se taire pour éviter les disputes",
                        "Exprimer ses besoins clairement tout en respectant l'autre",
                        "Crier plus fort pour se faire entendre"
                    ],
                    answer: 1
                },
                {
                    question: "Quel pronom est recommandé d'utiliser pour exprimer un besoin affirmé sans accuser ?",
                    options: ["Le 'Tu' (Tu es en retard)", "Le 'Je' (Je me sens frustré par ce retard)", "Le 'On' (On ne fait rien de bon)"],
                    answer: 1
                }
            ]
        },
        {
            id: "resilience",
            title: "La Résilience",
            category: "Développement Personnel",
            icon: "fa-mountain",
            description: "La capacité à surmonter les difficultés et à retrouver son équilibre",
            concept: "La résilience est la capacité d'une personne à surmonter les difficultés et les crises, à s'y adapter et à retrouver son équilibre après un échec ou un traumatisme.",
            points: {
                title1: "Le Processus Résilient",
                items1: [
                    "Acceptation de la réalité de la crise",
                    "Prise de recul et gestion des émotions négatives",
                    "Orientation vers la recherche de solutions concrètes",
                    "Apprentissage et croissance suite à l'épreuve"
                ],
                title2: "Facteurs Favorisants",
                items2: [
                    "Un réseau de soutien solide (amis, collègues)",
                    "Un sentiment d'auto-efficacité et de confiance en soi",
                    "Une vision optimiste et réaliste de la situation",
                    "La flexibilité mentale et l'auto-compassion"
                ]
            },
            conclusion: "La résilience n'est pas innée mais est une compétence dynamique qui se développe à travers les expériences et les défis surmontés tout au long de la vie.",
            quiz: [
                {
                    question: "La résilience est-elle une capacité innée que l'on possède ou non à la naissance ?",
                    options: [
                        "Oui, elle est purement génétique",
                        "Non, c'est une compétence qui se développe avec le temps et les expériences",
                        "Oui, elle dépend uniquement du milieu de vie"
                    ],
                    answer: 1
                },
                {
                    question: "Quelle est la première étape indispensable pour faire preuve de résilience ?",
                    options: [
                        "Ignorer ou nier le problème",
                        "Accepter la réalité de la situation ou de la crise",
                        "Blâmer les autres pour ce qui arrive"
                    ],
                    answer: 1
                }
            ]
        },
        {
            id: "qualites",
            title: "Qualités et Défauts d'une Personne",
            category: "Développement Personnel",
            icon: "fa-user-tag",
            description: "Identifier ses atouts et points d'amélioration pour mieux communiquer",
            concept: "Nos qualités et défauts définissent qui nous sommes et impactent profondément nos interactions. Les comprendre est la première étape vers l'amélioration.",
            points: {
                title1: "Qualités Clés en Milieu Professionnel",
                items1: [
                    "Honnêteté et intégrité",
                    "Empathie et bienveillance active",
                    "Rigueur, organisation et ponctualité",
                    "Créativité et force de proposition",
                    "Écoute active et adaptabilité"
                ],
                title2: "Défauts Fréquents à Surveiller",
                items2: [
                    "Impatience et réactivité excessive",
                    "Arrogance ou difficulté à accepter les critiques",
                    "Procrastination et manque de discipline",
                    "Rigidité face au changement et aux idées nouvelles",
                    "Manque de clarté dans la communication"
                ]
            },
            conclusion: "Le développement personnel passe par l'acceptation objective de ses faiblesses et la valorisation de ses forces pour mieux collaborer.",
            quiz: [
                {
                    question: "Pourquoi est-il important de connaître ses défauts en milieu professionnel ?",
                    options: [
                        "Pour pouvoir les cacher aux autres",
                        "Pour les travailler et limiter leur impact négatif sur l'équipe",
                        "Pour s'excuser de ne pas faire d'efforts"
                    ],
                    answer: 1
                },
                {
                    question: "Laquelle de ces options est une qualité essentielle pour le travail collaboratif ?",
                    options: ["L'esprit de compétition hostile", "L'écoute active et la bienveillance", "L'autoritarisme"],
                    answer: 1
                }
            ]
        },
        {
            id: "gestion-equipe",
            title: "Gestion d'Équipe",
            category: "Leadership & Management",
            icon: "fa-users",
            description: "L'art de diriger et transformer un groupe en une unité performante",
            concept: "Une gestion d'équipe efficace est essentielle pour transformer un groupe d'individus en une unité performante et cohésive, atteignant des objectifs communs.",
            points: {
                title1: "Rôles du Bon Manager",
                items1: [
                    "Inspirer la confiance et motiver ses collaborateurs",
                    "Faciliter la résolution pacifique des conflits",
                    "Définir des objectifs clairs et atteignables (SMART)",
                    "Déléguer judicieusement selon les compétences de chacun",
                    "Pratiquer un feedback constructif et régulier"
                ],
                title2: "Les 4 Étapes de Tuckman",
                items2: [
                    "Forming (Constitution) : Découverte et politesse",
                    "Storming (Confrontation) : Émergence des différences",
                    "Norming (Normalisation) : Règles et cohésion",
                    "Performing (Performance) : Collaboration optimale"
                ]
            },
            conclusion: "Une gestion d'équipe bienveillante et structurée favorise la motivation collective et optimise la productivité globale de l'entreprise.",
            quiz: [
                {
                    question: "Quelle étape du modèle de Tuckman se caractérise par l'émergence de désaccords et de tensions ?",
                    options: ["Forming", "Storming", "Performing"],
                    answer: 1
                },
                {
                    question: "Que signifie un objectif 'SMART' ?",
                    options: [
                        "Simple, Moderne, Amusant, Rapide, Technologique",
                        "Spécifique, Mesurable, Atteignable, Réaliste, Temporellement défini",
                        "Sûr, Majoritaire, Actif, Rentable, Total"
                    ],
                    answer: 1
                }
            ]
        },
        {
            id: "reunion",
            title: "Gérer une Réunion Efficace",
            category: "Efficacité Professionnelle",
            icon: "fa-clipboard-list",
            description: "Techniques pour organiser, animer et suivre des réunions productives",
            concept: "Une réunion efficace se prépare, s'anime et se suit. C'est un outil de communication stratégique, pas une simple routine.",
            points: {
                title1: "La Méthode en 3 Temps",
                items1: [
                    "AVANT : Définir l'ordre du jour et inviter les bonnes personnes",
                    "PENDANT : Respecter le timing, animer et noter les décisions",
                    "APRÈS : Rédiger et envoyer le compte-rendu sous 24 heures"
                ],
                title2: "Rôles Clés en Réunion",
                items2: [
                    "L'Animateur : Cadre les échanges et distribue la parole",
                    "Le Scribe : Note les décisions et rédige le compte-rendu",
                    "Le Timekeeper : Garant du respect du timing de chaque point"
                ]
            },
            conclusion: "Une réunion efficace doit aboutir à des décisions claires et des actions définies, évitant ainsi le piège de la 'réunionite'.",
            quiz: [
                {
                    question: "Quel rôle est chargé de veiller à ce que la réunion ne dépasse pas le temps imparti ?",
                    options: ["L'animateur", "Le scribe", "Le gardien du temps (Timekeeper)"],
                    answer: 2
                },
                {
                    question: "Que doit-on impérativement envoyer après une réunion professionnelle ?",
                    options: [
                        "Une facture d'électricité",
                        "Un compte-rendu clair répertoriant les décisions et actions",
                        "Une invitation pour la réunion suivante sans ordre du jour"
                    ],
                    answer: 1
                }
            ]
        },
        {
            id: "ecoute",
            title: "Écoute Active",
            category: "Communication",
            icon: "fa-ear-listen",
            description: "Le pouvoir de comprendre au-delà des mots prononcés",
            concept: "L'écoute active est une compétence fondamentale qui va au-delà de l'audition, impliquant une compréhension profonde et une véritable connexion avec l'interlocuteur.",
            points: {
                title1: "Techniques de l'Écoute Active",
                items1: [
                    "Maintenir un contact visuel et une posture d'ouverture",
                    "Reformuler les propos pour s'assurer de leur sens",
                    "Poser des questions ouvertes pour creuser le sujet",
                    "Accueillir le silence sans chercher à le combler immédiatement"
                ],
                title2: "Les Pièges à Éviter",
                items2: [
                    "Interrompre pour raconter sa propre expérience",
                    "Préparer sa réponse pendant que l'autre parle",
                    "Juger ou minimiser les émotions exprimées",
                    "Donner des conseils non sollicités prématurément"
                ]
            },
            conclusion: "L'écoute active désamorce les conflits, construit une confiance solide et améliore de manière spectaculaire les relations interpersonnelles.",
            quiz: [
                {
                    question: "Qu'est-ce que la reformulation dans l'écoute active ?",
                    options: [
                        "Répéter exactement le même mot avec colère",
                        "Redire les idées de l'autre avec ses propres mots pour valider la compréhension",
                        "Changer complètement de sujet de conversation"
                    ],
                    answer: 1
                },
                {
                    question: "Lequel de ces comportements nuit à l'écoute active ?",
                    options: [
                        "Poser des questions ouvertes",
                        "Préparer mentalement sa réponse pendant que l'autre s'exprime",
                        "Observer le langage non-verbal de l'interlocuteur"
                    ],
                    answer: 1
                }
            ]
        },
        {
            id: "leadership",
            title: "Leadership",
            category: "Leadership & Management",
            icon: "fa-flag",
            description: "L'art d'inspirer, de motiver et de guider une équipe vers un objectif commun",
            concept: "Le leadership efficace combine une vision stratégique inspirante, une intégrité à toute épreuve et une capacité innée à responsabiliser les autres.",
            points: {
                title1: "Qualités du Leader Moderne",
                items1: [
                    "Vision claire et capacité à la communiquer avec passion",
                    "Intégrité et alignement entre les paroles et les actes",
                    "Intelligence émotionnelle et empathie développée",
                    "Prise de décision courageuse et assumée"
                ],
                title2: "Manager vs Leader",
                items2: [
                    "Le Manager administre, le Leader innove",
                    "Le Manager s'appuie sur le contrôle, le Leader sur la confiance",
                    "Le Manager a des subordonnés, le Leader a des collaborateurs inspirés",
                    "Le Manager dit 'Allez-y', le Leader dit 'Allons-y'"
                ]
            },
            conclusion: "Le leadership transformationnel ne se contente pas de diriger ; il élève les collaborateurs en libérant leur plein potentiel.",
            quiz: [
                {
                    question: "Quelle est la différence fondamentale entre un manager classique et un leader ?",
                    options: [
                        "Le manager gère les processus et le contrôle, tandis que le leader inspire la vision et la confiance",
                        "Le leader est forcément le supérieur hiérarchique direct du manager",
                        "Il n'y a aucune différence, ce sont des synonymes"
                    ],
                    answer: 0
                },
                {
                    question: "Quel type de leadership vise à transformer et inspirer positivement les collaborateurs ?",
                    options: ["Le leadership autoritaire", "Le leadership transformationnel", "Le leadership passif-agressif"],
                    answer: 1
                }
            ]
        },
        {
            id: "conflict",
            title: "Résolution de Conflits",
            category: "Communication",
            icon: "fa-handshake",
            description: "Transformer les désaccords en opportunités de croissance et d'innovation",
            concept: "Les conflits sont inévitables mais sains s'ils sont gérés avec maturité. Ils permettent d'identifier les dysfonctionnements et de stimuler l'innovation.",
            points: {
                title1: "La Méthode de Résolution",
                items1: [
                    "1. Calmer les émotions et instaurer un climat sécurisant",
                    "2. Identifier les besoins réels derrière les positions rigides",
                    "3. Écouter activement le point de vue de chaque partie",
                    "4. Co-construire des solutions gagnant-gagnant (Win-Win)"
                ],
                title2: "Les Styles de Gestion (Thomas-Kilmann)",
                items2: [
                    "L'Évitement : Fuir le conflit (Perdant-Perdant)",
                    "L'Accommodement : Se sacrifier pour l'autre (Perdant-Gagnant)",
                    "Le Compromis : Chacun fait un pas (Gagnant partiel)",
                    "La Collaboration : Trouver une solution optimale (Gagnant-Gagnant)"
                ]
            },
            conclusion: "Savoir résoudre les conflits permet d'assainir le climat social et de renforcer la cohésion d'équipe face aux futurs défis.",
            quiz: [
                {
                    question: "Quelle approche de gestion des conflits recherche une solution où toutes les parties sont pleinement satisfaites ?",
                    options: ["L'évitement", "Le compromis", "La collaboration (Gagnant-Gagnant)"],
                    answer: 2
                },
                {
                    question: "Quelle est la première étape recommandée pour désamorcer un conflit ?",
                    options: [
                        "Crier plus fort pour imposer sa solution",
                        "Calmer les tensions émotionnelles et instaurer un climat d'écoute",
                        "Ignorer la personne en colère pendant plusieurs semaines"
                    ],
                    answer: 1
                }
            ]
        },
        {
            id: "presentation",
            title: "Présentation Efficace",
            category: "Efficacité Professionnelle",
            icon: "fa-chart-line",
            description: "Techniques pour concevoir et animer des présentations captivantes",
            concept: "Une présentation percutante repose sur une structure logique rigoureuse, un support visuel épuré et une communication verbale et non-verbal maîtrisée.",
            points: {
                title1: "La Règle d'Or de la Conception",
                items1: [
                    "Connaître son public et adapter son niveau de langage",
                    "Structurer en 3 parties claires : Intro impactante, Corps, Conclusion",
                    "Limiter le texte sur les diapositives (1 idée par slide)",
                    "Utiliser des visuels percutants (images, graphiques)"
                ],
                title2: "La Maîtrise de la Prise de Parole",
                items2: [
                    "Contrôler sa voix (débit, volume, intonation, silences)",
                    "Occuper l'espace et avoir une gestuelle ouverte",
                    "Maintenir le contact visuel avec tout l'auditoire",
                    "Gérer le stress par la respiration ventrale"
                ]
            },
            conclusion: "Captiver son public demande de la préparation et de l'authenticité pour transformer une simple transmission d'info en une expérience mémorable.",
            quiz: [
                {
                    question: "Quelle règle est recommandée lors de la conception de diapositives de présentation ?",
                    options: [
                        "Écrire des paragraphes entiers pour que le public lise tout",
                        "Limiter le texte et se concentrer sur un message ou un visuel fort par diapositive",
                        "Utiliser le maximum de couleurs vives et de polices différentes"
                    ],
                    answer: 1
                },
                {
                    question: "Comment un orateur peut-il utiliser au mieux sa voix pour maintenir l'attention ?",
                    options: [
                        "Parler sur un ton monocorde très rapide",
                        "Varier le débit, le volume, l'intonation et utiliser des silences stratégiques",
                        "Crier en continu pour être sûr d'être entendu"
                    ],
                    answer: 1
                }
            ]
        }
    ],
    forum: [
        {
            id: 1,
            title: "Comment enseigner l'écoute active à des étudiants en informatique ?",
            content: "Bonjour à tous, je cherche des exercices pratiques ou des jeux de rôle pour faire comprendre l'importance de l'écoute active à des étudiants qui ont tendance à sauter immédiatement sur leur code sans écouter le besoin du client. Des idées ?",
            authorName: "Pr. Kamal Alami",
            authorRole: "prof",
            category: "Pédagogie active",
            date: "2026-05-15T14:30:00Z",
            replies: [
                {
                    authorName: "Pr. Chaimae Razi",
                    authorRole: "prof",
                    content: "Bonjour Kamal ! J'utilise le jeu du 'téléphone arabe' mais version cahier des charges : un élève lit un besoin client court, le résume au suivant, et ainsi de suite. Au bout de 4 élèves, le codeur final produit quelque chose d'hilarant et de totalement hors-sujet. Cela leur montre immédiatement l'importance de reformuler et de poser des questions !",
                    date: "2026-05-15T16:15:00Z"
                },
                {
                    authorName: "Anas El Amri",
                    authorRole: "etudiant",
                    content: "Je confirme, en tant qu'étudiant, ce genre d'atelier nous marque beaucoup plus qu'un cours théorique. Le jeu du client difficile fonctionne aussi très bien !",
                    date: "2026-05-16T10:00:00Z"
                }
            ]
        },
        {
            id: 2,
            title: "Des astuces pour gérer son stress avant une présentation orale ?",
            content: "Je dois présenter mon projet de fin d'études devant un jury la semaine prochaine et je perds tous mes moyens à l'oral. Quelqu'un aurait-il des méthodes de respiration ou de préparation mentale à partager ?",
            authorName: "Yasmine Bennani",
            authorRole: "etudiant",
            category: "Gestion du stress",
            date: "2026-05-17T09:00:00Z",
            replies: [
                {
                    authorName: "Pr. Kamal Alami",
                    authorRole: "prof",
                    content: "Bonjour Yasmine, respire ! Je te conseille la 'respiration carrée' : inspire sur 4 secondes, bloque 4 secondes, expire 4 secondes, bloque 4 secondes. Fais cela pendant 5 minutes avant d'entrer. Et rappelle-toi, le jury n'est pas là pour te descendre, mais pour évaluer ton travail. Tu es l'experte de ton sujet !",
                    date: "2026-05-17T11:30:00Z"
                }
            ]
        }
    ]
};

const courseImages = {
    "droits": "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80",
    "communication": "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80",
    "competences": "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80",
    "assertivite": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    "resilience": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80",
    "qualites": "https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?auto=format&fit=crop&w=600&q=80",
    "gestion-equipe": "https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?auto=format&fit=crop&w=600&q=80",
    "reunion": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80",
    "ecoute": "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=600&q=80",
    "leadership": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80",
    "conflict": "https://images.unsplash.com/photo-1521791136064-7986c2959212?auto=format&fit=crop&w=600&q=80",
    "presentation": "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=600&q=80"
};

const defaultFeedbacks = [
    {
        authorName: "Dr. Youssef Alami",
        authorRole: "prof",
        avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
        comment: "Excellente structure pédagogique. Les concepts clés sont expliqués avec beaucoup de clarté.",
        date: "2026-05-15T10:00:00Z"
    },
    {
        authorName: "Anas Benziane",
        authorRole: "etudiant",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
        comment: "Une formation interactive fantastique ! J'ai adoré les exemples concrets et le quiz d'entraînement.",
        date: "2026-05-17T14:35:00Z"
    }
];

// Initialize DB file if it doesn't exist
function initDB() {
    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 4), 'utf8');
        console.log("Database initialized successfully at:", DB_PATH);
    }
}

// Read database
function readDB() {
    initDB();
    try {
        const fileContent = fs.readFileSync(DB_PATH, 'utf8');
        const parsed = JSON.parse(fileContent);
        
        // Ensure image and feedback fields exist dynamically
        let changed = false;
        if (parsed.courses && Array.isArray(parsed.courses)) {
            parsed.courses.forEach(course => {
                const targetImage = courseImages[course.id];
                if (targetImage && course.imageUrl !== targetImage) {
                    course.imageUrl = targetImage;
                    changed = true;
                }
                if (!course.feedback || !Array.isArray(course.feedback) || course.feedback.length === 0) {
                    course.feedback = [...defaultFeedbacks];
                    changed = true;
                }
            });
        }
        if (changed) {
            fs.writeFileSync(DB_PATH, JSON.stringify(parsed, null, 4), 'utf8');
        }
        return parsed;
    } catch (err) {
        console.error("Error reading database, resetting...", err);
        return initialData;
    }
}

// Write database
function writeDB(data) {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 4), 'utf8');
        return true;
    } catch (err) {
        console.error("Error writing to database:", err);
        return false;
    }
}

module.exports = {
    // User Queries
    getUsers: () => readDB().users,
    getUserByEmail: (email) => {
        const users = readDB().users;
        return users.find(u => u.email.toLowerCase() === email.toLowerCase());
    },
    getUserById: (id) => {
        const users = readDB().users;
        return users.find(u => u.id === id);
    },
    createUser: (userData) => {
        const data = readDB();
        const newUser = {
            id: Date.now(),
            nom: userData.nom,
            prenom: userData.prenom,
            email: userData.email,
            passwordHash: userData.passwordHash,
            role: userData.role || 'etudiant',
            specialization: userData.specialization || '',
            bio: userData.bio || 'Apprenant passionné chez EduSkills Academy.',
            avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
            enrolledCourses: [],
            progress: {},
            dateInscription: new Date().toISOString()
        };
        data.users.push(newUser);
        writeDB(data);
        return newUser;
    },
    updateUser: (userId, updatedFields) => {
        const data = readDB();
        const userIndex = data.users.findIndex(u => u.id === userId);
        if (userIndex === -1) return null;

        data.users[userIndex] = {
            ...data.users[userIndex],
            ...updatedFields
        };
        writeDB(data);
        return data.users[userIndex];
    },

    // Course Queries
    getCourses: () => readDB().courses,
    getCourseById: (id) => {
        const courses = readDB().courses;
        return courses.find(c => c.id === id);
    },
    createCourse: (courseData) => {
        const data = readDB();
        const newCourse = {
            id: courseData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            title: courseData.title,
            category: courseData.category || "Soft Skills",
            icon: courseData.icon || "fa-book",
            description: courseData.description,
            concept: courseData.concept,
            points: {
                title1: courseData.points.title1 || "Points clés 1",
                items1: courseData.points.items1 || [],
                title2: courseData.points.title2 || "Points clés 2",
                items2: courseData.points.items2 || []
            },
            conclusion: courseData.conclusion,
            quiz: courseData.quiz || []
        };
        data.courses.push(newCourse);
        writeDB(data);
        return newCourse;
    },

    // Course Enrollment & Progress
    enrollInCourse: (userId, courseId) => {
        const data = readDB();
        const user = data.users.find(u => u.id === userId);
        if (!user) return false;

        if (!user.enrolledCourses.includes(courseId)) {
            user.enrolledCourses.push(courseId);
            if (!user.progress[courseId]) {
                user.progress[courseId] = 0;
            }
            writeDB(data);
        }
        return user;
    },
    updateCourseProgress: (userId, courseId, percentage) => {
        const data = readDB();
        const user = data.users.find(u => u.id === userId);
        if (!user) return false;

        if (!user.enrolledCourses.includes(courseId)) {
            user.enrolledCourses.push(courseId);
        }
        user.progress[courseId] = Math.min(100, Math.max(0, percentage));
        writeDB(data);
        return user;
    },

    // Forum Queries
    getForumPosts: () => readDB().forum,
    createForumPost: (postData) => {
        const data = readDB();
        const newPost = {
            id: Date.now(),
            title: postData.title,
            content: postData.content,
            authorName: postData.authorName,
            authorRole: postData.authorRole || 'etudiant',
            category: postData.category || 'Général',
            date: new Date().toISOString(),
            replies: []
        };
        data.forum.unshift(newPost);
        writeDB(data);
        return newPost;
    },
    addForumReply: (postId, replyData) => {
        const data = readDB();
        const post = data.forum.find(p => p.id === parseInt(postId));
        if (!post) return null;

        const newReply = {
            authorName: replyData.authorName,
            authorRole: replyData.authorRole || 'etudiant',
            content: replyData.content,
            date: new Date().toISOString()
        };
        post.replies.push(newReply);
        writeDB(data);
        return post;
    },

    // Course Feedback Queries
    getCourseFeedback: (courseId) => {
        const course = readDB().courses.find(c => c.id === courseId);
        return course ? (course.feedback || []) : [];
    },
    addCourseFeedback: (courseId, feedbackData) => {
        const data = readDB();
        const course = data.courses.find(c => c.id === courseId);
        if (!course) return null;
        
        if (!course.feedback) {
            course.feedback = [];
        }
        
        const newFeedback = {
            authorName: feedbackData.authorName,
            authorRole: feedbackData.authorRole || 'etudiant',
            avatar: feedbackData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
            comment: feedbackData.comment,
            date: new Date().toISOString()
        };
        
        course.feedback.push(newFeedback);
        writeDB(data);
        return newFeedback;
    }
};
