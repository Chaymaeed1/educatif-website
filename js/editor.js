// Fonctions utilitaires pour l'éditeur
class EditorUtils {
    static formatText(command, value = null) {
        document.execCommand(command, false, value);
    }

    static insertImage(url) {
        if (url) {
            document.execCommand('insertImage', false, url);
            return true;
        }
        return false;
    }

    static insertLink(url, text = null) {
        if (url) {
            if (text) {
                const html = `<a href="${url}" target="_blank">${text}</a>`;
                document.execCommand('insertHTML', false, html);
            } else {
                document.execCommand('createLink', false, url);
            }
            return true;
        }
        return false;
    }

    static insertTable(rows, cols) {
        if (rows && cols) {
            let tableHTML = '<table border="1" style="border-collapse: collapse; width: 100%; margin: 15px 0;">';

            for (let i = 0; i < rows; i++) {
                tableHTML += '<tr>';
                for (let j = 0; j < cols; j++) {
                    tableHTML += `<td style="padding: 8px; border: 1px solid #ddd;">Cellule</td>`;
                }
                tableHTML += '</tr>';
            }

            tableHTML += '</table>';
            document.execCommand('insertHTML', false, tableHTML);
            return true;
        }
        return false;
    }

    static insertCode(code, language = '') {
        const codeHTML = `
            <div style="background-color: #f8f9fa; border-left: 4px solid var(--secondary-color); padding: 15px; margin: 15px 0; border-radius: var(--border-radius);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <span style="font-family: monospace; color: var(--text-light);">${language || 'Code'}</span>
                    <button class="copy-code-btn" style="background: none; border: none; color: var(--secondary-color); cursor: pointer; font-size: 0.9rem;">
                        <i class="fas fa-copy"></i> Copier
                    </button>
                </div>
                <pre style="margin: 0; white-space: pre-wrap; font-family: 'Courier New', monospace;">${code}</pre>
            </div>
        `;

        document.execCommand('insertHTML', false, codeHTML);

        // Ajouter l'événement de copie
        setTimeout(() => {
            const copyBtn = document.querySelector('.copy-code-btn:last-child');
            if (copyBtn) {
                copyBtn.addEventListener('click', function() {
                    const codeText = this.parentElement.nextElementSibling.textContent;
                    navigator.clipboard.writeText(codeText).then(() => {
                        showMessage('success', 'Code copié dans le presse-papier !');
                    });
                });
            }
        }, 100);

        return true;
    }

    static insertExercise(type, question, options = [], correctAnswer = null) {
            let exerciseHTML = '';

            if (type === 'quiz') {
                exerciseHTML = `
                <div class="exercise quiz-exercise" style="background-color: var(--yellow-light); border-radius: var(--border-radius); padding: 20px; margin: 20px 0; border-left: 4px solid var(--secondary-color);">
                    <h4 style="margin-bottom: 15px; color: var(--primary-color);">
                        <i class="fas fa-question-circle"></i> Question de quiz
                    </h4>
                    <p style="font-weight: 500; margin-bottom: 20px;">${question}</p>
                    
                    <div class="quiz-options" style="display: grid; gap: 10px;">
                        ${options.map((option, index) => `
                            <label style="display: flex; align-items: center; gap: 10px; padding: 10px; background-color: white; border-radius: var(--border-radius); cursor: pointer;">
                                <input type="radio" name="quiz-question" ${index === correctAnswer ? 'checked' : ''} disabled>
                                <span>${option}</span>
                            </label>
                        `).join('')}
                    </div>
                    
                    <div style="margin-top: 20px; padding-top: 15px; border-top: 1px dashed #ddd; font-size: 0.9rem; color: var(--text-light);">
                        <i class="fas fa-lightbulb"></i> Exercice interactif - Les étudiants verront les options de réponse
                    </div>
                </div>
            `;
        } else if (type === 'text') {
            exerciseHTML = `
                <div class="exercise text-exercise" style="background-color: #e8f4fc; border-radius: var(--border-radius); padding: 20px; margin: 20px 0; border-left: 4px solid #3498db;">
                    <h4 style="margin-bottom: 15px; color: var(--primary-color);">
                        <i class="fas fa-pen-alt"></i> Exercice de rédaction
                    </h4>
                    <p style="font-weight: 500; margin-bottom: 20px;">${question}</p>
                    
                    <div style="background-color: white; border: 1px dashed #ddd; border-radius: var(--border-radius); padding: 15px; min-height: 100px; margin-bottom: 15px;">
                        <i style="color: var(--text-light);">Zone de réponse pour l'étudiant...</i>
                    </div>
                    
                    <div style="font-size: 0.9rem; color: var(--text-light);">
                        <i class="fas fa-info-circle"></i> Les étudiants pourront écrire leur réponse dans cette zone
                    </div>
                </div>
            `;
        }
        
        document.execCommand('insertHTML', false, exerciseHTML);
        return true;
    }
    
    static insertSchema(schemaData) {
        const schemaHTML = `
            <div class="schema-container" style="margin: 25px 0; text-align: center;">
                <div style="background-color: white; border: 1px solid var(--editor-border); border-radius: var(--border-radius); padding: 25px; position: relative;">
                    <h4 style="margin-bottom: 20px; color: var(--primary-color);">
                        <i class="fas fa-project-diagram"></i> Schéma de communication
                    </h4>
                    
                    <div class="schema-diagram" style="display: inline-block; position: relative;">
                        <!-- Émetteur -->
                        <div style="position: absolute; left: 50px; top: 50px; width: 100px; height: 60px; background-color: var(--secondary-color); border-radius: var(--border-radius); display: flex; align-items: center; justify-content: center; color: var(--primary-color); font-weight: bold;">
                            Émetteur
                        </div>
                        
                        <!-- Flèche -->
                        <div style="position: absolute; left: 170px; top: 70px; width: 100px; height: 2px; background-color: var(--primary-color);"></div>
                        <div style="position: absolute; left: 260px; top: 65px; width: 0; height: 0; border-left: 10px solid var(--primary-color); border-top: 5px solid transparent; border-bottom: 5px solid transparent;"></div>
                        
                        <!-- Récepteur -->
                        <div style="position: absolute; left: 300px; top: 50px; width: 100px; height: 60px; background-color: #3498db; border-radius: var(--border-radius); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">
                            Récepteur
                        </div>
                        
                        <!-- Retour -->
                        <div style="position: absolute; left: 300px; top: 120px; width: 2px; height: 50px; background-color: var(--primary-color);"></div>
                        <div style="position: absolute; left: 295px; top: 165px; width: 10px; height: 0; border-top: 5px solid var(--primary-color); border-left: 5px solid transparent; border-right: 5px solid transparent;"></div>
                        
                        <div style="position: absolute; left: 170px; top: 170px; width: 100px; height: 2px; background-color: var(--primary-color); transform: rotate(180deg);"></div>
                        <div style="position: absolute; left: 170px; top: 165px; width: 0; height: 0; border-right: 10px solid var(--primary-color); border-top: 5px solid transparent; border-bottom: 5px solid transparent;"></div>
                        
                        <!-- Canvas pour le schéma (simplifié) -->
                        <svg width="400" height="200" style="opacity: 0.8;">
                            <!-- Ligne principale -->
                            <line x1="50" y1="100" x2="350" y2="100" stroke="var(--primary-color)" stroke-width="2"/>
                            <!-- Flèche principale -->
                            <polygon points="350,100 340,95 340,105" fill="var(--primary-color)"/>
                            <!-- Ligne de retour -->
                            <line x1="350" y1="100" x2="350" y2="150" stroke="var(--primary-color)" stroke-width="2"/>
                            <line x1="350" y1="150" x2="50" y2="150" stroke="var(--primary-color)" stroke-width="2"/>
                            <!-- Flèche de retour -->
                            <polygon points="50,150 60,145 60,155" fill="var(--primary-color)"/>
                        </svg>
                    </div>
                    
                    <div style="margin-top: 120px; font-size: 0.9rem; color: var(--text-light);">
                        <i class="fas fa-mouse-pointer"></i> Schéma interactif - Cliquez pour modifier
                    </div>
                </div>
            </div>
        `;
        
        document.execCommand('insertHTML', false, schemaHTML);
        return true;
    }
    
    static exportCourse(courseData, format = 'html') {
        let exportContent = '';
        
        if (format === 'html') {
            exportContent = `
                <!DOCTYPE html>
                <html lang="fr">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>${courseData.title}</title>
                    <style>
                        body {
                            font-family: 'Roboto', sans-serif;
                            line-height: 1.6;
                            color: #333;
                            max-width: 800px;
                            margin: 0 auto;
                            padding: 20px;
                        }
                        h1, h2, h3 {
                            color: #2c3e50;
                        }
                        .course-header {
                            background-color: #f8f9fa;
                            padding: 30px;
                            border-radius: 8px;
                            margin-bottom: 40px;
                            border-left: 4px solid #f1c40f;
                        }
                        .course-meta {
                            display: flex;
                            gap: 20px;
                            margin-top: 20px;
                            font-size: 0.9rem;
                            color: #7f8c8d;
                        }
                        .badge {
                            display: inline-block;
                            padding: 5px 10px;
                            border-radius: 20px;
                            font-size: 0.8rem;
                            font-weight: 500;
                        }
                        .badge-level {
                            background-color: rgba(241, 196, 15, 0.1);
                            color: #f1c40f;
                        }
                        img {
                            max-width: 100%;
                            height: auto;
                        }
                        table {
                            width: 100%;
                            border-collapse: collapse;
                            margin: 20px 0;
                        }
                        table, th, td {
                            border: 1px solid #ddd;
                        }
                        th, td {
                            padding: 10px;
                            text-align: left;
                        }
                    </style>
                </head>
                <body>
                    <div class="course-header">
                        <h1>${courseData.title}</h1>
                        <p>${courseData.description}</p>
                        <div class="course-meta">
                            <span class="badge badge-level">${courseData.level}</span>
                            <span><i class="far fa-clock"></i> ${courseData.duration} heures</span>
                            <span><i class="far fa-calendar"></i> ${new Date(courseData.publishedAt).toLocaleDateString('fr-FR')}</span>
                        </div>
                    </div>
                    
                    ${courseData.content}
                    
                    <footer style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #7f8c8d; font-size: 0.9rem;">
                        <p>© ${new Date().getFullYear()} JobInTech Éducation - Cours exporté le ${new Date().toLocaleDateString('fr-FR')}</p>
                    </footer>
                </body>
                </html>
            `;
        } else if (format === 'pdf') {
            // Pour une vraie implémentation PDF, utiliser une bibliothèque comme jsPDF
            exportContent = `Export PDF non disponible dans cette version.`;
        } else if (format === 'markdown') {
            // Conversion simple HTML vers Markdown
            exportContent = this.htmlToMarkdown(courseData.content);
            exportContent = `# ${courseData.title}\n\n${courseData.description}\n\n---\n\n${exportContent}`;
        }
        
        return exportContent;
    }
    
    static htmlToMarkdown(html) {
        // Conversion basique HTML vers Markdown
        let markdown = html
            .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n')
            .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n')
            .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n')
            .replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n')
            .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
            .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
            .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
            .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
            .replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*>/gi, '![$2]($1)')
            .replace(/<[^>]*>/g, '')
            .replace(/\n{3,}/g, '\n\n');
        
        return markdown;
    }
    
    static downloadFile(content, filename, type = 'text/plain') {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Exposer les utilitaires globalement
window.EditorUtils = EditorUtils;
window.Editor = EditorUtils; // Alias pour une utilisation plus simple