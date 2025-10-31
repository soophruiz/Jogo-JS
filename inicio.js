// Configuração da tela de boas-vindas
document.addEventListener('DOMContentLoaded', function() {
    const difficultyCards = document.querySelectorAll('.difficulty-card');
    const startBtn = document.getElementById('start-game-btn');
    let selectedLevel = 'easy';

    // Sistema de áudio simples para a tela inicial
    function playClickSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (error) {
            console.log('Áudio não disponível');
        }
    }

    function playHoverSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 600;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.05, audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.05);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.05);
        } catch (error) {
            console.log('Áudio não disponível');
        }
    }

    // Selecionar nível de dificuldade
    difficultyCards.forEach(card => {
        card.addEventListener('click', function() {
            // Remover seleção anterior
            difficultyCards.forEach(c => c.classList.remove('active'));
            
            // Selecionar novo card
            this.classList.add('active');
            selectedLevel = this.dataset.level;
            
            // Tocar som de clique
            playClickSound();
        });

        // Som de hover
        card.addEventListener('mouseenter', function() {
            if (!this.classList.contains('active')) {
                playHoverSound();
            }
        });
    });

    // Selecionar fácil por padrão
    difficultyCards[0].classList.add('active');

    // Som de hover no botão iniciar
    startBtn.addEventListener('mouseenter', function() {
        playHoverSound();
    });

    // Iniciar jogo
    startBtn.addEventListener('click', function() {
        // Tocar som de confirmação
        playClickSound();
        
        // Salvar nível selecionado e ir para a página do jogo
        setTimeout(() => {
            localStorage.setItem('selectedLevel', selectedLevel);
            window.location.href = 'game.html';
        }, 300);
    });

    // Criar partículas de fundo
    function createParticles() {
        const particlesContainer = document.createElement('div');
        particlesContainer.className = 'particles';
        document.body.appendChild(particlesContainer);

        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // Posição aleatória
            particle.style.left = Math.random() * 100 + 'vw';
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (3 + Math.random() * 4) + 's';
            
            // Tamanho aleatório
            const size = 2 + Math.random() * 3;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            
            particlesContainer.appendChild(particle);
        }
    }

    // Inicializar partículas
    createParticles();
});