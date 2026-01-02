class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matches = 0;
        this.moves = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.isLocked = false;
        this.difficulty = 'medium';
        
        this.emojis = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', 
                       '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
                       '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🐺', '🐗'];
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startNewGame();
    }

    setupEventListeners() {
        document.getElementById('newGameBtn').addEventListener('click', () => this.startNewGame());
        document.getElementById('playAgainBtn').addEventListener('click', () => this.startNewGame());
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.startNewGame();
        });
    }

    getDifficultyConfig() {
        const configs = {
            easy: { pairs: 8, cols: 4 },
            medium: { pairs: 8, cols: 4 },
            hard: { pairs: 12, cols: 6 }
        };
        return configs[this.difficulty];
    }

    startNewGame() {
        this.resetGame();
        const config = this.getDifficultyConfig();
        this.createCards(config.pairs);
        this.shuffleCards();
        this.renderBoard(config.cols);
        this.startTimer();
    }

    resetGame() {
        this.cards = [];
        this.flippedCards = [];
        this.matches = 0;
        this.moves = 0;
        this.timer = 0;
        this.isLocked = false;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        document.getElementById('moves').textContent = '0';
        document.getElementById('timer').textContent = '0:00';
        document.getElementById('matches').textContent = '0/8';
        document.getElementById('winModal').classList.remove('show');
    }

    createCards(pairCount) {
        const selectedEmojis = this.emojis.slice(0, pairCount);
        this.cards = [];
        
        selectedEmojis.forEach(emoji => {
            this.cards.push({ emoji, id: Math.random(), matched: false });
            this.cards.push({ emoji, id: Math.random(), matched: false });
        });
    }

    shuffleCards() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    renderBoard(cols) {
        const board = document.getElementById('gameBoard');
        board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        board.innerHTML = '';
        
        this.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.index = index;
            cardElement.innerHTML = '<div class="card-back"></div>';
            cardElement.addEventListener('click', () => this.flipCard(index));
            board.appendChild(cardElement);
        });

        const totalPairs = this.getDifficultyConfig().pairs;
        document.getElementById('matches').textContent = `0/${totalPairs}`;
    }

    flipCard(index) {
        const card = this.cards[index];
        const cardElement = document.querySelector(`[data-index="${index}"]`);
        
        if (this.isLocked || card.matched || cardElement.classList.contains('flipped')) {
            return;
        }

        cardElement.classList.add('flipped');
        cardElement.textContent = card.emoji;
        this.flippedCards.push({ index, card, element: cardElement });

        if (this.flippedCards.length === 2) {
            this.moves++;
            document.getElementById('moves').textContent = this.moves;
            this.checkMatch();
        }
    }

    checkMatch() {
        this.isLocked = true;
        const [first, second] = this.flippedCards;

        if (first.card.emoji === second.card.emoji) {
            setTimeout(() => {
                first.card.matched = true;
                second.card.matched = true;
                first.element.classList.add('matched');
                second.element.classList.add('matched');
                
                this.matches++;
                const totalPairs = this.getDifficultyConfig().pairs;
                document.getElementById('matches').textContent = `${this.matches}/${totalPairs}`;
                
                this.flippedCards = [];
                this.isLocked = false;

                if (this.matches === totalPairs) {
                    this.endGame();
                }
            }, 500);
        } else {
            setTimeout(() => {
                first.element.classList.remove('flipped');
                first.element.textContent = '';
                first.element.innerHTML = '<div class="card-back"></div>';
                second.element.classList.remove('flipped');
                second.element.textContent = '';
                second.element.innerHTML = '<div class="card-back"></div>';
                
                this.flippedCards = [];
                this.isLocked = false;
            }, 1000);
        }
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            const minutes = Math.floor(this.timer / 60);
            const seconds = this.timer % 60;
            document.getElementById('timer').textContent = 
                `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    endGame() {
        clearInterval(this.timerInterval);
        
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        document.getElementById('finalMoves').textContent = this.moves;
        document.getElementById('finalTime').textContent = timeString;
        document.getElementById('winModal').classList.add('show');
    }
}

// Инициализация игры при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});

