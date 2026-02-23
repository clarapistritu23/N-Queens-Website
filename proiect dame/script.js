// --- ELEMENTE DOM ---
const nInput = document.getElementById('n-input');
const startButton = document.getElementById('start-button');
const statusDiv = document.getElementById('status');
const solutionsGallery = document.getElementById('solutions-gallery');

// --- FUNCȚII UTILITARE ---

/*O funcție 'sleep' pentru a crea pauze în animație*/
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Animaează plasarea damelor pe o tablă goală existentă
 * @param {number[][]} board - Matricea soluției
 * @param {HTMLElement} boardDiv - Elementul DOM al tablei
 * @param {number} N - Dimensiunea
 */
async function animateQueensOnBoard(board, boardDiv, N) {
    const cells = boardDiv.childNodes; // Lista tuturor celulelor
    const queenDelay = 150; // Timpul (ms) între plasarea fiecărei dame
    
    // Calculeaza marimea fontului
    const baseFontSize = 25; // vmin
    const fontSize = Math.max(1.5, baseFontSize / N) + 'vmin';

    // Iterăm coloană cu coloană (așa cum le-am găsi)
    for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
            // Caută dama de pe această coloană
            if (board[i][j] === 1) {
                // Calculează indexul corect al celulei în grilă
                const cellIndex = i * N + j;
                const cell = cells[cellIndex];
                
                // Setează mărimea fontului pe celulă
                cell.style.fontSize = fontSize;

                // Creează și adaugă dama
                const queenSpan = document.createElement('span');
                queenSpan.className = 'queen'; // CSS-ul o va anima
                queenSpan.innerHTML = '♛';
                
                cell.appendChild(queenSpan);
                
                // Așteaptă înainte de a plasa următoarea damă
                await sleep(queenDelay);
                
                // Am găsit-o, treci la următoarea coloană
                break; 
            }
        }
    }
}


/**
 * Desenează O SINGURĂ tablă de șah (inițial goală) și o adaugă la galerie
 * Apoi, pornește animația damelor pe ea
 * @param {number[][]} board - Matricea cu soluția
 * @param {number} solutionIndex - Numărul soluției (ex: 1, 2, 3...)
 */
async function renderSolutionBoard(board, solutionIndex) {
    const N = board.length;

    // 1. Creează containerul wrapper
    const wrapper = document.createElement('div');
    wrapper.className = 'solution-wrapper';

    // 2. Creează titlul
    const title = document.createElement('h3');
    title.textContent = `Soluția ${solutionIndex}`;
    wrapper.appendChild(title);

    // 3. Creează tabla
    const boardDiv = document.createElement('div');
    boardDiv.className = 'solution-board';
    boardDiv.style.gridTemplateColumns = `repeat(${N}, 1fr)`;
    boardDiv.style.gridTemplateRows = `repeat(${N}, 1fr)`;

    // 4. Creează celulele GOALE
    for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
            const cellDiv = document.createElement('div');
            cellDiv.className = 'cell';
            
            if ((i + j) % 2 === 0) {
                cellDiv.classList.add('white');
            } else {
                cellDiv.classList.add('black');
            }
            boardDiv.appendChild(cellDiv);
        }
    }

    // 5. Adaugă tabla goală la galerie
    wrapper.appendChild(boardDiv);
    solutionsGallery.appendChild(wrapper);

    // 6. Pornește animația damelor pe tabla nou creată
    // Așteaptă ca animația să se termine înainte de a trece la următoarea
    await animateQueensOnBoard(board, boardDiv, N);
}


// --- LOGICA BACKTRACKING ---

/**
 * Verifică dacă este sigur să plasăm o damă
 */
function isSafe(board, row, col, N) {
    let i, j;
    for (i = 0; i < col; i++) {
        if (board[row][i] === 1) return false;
    }
    for (i = row, j = col; i >= 0 && j >= 0; i--, j--) {
        if (board[i][j] === 1) return false;
    }
    for (i = row, j = col; j >= 0 && i < N; i++, j--) {
        if (board[i][j] === 1) return false;
    }
    return true;
}

/**
 * Funcția recursivă care găsește TOATE soluțiile (rapid și sincron)
 */
function findAllSolutions(board, col, N, solutionsList) {
    if (col >= N) {
        const solution = board.map(row => [...row]);
        solutionsList.push(solution);
        return;
    }
    for (let i = 0; i < N; i++) {
        if (isSafe(board, i, col, N)) {
            board[i][col] = 1;
            findAllSolutions(board, col + 1, N, solutionsList);
            board[i][col] = 0; // Backtrack
        }
    }
}

// --- FUNCȚIA PRINCIPALĂ DE START (acum ASYNC) ---

async function startSearch() {
    // 1. Preluare N și resetare UI
    const N = parseInt(nInput.value);
    if (N < 4) {
        statusDiv.textContent = "N trebuie să fie cel puțin 4.";
        return;
    }
    
    startButton.disabled = true;
    statusDiv.textContent = "Se caută soluții...";
    solutionsGallery.innerHTML = ''; 
    
    // 2. Creare tablă goală și listă de soluții
    let board = Array(N).fill(0).map(() => Array(N).fill(0));
    const allSolutions = [];

    // 3. Găsește soluțiile (rapid, în fundal)
    const startTime = performance.now();
    findAllSolutions(board, 0, N, allSolutions);
    const endTime = performance.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    // 4. Afișare rezultat
    if (allSolutions.length > 0) {
        statusDiv.textContent = `Am găsit ${allSolutions.length} soluții.`;
        
        // 5. Randează fiecare soluție pe rând, cu animație (AWAIT)
        for (let i = 0; i < allSolutions.length; i++) {
            await renderSolutionBoard(allSolutions[i], i + 1);
        }
        
        // Mesaj final
        statusDiv.textContent = `Afișare completă. ${allSolutions.length} soluții găsite.`;

    } else {
        statusDiv.textContent = `Nu există soluție pentru N=${N}.`; 
    }
    
    startButton.disabled = false;
}

// --- EVENT LISTENERS ---
startButton.addEventListener('click', startSearch);