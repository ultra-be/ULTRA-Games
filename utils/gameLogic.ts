
import { CellData, CellStatus, GameConfig } from '../types';

export const createBoard = (config: GameConfig): CellData[][] => {
  const { rows, cols } = config;
  const board: CellData[][] = [];

  for (let r = 0; r < rows; r++) {
    const row: CellData[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({
        r,
        c,
        isMine: false,
        status: CellStatus.HIDDEN,
        neighborCount: 0,
      });
    }
    board.push(row);
  }
  return board;
};

export const initializeMines = (
  board: CellData[][],
  config: GameConfig,
  startR: number,
  startC: number
): CellData[][] => {
  const { rows, cols, mines } = config;
  let minesPlaced = 0;
  const newBoard = board.map(row => row.map(cell => ({ ...cell })));

  while (minesPlaced < mines) {
    const r = Math.floor(Math.random() * rows);
    const c = Math.floor(Math.random() * cols);

    // Don't place mine on the starting cell or its neighbors
    const isTooClose = Math.abs(r - startR) <= 1 && Math.abs(c - startC) <= 1;

    if (!newBoard[r][c].isMine && !isTooClose) {
      newBoard[r][c].isMine = true;
      minesPlaced++;
    }
  }

  // Calculate neighbor counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!newBoard[r][c].isMine) {
        newBoard[r][c].neighborCount = getNeighbors(r, c, rows, cols).filter(
          ([nr, nc]) => newBoard[nr][nc].isMine
        ).length;
      }
    }
  }

  return newBoard;
};

export const getNeighbors = (r: number, c: number, rows: number, cols: number): [number, number][] => {
  const neighbors: [number, number][] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        neighbors.push([nr, nc]);
      }
    }
  }
  return neighbors;
};

export const revealCell = (
  board: CellData[][],
  r: number,
  c: number,
  rows: number,
  cols: number
): CellData[][] => {
  if (board[r][c].status !== CellStatus.HIDDEN) return board;

  const newBoard = board.map(row => row.map(cell => ({ ...cell })));
  
  const stack: [number, number][] = [[r, c]];
  
  while (stack.length > 0) {
    const [currR, currC] = stack.pop()!;
    const cell = newBoard[currR][currC];
    
    if (cell.status !== CellStatus.HIDDEN) continue;
    
    cell.status = CellStatus.REVEALED;
    
    if (cell.neighborCount === 0 && !cell.isMine) {
      const neighbors = getNeighbors(currR, currC, rows, cols);
      for (const [nr, nc] of neighbors) {
        if (newBoard[nr][nc].status === CellStatus.HIDDEN) {
          stack.push([nr, nc]);
        }
      }
    }
  }
  
  return newBoard;
};
