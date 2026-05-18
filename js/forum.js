document.addEventListener('DOMContentLoaded', function() {
    // Elements DOM
    const threadContainer = document.getElementById('threadContainer');
    const forumSearch = document.getElementById('forumSearch');
    const newThreadBtn = document.getElementById('newThreadBtn');
    const newThreadModal = document.getElementById('newThreadModal');
    const closeNewThread = document.getElementById('closeNewThread');
    const cancelThreadBtn = document.getElementById('cancelThreadBtn');
    const submitThreadBtn = document.getElementById('submitThreadBtn');
    const filterChips = document.querySelectorAll('.filter-chip');

    // Thread Details Modal Elements
    const threadDetailsModal = document.getElementById('threadDetailsModal');
    const closeThreadDetails = document.getElementById('closeThreadDetails');
    const modalThreadTitle = document.getElementById('modalThreadTitle');
    const modalThreadAvatar = document.getElementById('modalThreadAvatar');
    const modalThreadAuthorName = document.getElementById('modalThreadAuthorName');
    const modalThreadAuthorRole = document.getElementById('modalThreadAuthorRole');
    const modalThreadDate = document.getElementById('modalThreadDate');
    const modalThreadMainTitle = document.getElementById('modalThreadMainTitle');
    const modalThreadContent = document.getElementById('modalThreadContent');
    const modalReplyCount = document.getElementById('modalReplyCount');
    const modalCommentsContainer = document.getElementById('modalCommentsContainer');
    const replyInput = document.getElementById('replyInput');
    const submitReplyBtn = document.getElementById('submitReplyBtn');

    // State Variables
    let allThreads = [];
    let currentCategory = 'all';
    let searchQuery = '';
    let selectedThread = null;
    let currentUser = null;

    // Initialize Forum
    function init() {
        // Fetch current user authentication
        fetch('/api/auth/me')
            .then(res => res.json())
            .then(data => {
                currentUser = data.user;
                if (!currentUser) {
                    newThreadBtn.innerHTML = `<i class="fas fa-sign-in-alt"></i> Connectez-vous pour participer`;
                }
                loadThreads();
            })
            .catch(err => {
                console.error("Error checking auth status:", err);
                loadThreads();
            });

        setupEventListeners();
    }

    // Load all threads from backend server
    function loadThreads() {
        fetch('/api/forum')
            .then(res => res.json())
            .then(threads => {
                allThreads = threads;
                renderThreads();
            })
            .catch(err => {
                console.error("Error loading forum threads:", err);
                threadContainer.innerHTML = `
                    <div style="text-align: center; padding: 40px; color: var(--danger-color);">
                        <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 15px;"></i>
                        <p>Impossible de charger les discussions du forum.</p>
                    </div>
                `;
            });
    }

    // Render threads to view grid based on category and search query
    function renderThreads() {
        const filtered = allThreads.filter(thread => {
            const matchesCategory = currentCategory === 'all' || thread.category === currentCategory;
            const matchesSearch = thread.title.toLowerCase().includes(searchQuery) || 
                                  thread.content.toLowerCase().includes(searchQuery) ||
                                  thread.authorName.toLowerCase().includes(searchQuery);
            return matchesCategory && matchesSearch;
        });

        if (filtered.length === 0) {
            threadContainer.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; background: white; border-radius: 12px; box-shadow: var(--shadow);">
                    <i class="fas fa-comments" style="font-size: 4rem; color: #ddd; margin-bottom: 20px;"></i>
                    <h3>Aucune discussion trouvée</h3>
                    <p style="color: var(--text-light); margin-top: 10px;">Soyez le premier à lancer une discussion dans cette catégorie !</p>
                </div>
            `;
            return;
        }

        threadContainer.innerHTML = filtered.map(thread => {
            const dateStr = new Date(thread.date).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            const repliesCount = thread.replies ? thread.replies.length : 0;
            const avatarChar = thread.authorName ? thread.authorName.charAt(0).toUpperCase() : 'U';
            const roleClass = thread.authorRole === 'prof' ? 'prof' : 'etudiant';
            const roleText = thread.authorRole === 'prof' ? 'Enseignant' : 'Étudiant';

            return `
                <div class="thread-card" data-id="${thread.id}">
                    <div class="thread-header">
                        <div class="author-badge">
                            <div class="author-avatar">${avatarChar}</div>
                            <div class="author-info">
                                <h4>${thread.authorName}</h4>
                                <span>${dateStr}</span>
                            </div>
                        </div>
                        <span class="role-tag ${roleClass}">${roleText}</span>
                    </div>
                    <div class="thread-body">
                        <h3>${thread.title}</h3>
                        <p>${thread.content.substring(0, 180)}${thread.content.length > 180 ? '...' : ''}</p>
                    </div>
                    <div class="thread-footer">
                        <span><i class="fas fa-folder-open"></i> ${thread.category || 'Général'}</span>
                        <div class="thread-stats">
                            <span><i class="fas fa-reply"></i> ${repliesCount} réponses</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Add event listeners to newly rendered cards
        document.querySelectorAll('.thread-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = parseInt(card.getAttribute('data-id'));
                openThreadDetails(id);
            });
        });
    }

    // Open Thread Details
    function openThreadDetails(id) {
        selectedThread = allThreads.find(t => t.id === id);
        if (!selectedThread) return;

        modalThreadAvatar.textContent = selectedThread.authorName.charAt(0).toUpperCase();
        modalThreadAuthorName.textContent = selectedThread.authorName;
        modalThreadAuthorRole.textContent = selectedThread.authorRole === 'prof' ? 'Enseignant' : 'Étudiant';
        modalThreadAuthorRole.className = `role-tag ${selectedThread.authorRole === 'prof' ? 'prof' : 'etudiant'}`;
        
        const dateStr = new Date(selectedThread.date).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        modalThreadDate.textContent = dateStr;
        modalThreadMainTitle.textContent = selectedThread.title;
        modalThreadContent.textContent = selectedThread.content;

        renderComments();

        threadDetailsModal.style.display = 'flex';
    }

    // Render Comments Timeline
    function renderComments() {
        const replies = selectedThread.replies || [];
        modalReplyCount.textContent = replies.length;

        if (replies.length === 0) {
            modalCommentsContainer.innerHTML = `
                <div style="text-align: center; padding: 30px; color: var(--text-light);">
                    <i class="far fa-comment-dots" style="font-size: 2.5rem; margin-bottom: 10px;"></i>
                    <p>Aucune réponse pour l'instant. Exprimez-vous !</p>
                </div>
            `;
            return;
        }

        modalCommentsContainer.innerHTML = replies.map(reply => {
            const replyDate = new Date(reply.date).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
            });
            const replyAvatar = reply.authorName ? reply.authorName.charAt(0).toUpperCase() : 'U';
            const roleClass = reply.authorRole === 'prof' ? 'prof' : 'etudiant';
            const roleText = reply.authorRole === 'prof' ? 'Enseignant' : 'Étudiant';

            return `
                <div class="comment-item">
                    <div class="comment-header">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <strong>${reply.authorName}</strong>
                            <span class="role-tag ${roleClass}" style="font-size:0.7rem; padding:1px 6px;">${roleText}</span>
                        </div>
                        <span>${replyDate}</span>
                    </div>
                    <div style="line-height: 1.5; color: var(--text-color); margin-top: 5px;">
                        ${reply.content}
                    </div>
                </div>
            `;
        }).join('');
    }

    // Submit Reply
    function submitReply() {
        if (!currentUser) {
            alert("Veuillez vous connecter pour ajouter des réponses !");
            window.location.href = 'login.html';
            return;
        }

        const content = replyInput.value.trim();
        if (!content) {
            alert("Le contenu de votre réponse est vide !");
            return;
        }

        submitReplyBtn.disabled = true;

        fetch(`/api/forum/${selectedThread.id}/replies`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ content })
        })
        .then(res => {
            if (!res.ok) throw new Error("Erreur d'envoi");
            return res.json();
        })
        .then(updatedPost => {
            // Find and update local list
            const index = allThreads.findIndex(t => t.id === updatedPost.id);
            if (index !== -1) {
                allThreads[index] = updatedPost;
                selectedThread = updatedPost;
            }

            replyInput.value = '';
            renderComments();
            renderThreads(); // Refresh reply counts in background grid
        })
        .catch(err => {
            console.error("Error submitting reply:", err);
            alert("Impossible de poster votre réponse sur le serveur.");
        })
        .finally(() => {
            submitReplyBtn.disabled = false;
        });
    }

    // Submit New Thread
    function submitNewThread() {
        if (!currentUser) {
            alert("Veuillez vous connecter pour publier une discussion !");
            window.location.href = 'login.html';
            return;
        }

        const title = document.getElementById('threadTitleInput').value.trim();
        const category = document.getElementById('threadCategorySelect').value;
        const content = document.getElementById('threadContentInput').value.trim();

        if (!title || !content) {
            alert("Veuillez remplir le titre et le contenu du message.");
            return;
        }

        submitThreadBtn.disabled = true;

        fetch('/api/forum', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, category, content })
        })
        .then(res => {
            if (!res.ok) throw new Error("Erreur de publication");
            return res.json();
        })
        .then(newPost => {
            allThreads.unshift(newPost);
            
            // Clear inputs
            document.getElementById('threadTitleInput').value = '';
            document.getElementById('threadContentInput').value = '';
            
            newThreadModal.style.display = 'none';
            renderThreads();
        })
        .catch(err => {
            console.error("Error posting new thread:", err);
            alert("Impossible de publier la discussion.");
        })
        .finally(() => {
            submitThreadBtn.disabled = false;
        });
    }

    // Setup DOM Listeners
    function setupEventListeners() {
        // Search filter input
        forumSearch.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase().trim();
            renderThreads();
        });

        // Category filter chips
        filterChips.forEach(chip => {
            chip.addEventListener('click', () => {
                filterChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                currentCategory = chip.getAttribute('data-category');
                renderThreads();
            });
        });

        // Thread creators modals
        newThreadBtn.addEventListener('click', () => {
            if (!currentUser) {
                alert("Veuillez vous connecter pour lancer une discussion.");
                window.location.href = 'login.html';
                return;
            }
            newThreadModal.style.display = 'flex';
        });

        closeNewThread.addEventListener('click', () => {
            newThreadModal.style.display = 'none';
        });

        cancelThreadBtn.addEventListener('click', () => {
            newThreadModal.style.display = 'none';
        });

        submitThreadBtn.addEventListener('click', submitNewThread);

        // Thread details modals
        closeThreadDetails.addEventListener('click', () => {
            threadDetailsModal.style.display = 'none';
            selectedThread = null;
        });

        submitReplyBtn.addEventListener('click', submitReply);

        // Click outside modal triggers dismissal
        window.addEventListener('click', (e) => {
            if (e.target === newThreadModal) {
                newThreadModal.style.display = 'none';
            }
            if (e.target === threadDetailsModal) {
                threadDetailsModal.style.display = 'none';
                selectedThread = null;
            }
        });
    }

    // Run forum
    init();
});
