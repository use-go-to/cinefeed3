document.addEventListener('DOMContentLoaded', () => {
    // ===== CONFIGURATION =====
    const CONFIG = {
        OMDB_API_KEY: "98e4893e",
        GOMOVIES_BASE: "https://gomovies.ms",
        PROXY: "https://api.allorigins.win/get?url=",
        MILLISECONDS_PER_DAY: 24 * 60 * 60 * 1000,
        START_DATE: new Date().setHours(0, 0, 0, 0) // Aujourd'hui
    };

    // ===== ÉTAT GLOBAL =====
    let state = {
        watchlist: JSON.parse(localStorage.getItem('cd_watchlist')) || [],
        config: JSON.parse(localStorage.getItem('cd_config')) || null,
        favorites: JSON.parse(localStorage.getItem('cd_favorites')) || [],
        discoveryFilms: [],
        matchedFilms: new Set(),
        currentMatchFilm: null,
        currentDiscoveryFilm: null,
        userStats: {
            likes: parseInt(localStorage.getItem('cd_likes')) || 0,
            dislikes: parseInt(localStorage.getItem('cd_dislikes')) || 0,
            favs: parseInt(localStorage.getItem('cd_favs')) || 0
        }
    };

    // ===== BASE DE DONNÉES DE DÉCOUVERTE =====
    const DISCOVERY_DB = [
        { Title: "Citizen Kane", Year: "1941", Director: "Orson Welles", Country: "USA", Mins: "119" },
        { Title: "Vertigo", Year: "1958", Director: "Alfred Hitchcock", Country: "USA", Mins: "128" },
        { Title: "2001: A Space Odyssey", Year: "1968", Director: "Stanley Kubrick", Country: "UK", Mins: "139" },
        { Title: "Tokyo Story", Year: "1953", Director: "Yasujirô Ozu", Country: "Japan", Mins: "136" },
        { Title: "Rules of the Game", Year: "1939", Director: "Jean Renoir", Country: "France", Mins: "106" },
        { Title: "The Searchers", Year: "1956", Director: "John Ford", Country: "USA", Mins: "119" },
        { Title: "8½", Year: "1963", Director: "Federico Fellini", Country: "Italy", Mins: "138" },
        { Title: "Singin' in the Rain", Year: "1952", Director: "Stanley Donen & Gene Kelly", Country: "USA", Mins: "102" },
        { Title: "Apocalypse Now", Year: "1979", Director: "Francis Ford Coppola", Country: "USA", Mins: "150" },
        { Title: "Taxi Driver", Year: "1976", Director: "Martin Scorsese", Country: "USA", Mins: "113" },
        { Title: "Persona", Year: "1966", Director: "Ingmar Bergman", Country: "Sweden", Mins: "83" },
        { Title: "Seven Samurai", Year: "1954", Director: "Akira Kurosawa", Country: "Japan", Mins: "207" },
        { Title: "The Godfather", Year: "1972", Director: "Francis Ford Coppola", Country: "USA", Mins: "175" },
        { Title: "Breathless", Year: "1960", Director: "Jean-Luc Godard", Country: "France", Mins: "89" },
        { Title: "Rashomon", Year: "1950", Director: "Akira Kurosawa", Country: "Japan", Mins: "88" }
    ];

    // ===== ÉLÉMENTS DOM =====
    const elements = {
        // Overlay de setup
        setupOverlay: document.getElementById('setup-overlay'),
        usernameInput: document.getElementById('username-input'),
        startBtn: document.getElementById('start-btn'),
        
        // Navigation
        navLogo: document.getElementById('nav-logo'),
        navTabs: document.querySelectorAll('.nav-tab'),
        settingsBtn: document.getElementById('settings-btn'),
        
        // Section Dose
        timerClock: document.getElementById('timer-clock'),
        doseProgress: document.getElementById('dose-progress'),
        currentUser: document.getElementById('current-user'),
        watchlistCount: document.getElementById('watchlist-count'),
        filmTitle: document.getElementById('film-title'),
        filmYear: document.getElementById('film-year'),
        filmDirector: document.getElementById('film-director'),
        filmDuration: document.getElementById('film-duration'),
        filmRating: document.getElementById('film-rating'),
        filmPlot: document.getElementById('film-plot'),
        filmGenres: document.getElementById('film-genres'),
        filmPoster: document.getElementById('film-poster'),
        streamingBtn: document.getElementById('streaming-btn'),
        letterboxdBtn: document.getElementById('letterboxd-btn'),
        
        // Section Match
        matchTitle: document.getElementById('match-title'),
        matchMeta: document.getElementById('match-meta'),
        matchDescription: document.getElementById('match-description'),
        matchPoster: document.getElementById('match-poster'),
        matchDislike: document.getElementById('match-dislike'),
        matchFavorite: document.getElementById('match-favorite'),
        matchLike: document.getElementById('match-like'),
        matchLikes: document.getElementById('match-likes'),
        matchDislikes: document.getElementById('match-dislikes'),
        matchFavs: document.getElementById('match-favs'),
        
        // Overlay match réussi
        matchSuccessOverlay: document.getElementById('match-success-overlay'),
        matchedMovieTitle: document.getElementById('matched-movie-title'),
        matchLoaderBar: document.getElementById('match-loader-bar'),
        matchStatusText: document.getElementById('match-status-text'),
        btnOpenGomovies: document.getElementById('btn-open-gomovies'),
        btnCloseMatch: document.getElementById('btn-close-match'),
        
        // Section Découverte
        discoveryTitle: document.getElementById('discovery-title'),
        discoveryYear: document.getElementById('discovery-year'),
        discoveryDirector: document.getElementById('discovery-director'),
        discoveryCountry: document.getElementById('discovery-country'),
        discoveryDuration: document.getElementById('discovery-duration'),
        discoveryRating: document.getElementById('discovery-rating'),
        discoveryRatingText: document.getElementById('discovery-rating-text'),
        discoveryPlot: document.getElementById('discovery-plot'),
        discoveryPoster: document.getElementById('discovery-poster'),
        discoveryWatch: document.getElementById('discovery-watch'),
        discoveryAddToWatchlist: document.getElementById('discovery-add-to-watchlist'),
        discoveryFunFact: document.getElementById('discovery-fun-fact'),
        refreshDiscovery: document.getElementById('refresh-discovery'),
        
        // Section Favoris
        favList: document.getElementById('fav-list'),
        totalFavorites: document.getElementById('total-favorites'),
        totalHours: document.getElementById('total-hours'),
        exportFavorites: document.getElementById('export-favorites'),
        favoritesInsights: document.getElementById('favorites-insights'),
        topGenre: document.getElementById('top-genre'),
        topDecade: document.getElementById('top-decade'),
        avgDuration: document.getElementById('avg-duration'),
        
        // Modal settings
        settingsModal: document.getElementById('settings-modal'),
        closeSettings: document.getElementById('close-settings'),
        settingsUsername: document.getElementById('settings-username'),
        exportData: document.getElementById('export-data'),
        resetData: document.getElementById('reset-data'),
        saveSettings: document.getElementById('save-settings'),
        
        // Toast
        toast: document.getElementById('toast'),
        toastMessage: document.querySelector('.toast-message'),
        toastIcon: document.querySelector('.toast-icon')
    };

    // ===== INITIALISATION =====
    function init() {
        if (!state.watchlist.length || !state.config) {
            showSetup();
        } else {
            showMainUI();
        }
        
        setupEventListeners();
    }

    // ===== PARSING DES DONNÉES CSV =====
    async function loadWatchlist(username) {
        const fileName = `watchlist_${username}.csv`;
        
        try {
            const response = await fetch(fileName);
            if (!response.ok) {
                throw new Error(`Fichier ${fileName} introuvable`);
            }
            
            const csvText = await response.text();
            return parseCSV(csvText);
        } catch (error) {
            console.error('Erreur chargement CSV:', error);
            showToast(`Fichier ${fileName} introuvable`, 'error');
            return [];
        }
    }

    function parseCSV(csvText) {
        const lines = csvText.trim().split('\n');
        if (lines.length <= 1) return [];
        
        // Chercher les indexes des colonnes
        const headers = lines[0].split(',').map(h => h.trim());
        const nameIndex = headers.findIndex(h => h.toLowerCase() === 'name');
        const yearIndex = headers.findIndex(h => h.toLowerCase() === 'year');
        const dateIndex = headers.findIndex(h => h.toLowerCase() === 'date');
        
        if (nameIndex === -1) {
            showToast('Format CSV invalide: colonne "Name" manquante', 'error');
            return [];
        }
        
        const films = [];
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            const values = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || [];
            const cleanedValues = values.map(v => v.replace(/^"|"$/g, '').trim());
            
            if (cleanedValues.length > Math.max(nameIndex, yearIndex, dateIndex)) {
                const film = {
                    Name: cleanedValues[nameIndex],
                    Year: yearIndex !== -1 ? cleanedValues[yearIndex] : '',
                    Date: dateIndex !== -1 ? cleanedValues[dateIndex] : ''
                };
                
                if (film.Name) {
                    films.push(film);
                }
            }
        }
        
        return films;
    }

    // ===== GESTION DE L'INTERFACE =====
    function showSetup() {
        elements.setupOverlay.classList.remove('hidden');
        elements.setupOverlay.classList.add('active');
        document.getElementById('main-content').classList.add('hidden');
    }

    function showMainUI() {
        elements.setupOverlay.classList.add('hidden');
        elements.setupOverlay.classList.remove('active');
        document.getElementById('main-content').classList.remove('hidden');
        
        updateDose();
        updateMatchStats();
        switchSection('dose-section');
        
        // Démarrer le timer
        setInterval(updateTimer, 1000);
        updateTimer();
    }

    function switchSection(sectionId) {
        // Cacher toutes les sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Désactiver tous les onglets
        elements.navTabs.forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Activer la section demandée
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            targetSection.style.display = 'block';
            
            // Activer l'onglet correspondant
            document.querySelector(`.nav-tab[data-section="${sectionId}"]`)?.classList.add('active');
        }
        
        // Actions spécifiques à chaque section
        if (sectionId === 'match-section') {
            nextMatch();
        } else if (sectionId === 'discovery-section') {
            nextDiscovery();
        } else if (sectionId === 'fav-section') {
            renderFavorites();
        }
    }

    // ===== SECTION DOSE =====
    async function updateDose() {
        if (!state.watchlist.length) {
            showToast('Aucun film dans votre watchlist', 'warning');
            return;
        }
        
        const start = new Date(state.config.startDate);
        const now = new Date();
        let count = 0;
        let d = new Date(start);
        
        // Compter les jours sélectionnés depuis la date de début
        while (d <= now) {
            if (state.config.days.includes(d.getDay())) count++;
            d.setDate(d.getDate() + 1);
        }
        
        // Sélectionner le film basé sur le compteur
        const filmIndex = (count > 0 ? count - 1 : 0) % state.watchlist.length;
        const film = state.watchlist[filmIndex];
        
        // Mettre à jour l'interface
        elements.currentUser.textContent = state.config.user || 'Invité';
        elements.watchlistCount.textContent = state.watchlist.length;
        elements.filmTitle.textContent = film.Name?.toUpperCase() || 'TITRE NON DISPONIBLE';
        
        // Récupérer les détails depuis OMDB
        try {
            const details = await fetchOMDBDetails(film.Name, film.Year);
            if (details) {
                updateFilmUI(details, film);
            } else {
                updateFilmUI(null, film);
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des détails:', error);
            updateFilmUI(null, film);
        }
        
        // Chercher le lien de streaming
        fetchStreamingLink(film.Name, film.Year).then(url => {
            elements.streamingBtn.disabled = false;
            elements.streamingBtn.innerHTML = '<i class="fas fa-play-circle"></i><span class="btn-text">REGARDER MAINTENANT</span>';
            elements.streamingBtn.onclick = () => window.open(url, '_blank');
        }).catch(() => {
            elements.streamingBtn.disabled = true;
            elements.streamingBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i><span class="btn-text">FLUX INDISPONIBLE</span>';
        });
    }

    function updateFilmUI(details, film) {
        // Poster
        if (details?.Poster && details.Poster !== "N/A") {
            elements.filmPoster.src = details.Poster;
            elements.filmPoster.alt = `Poster de ${film.Name}`;
        }
        
        // Métadonnées
        elements.filmYear.textContent = film.Year || details?.Year || '----';
        elements.filmDirector.innerHTML = `<i class="fas fa-user"></i> ${details?.Director || 'Réalisateur inconnu'}`;
        elements.filmDuration.innerHTML = `<i class="fas fa-clock"></i> ${details?.Runtime || '--'} min`;
        elements.filmRating.innerHTML = `<i class="fas fa-star"></i> ${details?.imdbRating || '--'}`;
        elements.filmPlot.textContent = details?.Plot || 'Aucun résumé disponible.';
        
        // Genres
        if (details?.Genre) {
            const genres = details.Genre.split(', ');
            elements.filmGenres.innerHTML = genres.map(genre => 
                `<span class="genre-tag">${genre}</span>`
            ).join('');
        }
        
        // Lien Letterboxd
        elements.letterboxdBtn.onclick = () => {
            window.open(getLetterboxdLink(film.Name, film.Year), '_blank');
        };
    }

    function updateTimer() {
        if (!state.config?.days?.length) return;
        
        const now = new Date();
        let target = new Date(now);
        target.setHours(0, 0, 0, 0);
        
        // Trouver le prochain jour sélectionné
        let daysToAdd = 1;
        while (daysToAdd <= 7) {
            target.setDate(target.getDate() + 1);
            if (state.config.days.includes(target.getDay())) break;
            daysToAdd++;
        }
        
        const diff = target - now;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0');
        const minutes = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
        const seconds = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
        
        if (elements.timerClock) {
            elements.timerClock.textContent = `${days > 0 ? `${days}j ` : ''}${hours}:${minutes}:${seconds}`;
        }
        
        // Mettre à jour la barre de progression
        if (elements.doseProgress) {
            const totalMsInDay = 24 * 60 * 60 * 1000;
            const msSinceMidnight = now - new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const progress = (msSinceMidnight / totalMsInDay) * 100;
            elements.doseProgress.style.width = `${progress}%`;
        }
    }

    // ===== SECTION MATCH =====
    async function nextMatch() {
        if (!state.watchlist.length) {
            showToast('Aucun film dans votre watchlist', 'warning');
            return;
        }
        
        // Filtrer les films non encore proposés
        const availableFilms = state.watchlist.filter((_, index) => !state.matchedFilms.has(index));
        
        if (availableFilms.length === 0) {
            // Réinitialiser la liste si tous les films ont été proposés
            state.matchedFilms.clear();
            availableFilms.push(...state.watchlist);
            showToast('Nouveau cycle de match commencé !', 'success');
        }
        
        const randomIndex = Math.floor(Math.random() * availableFilms.length);
        const film = availableFilms[randomIndex];
        const originalIndex = state.watchlist.findIndex(f => 
            f.Name === film.Name && f.Year === film.Year
        );
        
        state.matchedFilms.add(originalIndex);
        state.currentMatchFilm = film;
        
        // Mettre à jour l'interface
        elements.matchTitle.textContent = film.Name?.toUpperCase() || 'TITRE INCONNU';
        
        // Récupérer les détails depuis OMDB
        try {
            const details = await fetchOMDBDetails(film.Name, film.Year);
            if (details) {
                // Poster
                if (details.Poster && details.Poster !== "N/A") {
                    elements.matchPoster.src = details.Poster;
                }
                
                // Métadonnées
                const meta = [];
                if (film.Year) meta.push(`<span class="match-year">${film.Year}</span>`);
                if (details.Runtime) meta.push(`<span class="match-duration">${details.Runtime}</span>`);
                if (details.imdbRating) meta.push(`<span class="match-rating">★ ${details.imdbRating}</span>`);
                
                elements.matchMeta.innerHTML = meta.join('');
                
                // Description limitée
                let description = details.Plot || 'Description non disponible.';
                if (description.length > 150) {
                    description = description.substring(0, 150) + '...';
                }
                elements.matchDescription.textContent = description;
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des détails:', error);
        }
    }

    function updateMatchStats() {
        elements.matchLikes.textContent = state.userStats.likes;
        elements.matchDislikes.textContent = state.userStats.dislikes;
        elements.matchFavs.textContent = state.userStats.favs;
    }

    async function handleMatchLike() {
        if (!state.currentMatchFilm) return;
        
        state.userStats.likes++;
        localStorage.setItem('cd_likes', state.userStats.likes.toString());
        updateMatchStats();
        
        // Afficher l'overlay de match
        elements.matchedMovieTitle.textContent = state.currentMatchFilm.Name?.toUpperCase() || 'FILM';
        elements.matchSuccessOverlay.classList.remove('hidden');
        
        // Simuler la recherche de streaming
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress > 85) progress = 85;
            elements.matchLoaderBar.style.width = `${progress}%`;
            
            if (progress < 30) {
                elements.matchStatusText.textContent = "Analyse des serveurs...";
            } else if (progress < 60) {
                elements.matchStatusText.textContent = "Recherche des sources...";
            } else {
                elements.matchStatusText.textContent = "Optimisation du flux...";
            }
        }, 200);
        
        // Récupérer le lien de streaming
        try {
            const url = await fetchStreamingLink(state.currentMatchFilm.Name, state.currentMatchFilm.Year);
            
            clearInterval(interval);
            elements.matchLoaderBar.style.width = '100%';
            elements.matchStatusText.textContent = "Flux prêt !";
            
            setTimeout(() => {
                elements.btnOpenGomovies.classList.remove('hidden');
                elements.btnOpenGomovies.onclick = () => window.open(url, '_blank');
            }, 500);
        } catch (error) {
            clearInterval(interval);
            elements.matchStatusText.textContent = "Aucun flux disponible";
            showToast('Aucun flux disponible pour ce film', 'warning');
        }
    }

    function handleMatchDislike() {
        if (!state.currentMatchFilm) return;
        
        state.userStats.dislikes++;
        localStorage.setItem('cd_dislikes', state.userStats.dislikes.toString());
        updateMatchStats();
        
        nextMatch();
    }

    function handleMatchFavorite() {
        if (!state.currentMatchFilm) return;
        
        // Vérifier si le film n'est pas déjà en favoris
        const isAlreadyFavorite = state.favorites.some(f => 
            f.Name === state.currentMatchFilm.Name && 
            f.Year === state.currentMatchFilm.Year
        );
        
        if (!isAlreadyFavorite) {
            state.favorites.push(state.currentMatchFilm);
            localStorage.setItem('cd_favorites', JSON.stringify(state.favorites));
            
            state.userStats.favs = state.favorites.length;
            localStorage.setItem('cd_favs', state.userStats.favs.toString());
            updateMatchStats();
            
            showToast('Film ajouté aux favoris !', 'success');
        } else {
            showToast('Ce film est déjà dans vos favoris', 'info');
        }
        
        nextMatch();
    }

    // ===== SECTION DÉCOUVERTE =====
    function initializeDiscoveryDB() {
        // Filtrer les films de découverte qui ne sont pas dans la watchlist
        state.discoveryFilms = DISCOVERY_DB.filter(discoveryFilm => {
            return !state.watchlist.some(watchFilm => 
                watchFilm.Name === discoveryFilm.Title && 
                watchFilm.Year === discoveryFilm.Year
            );
        });
    }

    async function nextDiscovery() {
        if (state.discoveryFilms.length === 0) {
            initializeDiscoveryDB();
        }
        
        if (state.discoveryFilms.length === 0) {
            showToast('Aucun film disponible pour la découverte', 'warning');
            return;
        }
        
        const randomIndex = Math.floor(Math.random() * state.discoveryFilms.length);
        const film = state.discoveryFilms[randomIndex];
        state.currentDiscoveryFilm = film;
        
        // Mettre à jour l'interface
        elements.discoveryTitle.textContent = film.Title || 'Titre inconnu';
        elements.discoveryYear.textContent = film.Year || '----';
        elements.discoveryDirector.textContent = film.Director || '---';
        elements.discoveryCountry.textContent = film.Country || '---';
        elements.discoveryDuration.textContent = `${film.Mins || '--'} min`;
        
        // Récupérer les détails depuis OMDB
        try {
            const details = await fetchOMDBDetails(film.Title, film.Year);
            if (details) {
                // Poster
                if (details.Poster && details.Poster !== "N/A") {
                    elements.discoveryPoster.src = details.Poster;
                }
                
                // Note
                if (details.imdbRating) {
                    const rating = parseFloat(details.imdbRating);
                    elements.discoveryRatingText.textContent = `${rating}/10`;
                    
                    // Générer les étoiles
                    const stars = Math.round(rating / 2);
                    let starsHTML = '';
                    for (let i = 1; i <= 5; i++) {
                        if (i <= stars) {
                            starsHTML += '<i class="fas fa-star"></i>';
                        } else if (i === stars + 0.5) {
                            starsHTML += '<i class="fas fa-star-half-alt"></i>';
                        } else {
                            starsHTML += '<i class="far fa-star"></i>';
                        }
                    }
                    elements.discoveryRating.innerHTML = starsHTML;
                }
                
                // Description
                elements.discoveryPlot.textContent = details.Plot || 'Aucune description disponible.';
                
                // Fait intéressant
                const funFacts = [
                    `Ce film a été réalisé en ${film.Year || 'une année inconnue'}.`,
                    `Réalisé par ${film.Director || 'un réalisateur de renom'}.`,
                    `Considéré comme un classique du cinéma ${film.Country || 'mondial'}.`,
                    `Durée: ${film.Mins || 'une durée inconnue'} minutes.`
                ];
                
                const randomFact = funFacts[Math.floor(Math.random() * funFacts.length)];
                elements.discoveryFunFact.querySelector('span').textContent = randomFact;
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des détails:', error);
        }
        
        // Configurer les boutons
        elements.discoveryWatch.onclick = async () => {
            try {
                const url = await fetchStreamingLink(film.Title, film.Year);
                window.open(url, '_blank');
            } catch (error) {
                showToast('Impossible de trouver un flux pour ce film', 'error');
            }
        };
        
        elements.discoveryAddToWatchlist.onclick = () => {
            if (!state.watchlist.some(f => f.Name === film.Title && f.Year === film.Year)) {
                state.watchlist.push({
                    Name: film.Title,
                    Year: film.Year,
                    Date: new Date().toISOString().split('T')[0]
                });
                localStorage.setItem('cd_watchlist', JSON.stringify(state.watchlist));
                showToast('Film ajouté à votre watchlist !', 'success');
                
                // Retirer de la liste de découverte
                state.discoveryFilms = state.discoveryFilms.filter(f => 
                    !(f.Title === film.Title && f.Year === film.Year)
                );
            } else {
                showToast('Ce film est déjà dans votre watchlist', 'info');
            }
        };
    }

    // ===== SECTION FAVORIS =====
    function renderFavorites() {
        if (!state.favorites.length) {
            elements.favList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-star"></i>
                    </div>
                    <h3>Aucun favoris</h3>
                    <p>Ajoutez des films à vos favoris en utilisant le mode Match ou Découverte</p>
                </div>
            `;
            elements.favoritesInsights.classList.add('hidden');
            return;
        }
        
        // Afficher les statistiques
        updateFavoritesInsights();
        
        // Afficher les favoris
        elements.favList.innerHTML = state.favorites.map((film, index) => {
            const year = film.Year || '----';
            
            return `
                <div class="favorite-item" data-index="${index}">
                    <div class="favorite-poster">
                        <img src="https://via.placeholder.com/300x450/1a1a1a/ffffff?text=POSTER" 
                             alt="${film.Name}" 
                             class="favorite-poster-img"
                             onerror="this.src='https://via.placeholder.com/300x450/1a1a1a/ffffff?text=POSTER'">
                        <div class="favorite-overlay">
                            <button class="action-btn primary-btn watch-fav" data-index="${index}">
                                <i class="fas fa-play"></i> Regarder
                            </button>
                            <button class="action-btn outline-btn letterboxd-fav" data-index="${index}">
                                <i class="fas fa-external-link-alt"></i> Letterboxd
                            </button>
                        </div>
                        <button class="remove-favorite" data-index="${index}" title="Supprimer des favoris">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="favorite-content">
                        <h3 class="favorite-title">${film.Name || 'Titre inconnu'}</h3>
                        <div class="favorite-meta">
                            <span class="favorite-year">${year}</span>
                            <span class="favorite-rating">
                                <i class="fas fa-star"></i> --
                            </span>
                        </div>
                        <div class="favorite-genres">
                            <span class="favorite-genre">Chargement...</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Mettre à jour les statistiques globales
        elements.totalFavorites.textContent = `${state.favorites.length} film${state.favorites.length > 1 ? 's' : ''}`;
        
        // Calculer le total d'heures (approximatif)
        const totalMinutes = state.favorites.reduce((total, film) => {
            return total + 120; // Approximation de 120 minutes par film
        }, 0);
        const totalHours = Math.round(totalMinutes / 60);
        elements.totalHours.textContent = `${totalHours} heure${totalHours > 1 ? 's' : ''}`;
        
        // Ajouter les événements
        setTimeout(() => {
            document.querySelectorAll('.remove-favorite').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = parseInt(btn.dataset.index);
                    removeFavorite(index);
                });
            });
            
            document.querySelectorAll('.watch-fav').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const index = parseInt(btn.dataset.index);
                    const film = state.favorites[index];
                    try {
                        const url = await fetchStreamingLink(film.Name, film.Year);
                        window.open(url, '_blank');
                    } catch (error) {
                        showToast('Impossible de trouver un flux pour ce film', 'error');
                    }
                });
            });
            
            document.querySelectorAll('.letterboxd-fav').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const index = parseInt(btn.dataset.index);
                    const film = state.favorites[index];
                    window.open(getLetterboxdLink(film.Name, film.Year), '_blank');
                });
            });
            
            // Charger les posters et détails
            loadFavoritesDetails();
        }, 100);
    }

    function updateFavoritesInsights() {
        if (!state.favorites.length) {
            elements.favoritesInsights.classList.add('hidden');
            return;
        }
        
        elements.favoritesInsights.classList.remove('hidden');
        
        // Analyser les décennies
        const decadeCount = {};
        let totalDuration = 0;
        
        state.favorites.forEach(film => {
            // Décennie
            if (film.Year) {
                const year = parseInt(film.Year);
                if (!isNaN(year)) {
                    const decade = Math.floor(year / 10) * 10;
                    decadeCount[decade] = (decadeCount[decade] || 0) + 1;
                }
            }
            
            // Durée (approximation)
            totalDuration += 120;
        });
        
        // Trouver la décennie la plus fréquente
        const topDecade = Object.entries(decadeCount).sort((a, b) => b[1] - a[1])[0];
        
        // Mettre à jour l'interface
        elements.topDecade.textContent = topDecade ? `${topDecade[0]}s` : '--';
        elements.avgDuration.textContent = `${Math.round(totalDuration / state.favorites.length)} min`;
        elements.topGenre.textContent = '--';
    }

    async function loadFavoritesDetails() {
        for (let i = 0; i < state.favorites.length; i++) {
            const film = state.favorites[i];
            try {
                const details = await fetchOMDBDetails(film.Name, film.Year);
                if (details) {
                    // Mettre à jour le poster
                    const posterImg = document.querySelector(`.favorite-item[data-index="${i}"] .favorite-poster-img`);
                    if (posterImg && details.Poster && details.Poster !== "N/A") {
                        posterImg.src = details.Poster;
                    }
                    
                    // Mettre à jour les genres
                    const genreContainer = document.querySelector(`.favorite-item[data-index="${i}"] .favorite-genres`);
                    if (genreContainer && details.Genre) {
                        const genres = details.Genre.split(', ').slice(0, 2);
                        genreContainer.innerHTML = genres.map(genre => 
                            `<span class="favorite-genre">${genre}</span>`
                        ).join('');
                    }
                    
                    // Mettre à jour la note
                    const ratingElement = document.querySelector(`.favorite-item[data-index="${i}"] .favorite-rating`);
                    if (ratingElement && details.imdbRating) {
                        ratingElement.innerHTML = `<i class="fas fa-star"></i> ${details.imdbRating}`;
                    }
                }
            } catch (error) {
                console.error(`Erreur lors du chargement des détails pour ${film.Name}:`, error);
            }
        }
    }

    function removeFavorite(index) {
        if (index >= 0 && index < state.favorites.length) {
            state.favorites.splice(index, 1);
            localStorage.setItem('cd_favorites', JSON.stringify(state.favorites));
            
            state.userStats.favs = state.favorites.length;
            localStorage.setItem('cd_favs', state.userStats.favs.toString());
            updateMatchStats();
            
            renderFavorites();
            showToast('Film retiré des favoris', 'success');
        }
    }

    // ===== FONCTIONS UTILITAIRES =====
    async function fetchOMDBDetails(title, year) {
        if (!title) return null;
        
        const cleanTitle = title.replace(/,\s*(The|A|An)$/i, '');
        const url = `https://www.omdbapi.com/?t=${encodeURIComponent(cleanTitle)}&y=${year || ''}&apikey=${CONFIG.OMDB_API_KEY}`;
        
        try {
            const response = await fetch(url);
            const data = await response.json();
            return data.Response === "True" ? data : null;
        } catch (error) {
            console.error("Erreur API OMDB:", error);
            return null;
        }
    }

    async function fetchStreamingLink(title, year) {
        if (!title) return `${CONFIG.GOMOVIES_BASE}/search/${encodeURIComponent(title)}`;
        
        const slug = title.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s]/g, '')
            .trim()
            .replace(/\s+/g, '-');
        
        const searchUrl = `${CONFIG.GOMOVIES_BASE}/search/${slug}`;
        
        try {
            const response = await fetch(`${CONFIG.PROXY}${encodeURIComponent(searchUrl)}`);
            const data = await response.json();
            
            // Chercher un pattern de lien de film
            const regex = new RegExp(`/movie/watch-${slug}-hd-online-free-[0-9]+`, 'i');
            const match = data.contents.match(regex);
            
            return match ? CONFIG.GOMOVIES_BASE + match[0] : searchUrl;
        } catch (error) {
            console.error('Erreur lors de la recherche du flux:', error);
            return searchUrl;
        }
    }

    function getLetterboxdLink(title, year) {
        if (!title) return 'https://letterboxd.com';
        
        const slug = title.toLowerCase()
            .normalize('NFD')
            .replace(/[^a-z0-9\s]/g, '')
            .trim()
            .replace(/\s+/g, '-');
        
        return `https://letterboxd.com/search/${slug}${year ? '-' + year : ''}/`;
    }

    function showToast(message, type = 'info') {
        elements.toast.className = `toast ${type}`;
        elements.toastMessage.textContent = message;
        
        // Définir l'icône selon le type
        let icon = 'ℹ️';
        switch (type) {
            case 'success': icon = '✓'; break;
            case 'error': icon = '✗'; break;
            case 'warning': icon = '⚠️'; break;
        }
        elements.toastIcon.textContent = icon;
        
        elements.toast.classList.remove('hidden');
        
        // Masquer automatiquement après 3 secondes
        setTimeout(() => {
            elements.toast.classList.add('hidden');
        }, 3000);
    }

    // ===== GESTION DES ÉVÉNEMENTS =====
    function setupEventListeners() {
        // Setup
        elements.startBtn.addEventListener('click', handleSetup);
        
        // Navigation
        elements.navLogo.addEventListener('click', () => switchSection('dose-section'));
        elements.navTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const sectionId = tab.dataset.section;
                switchSection(sectionId);
            });
        });
        
        elements.settingsBtn.addEventListener('click', () => {
            elements.settingsModal.classList.remove('hidden');
            elements.settingsUsername.value = state.config?.user || '';
        });
        
        elements.closeSettings.addEventListener('click', () => {
            elements.settingsModal.classList.add('hidden');
        });
        
        // Match
        elements.matchLike.addEventListener('click', handleMatchLike);
        elements.matchDislike.addEventListener('click', handleMatchDislike);
        elements.matchFavorite.addEventListener('click', handleMatchFavorite);
        elements.btnCloseMatch.addEventListener('click', () => {
            elements.matchSuccessOverlay.classList.add('hidden');
            elements.btnOpenGomovies.classList.add('hidden');
            nextMatch();
        });
        
        // Découverte
        elements.refreshDiscovery.addEventListener('click', nextDiscovery);
        
        // Favoris
        elements.exportFavorites.addEventListener('click', exportFavorites);
        
        // Settings
        elements.saveSettings.addEventListener('click', saveSettings);
        elements.resetData.addEventListener('click', resetData);
        elements.exportData.addEventListener('click', exportData);
        
        // Fermer les modals en cliquant à l'extérieur
        window.addEventListener('click', (e) => {
            if (e.target === elements.settingsModal) {
                elements.settingsModal.classList.add('hidden');
            }
            if (e.target === elements.matchSuccessOverlay) {
                elements.matchSuccessOverlay.classList.add('hidden');
                elements.btnOpenGomovies.classList.add('hidden');
            }
        });
    }

    async function handleSetup() {
        const username = elements.usernameInput.value.trim();
        const days = Array.from(document.querySelectorAll('.day-option input:checked'))
            .map(el => parseInt(el.value));
        
        if (!username) {
            showToast('Veuillez entrer votre pseudo Letterboxd', 'warning');
            return;
        }
        
        if (days.length === 0) {
            showToast('Veuillez sélectionner au moins un jour', 'warning');
            return;
        }
        
        showToast('Importation de votre watchlist...', 'info');
        
        // Charger la watchlist depuis le fichier CSV
        const watchlist = await loadWatchlist(username);
        
        if (watchlist.length === 0) {
            showToast('Aucun film trouvé dans votre watchlist', 'error');
            return;
        }
        
        state.watchlist = watchlist;
        state.config = {
            startDate: CONFIG.START_DATE,
            days: days,
            user: username
        };
        
        localStorage.setItem('cd_watchlist', JSON.stringify(state.watchlist));
        localStorage.setItem('cd_config', JSON.stringify(state.config));
        
        // Initialiser la base de découverte
        initializeDiscoveryDB();
        
        showMainUI();
        showToast(`Watchlist chargée: ${watchlist.length} films`, 'success');
    }

    function saveSettings() {
        const username = elements.settingsUsername.value.trim();
        if (username && state.config) {
            state.config.user = username;
            localStorage.setItem('cd_config', JSON.stringify(state.config));
            showToast('Paramètres enregistrés', 'success');
        }
        
        elements.settingsModal.classList.add('hidden');
    }

    function resetData() {
        if (confirm("Êtes-vous sûr de vouloir réinitialiser toutes vos données ? Cette action est irréversible.")) {
            localStorage.clear();
            state = {
                watchlist: [],
                config: null,
                favorites: [],
                discoveryFilms: [],
                matchedFilms: new Set(),
                currentMatchFilm: null,
                currentDiscoveryFilm: null,
                userStats: { likes: 0, dislikes: 0, favs: 0 }
            };
            
            showSetup();
            showToast('Données réinitialisées', 'success');
        }
    }

    function exportData() {
        const data = {
            watchlist: state.watchlist,
            favorites: state.favorites,
            config: state.config,
            stats: state.userStats
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `cinefeed-data-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        showToast('Données exportées', 'success');
    }

    function exportFavorites() {
        if (!state.favorites.length) {
            showToast('Aucun favoris à exporter', 'warning');
            return;
        }
        
        const csvContent = "data:text/csv;charset=utf-8," 
            + ["Name,Year,Date"].concat(
                state.favorites.map(f => `"${f.Name}","${f.Year || ''}","${f.Date || ''}"`)
            ).join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `cinefeed-favorites-${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showToast('Favoris exportés', 'success');
    }

    // ===== DÉMARRAGE =====
    init();
});