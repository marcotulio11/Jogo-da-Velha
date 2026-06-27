let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let difficulty = 'easy';
let gameMode = 'pvp';
let scores = { X: 0, O: 0, draw: 0 };
let nextStarter = 'X';

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

const statusDisplay = document.getElementById('status');
const cells = document.querySelectorAll('.cell');
const resetBtn = document.getElementById('resetBtn');
const resetScoreBtn = document.getElementById('resetScoreBtn');
const difficultySelect = document.getElementById('difficulty');
const difficultyContainer = document.getElementById('difficultyContainer');
const modeBtns = document.querySelectorAll('.mode-btn');
const scoreXDisplay = document.getElementById('scoreX');
const scoreODisplay = document.getElementById('scoreO');
const scoreDrawDisplay = document.getElementById('scoreDraw');

function initializeGame() {
    loadScores();
    updateScoreDisplay();
    setupEventListeners();
    toggleDifficultySelector();
    resetGame();
}

function setupEventListeners() {
    difficultySelect.addEventListener('change', () => {
        difficulty = difficultySelect.value;
        resetGame();
    });

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameMode = btn.getAttribute('data-mode');
            toggleDifficultySelector();
            nextStarter = 'X';
            resetGame();
        });
    });

    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });

    resetBtn.addEventListener('click', resetGame);
    resetScoreBtn.addEventListener('click', resetScores);
}

function toggleDifficultySelector() {
    difficultyContainer.style.display = gameMode === 'pvc' ? 'block' : 'none';
}

function handleCellClick(e) {
    const index = e.target.getAttribute('data-index');
    
    if (board[index] !== '' || !gameActive) {
        return;
    }
    
    if (gameMode === 'pvc' && currentPlayer === 'O') {
        return;
    }
    
    makeMove(index, currentPlayer);
}

function makeMove(index, player) {
    board[index] = player;
    updateCell(index);
    
    if (checkWin(player)) {
        endGame(player);
        return;
    }
    
    if (checkDraw()) {
        endGame('draw');
        return;
    }
    
    currentPlayer = player === 'X' ? 'O' : 'X';
    updateStatus();
    
    if (gameMode === 'pvc' && currentPlayer === 'O' && gameActive) {
        setTimeout(() => {
            aiMove();
        }, 500);
    }
}

function updateCell(index) {
    const cell = cells[index];
    cell.textContent = board[index];
    cell.classList.add('filled', board[index].toLowerCase());
}

function updateStatus() {
    if (gameMode === 'pvp') {
        statusDisplay.textContent = `Vez do Jogador ${currentPlayer}`;
    } else {
        if (currentPlayer === 'X') {
            statusDisplay.textContent = 'Sua vez (X)';
        } else {
            statusDisplay.textContent = 'Vez da Máquina (O)';
        }
    }
}

function checkWin(player) {
    return winningConditions.some(condition => {
        return condition.every(index => board[index] === player);
    });
}

function checkDraw() {
    return board.every(cell => cell !== '');
}

function endGame(result) {
    gameActive = false;
    
    if (result === 'draw') {
        statusDisplay.textContent = 'Empate!';
        scores.draw++;
    } else {
        statusDisplay.textContent = `Jogador ${result} venceu!`;
        scores[result]++;
        highlightWinner(result);
    }
    
    saveScores();
    updateScoreDisplay();
}

function highlightWinner(winner) {
    winningConditions.forEach(condition => {
        if (condition.every(index => board[index] === winner)) {
            condition.forEach(index => {
                cells[index].classList.add('winner');
            });
        }
    });
}

function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = nextStarter;
    gameActive = true;
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('filled', 'x', 'o', 'winner');
    });
    
    updateStatus();
    
    nextStarter = nextStarter === 'X' ? 'O' : 'X';
    
    if (gameMode === 'pvc' && currentPlayer === 'O') {
        setTimeout(() => {
            aiMove();
        }, 500);
    }
}

function saveScores() {
    localStorage.setItem('ticTacToeScores', JSON.stringify(scores));
}

function loadScores() {
    const saved = localStorage.getItem('ticTacToeScores');
    if (saved) {
        scores = JSON.parse(saved);
    }
}

function updateScoreDisplay() {
    scoreXDisplay.textContent = scores.X;
    scoreODisplay.textContent = scores.O;
    scoreDrawDisplay.textContent = scores.draw;
}

function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    saveScores();
    updateScoreDisplay();
}

function aiMove() {
    let move;
    
    switch (difficulty) {
        case 'easy':
            move = getEasyMove();
            break;
        case 'medium':
            move = getMediumMove();
            break;
        case 'hard':
            move = getHardMove();
            break;
    }
    
    if (move !== -1) {
        makeMove(move, 'O');
    }
}

function getEasyMove() {
    const emptyCells = board.map((cell, index) => cell === '' ? index : -1).filter(index => index !== -1);
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function getMediumMove() {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] === 'O' && board[b] === 'O' && board[c] === '') return c;
        if (board[a] === 'O' && board[c] === 'O' && board[b] === '') return b;
        if (board[b] === 'O' && board[c] === 'O' && board[a] === '') return a;
    }
    
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] === 'X' && board[b] === 'X' && board[c] === '') return c;
        if (board[a] === 'X' && board[c] === 'X' && board[b] === '') return b;
        if (board[b] === 'X' && board[c] === 'X' && board[a] === '') return a;
    }
    
    if (board[4] === '') return 4;
    
    const emptyCells = board.map((cell, index) => cell === '' ? index : -1).filter(index => index !== -1);
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function getHardMove() {
    let bestScore = -Infinity;
    let move;
    
    for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
            board[i] = 'O';
            const score = minimax(board, 0, false);
            board[i] = '';
            
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    
    return move;
}

const minimaxScores = {
    X: -1,
    O: 1,
    tie: 0
};

function minimax(board, depth, isMaximizing) {
    if (checkWin('O')) {
        return minimaxScores.O;
    }
    
    if (checkWin('X')) {
        return minimaxScores.X;
    }
    
    if (checkDraw()) {
        return minimaxScores.tie;
    }
    
    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                const score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                const score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

initializeGame();
