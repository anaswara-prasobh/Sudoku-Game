// Sudoku Game with Backtracking Solver
class SudokuGame {
    constructor() {
        this.grid = [];
        this.solution = [];
        this.userGrid = [];
        this.startTime = null;
        this.timerInterval = null;
        this.isGameActive = true;
        
        this.init();
    }

    init() {
        this.generateNewPuzzle();
        this.renderGrid();
        this.setupEventListeners();
        this.startTimer();
    }

    // Generate a random valid Sudoku puzzle
    generateNewPuzzle() {
        const difficulty = document.getElementById('difficulty').value;
        const cellsToRemove = difficulty === 'easy' ? 40 : difficulty === 'medium' ? 50 : 60;
        
        // Create a solved puzzle
        this.solution = this.generateSolvedPuzzle();
        
        // Create puzzle by removing cells
        this.grid = this.solution.map(row => [...row]);
        let removed = 0;
        
        while (removed < cellsToRemove) {
            const i = Math.floor(Math.random() * 9);
            const j = Math.floor(Math.random() * 9);
            
            if (this.grid[i][j] !== 0) {
                this.grid[i][j] = 0;
                removed++;
            }
        }
        
        this.userGrid = this.grid.map(row => [...row]);
    }

    // Generate a completely solved Sudoku using backtracking
    generateSolvedPuzzle() {
        const grid = Array(9).fill(null).map(() => Array(9).fill(0));
        
        const fillDiagonal = () => {
            for (let i = 0; i < 9; i += 3) {
                const nums = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                let idx = 0;
                for (let row = i; row < i + 3; row++) {
                    for (let col = i; col < i + 3; col++) {
                        grid[row][col] = nums[idx++];
                    }
                }
            }
        };
        
        fillDiagonal();
        this.solvePuzzle(grid);
        return grid;
    }

    // Shuffle array helper
    shuffleArray(arr) {
        const array = [...arr];
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // Backtracking solver
    solvePuzzle(grid) {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (grid[i][j] === 0) {
                    const shuffled = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
                    
                    for (let num of shuffled) {
                        if (this.isValid(grid, i, j, num)) {
                            grid[i][j] = num;
                            
                            if (this.solvePuzzle(grid)) {
                                return true;
                            }
                            
                            grid[i][j] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    // Check if a number is valid at a position
    isValid(grid, row, col, num) {
        // Check row
        for (let j = 0; j < 9; j++) {
            if (grid[row][j] === num) return false;
        }
        
        // Check column
        for (let i = 0; i < 9; i++) {
            if (grid[i][col] === num) return false;
        }
        
        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if (grid[i][j] === num) return false;
            }
        }
        
        return true;
    }

    // Render the Sudoku grid
    renderGrid() {
        const gridContainer = document.getElementById('sudokuGrid');
        gridContainer.innerHTML = '';
        
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const cell = document.createElement('div');
                cell.className = 'sudoku-cell';
                cell.id = `cell-${i}-${j}`;
                
                const isPrefilled = this.grid[i][j] !== 0;
                
                if (isPrefilled) {
                    cell.classList.add('prefilled');
                    cell.textContent = this.grid[i][j];
                } else {
                    const input = document.createElement('input');
                    input.type = 'text';
                    input.maxLength = '1';
                    input.inputMode = 'numeric';
                    input.value = this.userGrid[i][j] === 0 ? '' : this.userGrid[i][j];
                    input.dataset.row = i;
                    input.dataset.col = j;
                    
                    input.addEventListener('input', (e) => this.handleInput(e, i, j));
                    input.addEventListener('keydown', (e) => this.handleKeydown(e));
                    input.addEventListener('focus', (e) => this.highlightRelated(i, j));
                    input.addEventListener('blur', () => this.clearHighlight());
                    
                    cell.appendChild(input);
                }
                
                gridContainer.appendChild(cell);
            }
        }
    }

    // Handle cell input
    handleInput(event, row, col) {
        const value = event.target.value;
        
        if (value === '') {
            this.userGrid[row][col] = 0;
        } else if (/^[1-9]$/.test(value)) {
            this.userGrid[row][col] = parseInt(value);
        } else {
            event.target.value = this.userGrid[row][col] === 0 ? '' : this.userGrid[row][col];
            return;
        }
        
        this.clearMessages();
    }

    // Handle keyboard navigation
    handleKeydown(event) {
        const input = event.target;
        const row = parseInt(input.dataset.row);
        const col = parseInt(input.dataset.col);
        
        let nextRow = row;
        let nextCol = col;
        
        switch(event.key) {
            case 'ArrowUp':
                event.preventDefault();
                nextRow = row === 0 ? 8 : row - 1;
                break;
            case 'ArrowDown':
                event.preventDefault();
                nextRow = row === 8 ? 0 : row + 1;
                break;
            case 'ArrowLeft':
                event.preventDefault();
                nextCol = col === 0 ? 8 : col - 1;
                break;
            case 'ArrowRight':
                event.preventDefault();
                nextCol = col === 8 ? 0 : col + 1;
                break;
            case 'Backspace':
                event.preventDefault();
                input.value = '';
                this.userGrid[row][col] = 0;
                return;
            case 'Delete':
                event.preventDefault();
                input.value = '';
                this.userGrid[row][col] = 0;
                return;
            default:
                return;
        }
        
        const nextCell = document.querySelector(`#cell-${nextRow}-${nextCol} input`);
        if (nextCell) nextCell.focus();
    }

    // Highlight related cells
    highlightRelated(row, col) {
        this.clearHighlight();
        
        // Highlight row
        for (let j = 0; j < 9; j++) {
            const cell = document.getElementById(`cell-${row}-${j}`);
            if (cell.querySelector('input')) {
                cell.classList.add('highlight');
            }
        }
        
        // Highlight column
        for (let i = 0; i < 9; i++) {
            const cell = document.getElementById(`cell-${i}-${col}`);
            if (cell.querySelector('input')) {
                cell.classList.add('highlight');
            }
        }
        
        // Highlight 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                const cell = document.getElementById(`cell-${i}-${j}`);
                if (cell.querySelector('input')) {
                    cell.classList.add('highlight');
                }
            }
        }
    }

    // Clear highlight
    clearHighlight() {
        document.querySelectorAll('.sudoku-cell.highlight').forEach(cell => {
            cell.classList.remove('highlight');
        });
    }

    // Check if the solution is correct
    checkSolution() {
        if (!this.isGameActive) return;
        
        // Check if at least 20 seconds have passed
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        if (elapsed < 20) {
            const remaining = 20 - elapsed;
            this.showMessage(`⏳ Please wait ${remaining} more second${remaining === 1 ? '' : 's'} before checking the solution.`, 'info');
            return;
        }
        
        // Check if solution matches
        let isCorrect = true;
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.userGrid[i][j] !== this.solution[i][j]) {
                    isCorrect = false;
                }
            }
        }
        
        // If correct, show success
        if (isCorrect) {
            clearInterval(this.timerInterval);
            this.isGameActive = false;
            
            const timeText = document.getElementById('timer').textContent;
            this.showMessage(
                `🎉 Congratulations! You solved it in ${timeText}! 🎉`,
                'success'
            );
            return;
        }
        
        // If incorrect, show only the wrong answers in red
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.grid[i][j] === 0) {  // Only for cells that were originally empty
                    if (this.userGrid[i][j] !== this.solution[i][j]) {  // Only if the answer is wrong
                        this.userGrid[i][j] = this.solution[i][j];
                        const input = document.querySelector(`#cell-${i}-${j} input`);
                        if (input) {
                            input.value = this.solution[i][j];
                            input.style.color = '#d32f2f';  // Red color to show corrected cells
                        }
                    }
                }
            }
        }
        
        this.showMessage('❌ Solution revealed! Red numbers are the correct answers.', 'error');
    }

    // Get a hint
    getHint() {
        if (!this.isGameActive) return;
        
        const emptyCell = [];
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.userGrid[i][j] === 0) {
                    emptyCell.push({ i, j });
                }
            }
        }
        
        if (emptyCell.length === 0) {
            this.showMessage('No empty cells!', 'error');
            return;
        }
        
        const { i, j } = emptyCell[Math.floor(Math.random() * emptyCell.length)];
        this.userGrid[i][j] = this.solution[i][j];
        
        const input = document.querySelector(`#cell-${i}-${j} input`);
        if (input) {
            input.value = this.solution[i][j];
            input.classList.add('hint');
        }
        
        this.showMessage('Hint provided! 💡', 'info');
    }

    // Reset the current game
    resetGame() {
        this.userGrid = this.grid.map(row => [...row]);
        this.renderGrid();
        this.clearMessages();
        this.showMessage('Game reset!', 'info');
    }

    // Start a new game
    newGame() {
        clearInterval(this.timerInterval);
        this.isGameActive = true;
        this.generateNewPuzzle();
        this.renderGrid();
        this.clearMessages();
        this.startTimer();
    }

    // Timer functionality
    startTimer() {
        this.startTime = Date.now();
        clearInterval(this.timerInterval);
        
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            
            document.getElementById('timer').textContent = 
                `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }, 1000);
    }

    // Show message
    showMessage(text, type) {
        const container = document.getElementById('messageContainer');
        container.innerHTML = `<div class="message ${type}">${text}</div>`;
    }

    // Clear messages
    clearMessages() {
        document.getElementById('messageContainer').innerHTML = '';
    }

    // Setup event listeners
    setupEventListeners() {
        document.getElementById('checkBtn').addEventListener('click', () => this.checkSolution());
        document.getElementById('hintBtn').addEventListener('click', () => this.getHint());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        
        document.getElementById('difficulty').addEventListener('change', () => this.newGame());
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});
