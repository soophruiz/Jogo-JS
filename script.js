// Dados das tecnologias por categoria
const technologies = {
    "programming-languages": [
        "JavaScript", "Python", "Java", "C#", "PHP", "Ruby", "Go", "Rust", 
        "Swift", "Kotlin", "TypeScript", "Scala", "Perl", "R", "Dart"
    ],
    "frameworks": [
        "React", "Angular", "Vue.js", "Django", "Flask", "Spring", "Laravel", 
        "Express.js", "Ruby on Rails", "ASP.NET", "Flutter", "React Native", 
        "Next.js", "Nuxt.js", "Svelte"
    ],
    "relational-db": [
        "MySQL", "PostgreSQL", "Oracle", "SQL Server", "SQLite", "MariaDB", 
        "Amazon RDS", "Google Cloud SQL", "Azure SQL Database", "IBM Db2", 
        "SAP HANA", "Firebird", "CockroachDB"
    ],
    "non-relational-db": [
        "MongoDB", "Redis", "Cassandra", "Couchbase", "DynamoDB", "Firebase", 
        "Neo4j", "Elasticsearch", "RavenDB", "Cosmos DB", "ArangoDB", 
        "InfluxDB", "CouchDB"
    ]
};

// Elementos do DOM
const currentLevelDisplay = document.getElementById('current-level');
const scoreDisplay = document.getElementById('score');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const technologiesContainer = document.getElementById('technologies');
const categories = document.querySelectorAll('.category');
const dropZones = document.querySelectorAll('.drop-zone');
const restartBtn = document.getElementById('restart-btn');
const backToMenuBtn = document.getElementById('back-to-menu');

// Variáveis do jogo
let score = 100;
let currentItems = [];
let correctAnswers = {};
let gameStarted = false;
let selectedLevel = 'easy';

// Sistema de Áudio
class SoundManager {
    constructor() {
        this.audioContext = null;
        this.init();
    }

    init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (error) {
            console.log('Web Audio API não suportada neste navegador');
        }
    }

    playCorrectSound() {
        this.playTone(523.25, 0.3, 'sine'); // Dó5
        setTimeout(() => {
            this.playTone(659.25, 0.3, 'sine'); // Mi5
        }, 150);
        setTimeout(() => {
            this.playTone(783.99, 0.5, 'sine'); // Sol5
        }, 300);
    }

    playWrongSound() {
        this.playTone(220, 0.2, 'sawtooth'); // Lá3
        setTimeout(() => {
            this.playTone(196, 0.4, 'sawtooth'); // Sol3
        }, 200);
        setTimeout(() => {
            this.playTone(174.61, 0.6, 'sawtooth'); // Fá3
        }, 400);
    }

    playTone(frequency, duration, type) {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = type;

        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    playGameStart() {
        this.playTone(523.25, 0.1, 'square');
        setTimeout(() => this.playTone(659.25, 0.1, 'square'), 100);
        setTimeout(() => this.playTone(783.99, 0.2, 'square'), 200);
        setTimeout(() => this.playTone(1046.50, 0.3, 'square'), 300);
    }

    playGameComplete() {
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
        notes.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, 0.2, 'sine');
            }, index * 150);
        });
    }
}

// Inicializar gerenciador de som
const soundManager = new SoundManager();

// Inicializar o jogo
function initGame() {
    // Obter nível selecionado
    selectedLevel = localStorage.getItem('selectedLevel') || 'easy';
    
    // Atualizar display do nível
    const levelNames = {
        'easy': 'Fácil',
        'medium': 'Médio', 
        'hard': 'Difícil'
    };
    currentLevelDisplay.textContent = levelNames[selectedLevel];
    
    // Resetar variáveis
    score = 100;
    scoreDisplay.textContent = score;
    currentItems = [];
    correctAnswers = {};
    gameStarted = true;
    
    // Limpar containers
    technologiesContainer.innerHTML = '';
    dropZones.forEach(zone => {
        zone.innerHTML = '';
        zone.classList.remove('correct', 'wrong');
    });

    // Remover classes de feedback das categorias
    categories.forEach(category => {
        category.classList.remove('correct', 'wrong');
    });
    
    // Determinar número de itens baseado na dificuldade
    let itemCount;
    switch(selectedLevel) {
        case 'easy':
            itemCount = 8;
            break;
        case 'medium':
            itemCount = 15;
            break;
        case 'hard':
            itemCount = 25;
            break;
    }
    
    // Selecionar tecnologias aleatórias
    const selectedItems = selectRandomTechnologies(itemCount);
    
    // Criar elementos arrastáveis
    selectedItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'technology-item';
        itemElement.textContent = item.name;
        itemElement.draggable = true;
        itemElement.dataset.id = item.id;
        itemElement.dataset.category = item.category;
        
        // Eventos de drag
        itemElement.addEventListener('dragstart', handleDragStart);
        itemElement.addEventListener('dragend', handleDragEnd);
        
        technologiesContainer.appendChild(itemElement);
    });
    
    // Configurar zonas de drop
    dropZones.forEach(zone => {
        zone.addEventListener('dragover', handleDragOver);
        zone.addEventListener('dragenter', handleDragEnter);
        zone.addEventListener('dragleave', handleDragLeave);
        zone.addEventListener('drop', handleDrop);
    });
    
    // Atualizar progresso
    updateProgress();

    // Tocar som de início do jogo
    setTimeout(() => {
        soundManager.playGameStart();
    }, 500);
}

function selectRandomTechnologies(count) {
    const allItems = [];
    
    // Combinar todas as tecnologias em um array
    Object.keys(technologies).forEach(category => {
        technologies[category].forEach(tech => {
            allItems.push({
                id: `${category}-${tech}`,
                name: tech,
                category: category
            });
        });
    });
    
    // Embaralhar e selecionar 'count' itens
    const shuffled = allItems.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

// Funções de drag and drop
function handleDragStart(e) {
    if (!gameStarted) return;
    
    e.dataTransfer.setData('text/plain', e.target.dataset.id);
    e.target.classList.add('dragging');
    
    // Destacar zonas de drop válidas
    dropZones.forEach(zone => {
        zone.classList.add('highlight');
    });
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    
    // Remover destaque das zonas de drop
    dropZones.forEach(zone => {
        zone.classList.remove('highlight');
    });
}

function handleDragOver(e) {
    if (!gameStarted) return;
    
    e.preventDefault();
}

function handleDragEnter(e) {
    if (!gameStarted) return;
    
    e.preventDefault();
    e.target.classList.add('highlight');
}

function handleDragLeave(e) {
    e.target.classList.remove('highlight');
}

function handleDrop(e) {
    if (!gameStarted) return;
    
    e.preventDefault();
    e.target.classList.remove('highlight');
    
    const id = e.dataTransfer.getData('text/plain');
    const draggedElement = document.querySelector(`[data-id="${id}"]`);
    const correctCategory = draggedElement.dataset.category;
    const dropZone = e.target.closest('.drop-zone');
    const categoryElement = dropZone.parentElement;
    const dropCategory = categoryElement.dataset.category;
    
    // Verificar se o item já foi colocado
    if (correctAnswers[id]) {
        return; // Item já foi classificado
    }
    
    // Clonar o elemento para a zona de drop (mantém o original)
    const clonedElement = draggedElement.cloneNode(true);
    clonedElement.classList.add('placed');
    clonedElement.draggable = false;
    
    // Adicionar à zona de drop
    dropZone.appendChild(clonedElement);
    
    // Marcar o elemento original como colocado
    draggedElement.classList.add('placed');
    draggedElement.draggable = false;
    
    // Remover classes de feedback anteriores
    categoryElement.classList.remove('correct', 'wrong');
    
    // Verificar se está correto
    if (correctCategory === dropCategory) {
        // RESPOSTA CORRETA - Quadrinho inteiro fica VERDE
        categoryElement.classList.add('correct');
        
        // Feedback sonoro
        soundManager.playCorrectSound();
        
        // Remover feedback após 2 segundos
        setTimeout(() => {
            categoryElement.classList.remove('correct');
        }, 2000);
        
    } else {
        // RESPOSTA INCORRETA - Quadrinho inteiro fica VERMELHO
        categoryElement.classList.add('wrong');
        
        // Penalizar pontuação
        score -= 5;
        scoreDisplay.textContent = score;
        
        // Feedback sonoro
        soundManager.playWrongSound();
        
        // Remover feedback após 2 segundos
        setTimeout(() => {
            categoryElement.classList.remove('wrong');
        }, 2000);
    }
    
    // Marcar como respondido
    correctAnswers[id] = (correctCategory === dropCategory);
    
    // Atualizar progresso
    updateProgress();
    

    checkGameCompletion();
}

function updateProgress() {
    const totalItems = document.querySelectorAll('.technology-item:not(.placed)').length;
    const totalItemsCount = document.querySelectorAll('.technology-item').length / 2; // Dividir por 2 porque temos clones
    const placedItems = Object.keys(correctAnswers).length;
    const progress = (placedItems / totalItemsCount) * 100;
    
    progressFill.style.width = `${progress}%`;
    progressText.textContent = `${placedItems}/${totalItemsCount}`;
}

function checkGameCompletion() {
    const totalItems = document.querySelectorAll('.technology-item').length / 2; // Dividir por 2 por causa dos clones
    const answeredItems = Object.keys(correctAnswers).length;
    
    if (answeredItems === totalItems) {
        gameStarted = false;
        
        const correctCount = Object.values(correctAnswers).filter(Boolean).length;
        const accuracy = Math.round((correctCount / totalItems) * 100);
        
        soundManager.playGameComplete();
        
        setTimeout(() => {
            Swal.fire({
                title: 'Parabéns!',
                html: `Você completou o desafio com <strong>${score}</strong> pontos!<br>
                       Acertou <strong>${correctCount}</strong> de <strong>${totalItems}</strong> tecnologias.<br>
                       Precisão: <strong>${accuracy}%</strong>`,
                icon: 'success',
                confirmButtonText: 'Jogar Novamente',
                background: '#ffffff',
                color: '#333',
                confirmButtonColor: '#ec407a',
                customClass: {
                    popup: 'swal-popup'
                }
            }).then(() => {
                initGame();
            });
        }, 1000);
    }
}

restartBtn.addEventListener('click', initGame);
backToMenuBtn.addEventListener('click', function() {
    window.location.href = 'index.html';
});

window.addEventListener('DOMContentLoaded', function() {
  
    document.addEventListener('click', function initAudio() {
        if (soundManager.audioContext && soundManager.audioContext.state === 'suspended') {
            soundManager.audioContext.resume();
        }
        document.removeEventListener('click', initAudio);
    });

    initGame();
});

const style = document.createElement('style');
style.textContent = `
    .swal-popup {
        border-radius: 20px;
        box-shadow: 0 20px 40px rgba(188, 57, 113, 0.4);
    }
`;
document.head.appendChild(style);

function createParticles() {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles';
    document.body.appendChild(particlesContainer);

    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        particle.style.left = Math.random() * 100 + 'vw';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (3 + Math.random() * 4) + 's';
        
        const size = 2 + Math.random() * 3;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        
        particlesContainer.appendChild(particle);
    }
}

createParticles();