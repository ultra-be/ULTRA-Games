
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Difficulty, DIFFICULTY_CONFIGS, GameStatus, CellData, CellStatus } from '../types';
import { createBoard, initializeMines, revealCell } from '../utils/gameLogic';
import Cell from './Cell';

const Minesweeper: React.FC = () => {
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);
  const [board, setBoard] = useState<CellData[][]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.READY);
  const [time, setTime] = useState(0);
  const [flagsUsed, setFlagsUsed] = useState(0);
  const timerRef = useRef<number | null>(null);

  const config = DIFFICULTY_CONFIGS[difficulty];

  const resetGame = useCallback(() => {
    setBoard(createBoard(config));
    setGameStatus(GameStatus.READY);
    setTime(0);
    setFlagsUsed(0);
    if (timerRef.current) clearInterval(timerRef.current);
  }, [config]);

  useEffect(() => {
    resetGame();
  }, [resetGame]);

  useEffect(() => {
    if (gameStatus === GameStatus.PLAYING) {
      timerRef.current = window.setInterval(() => {
        setTime(prev => Math.min(prev + 1, 999));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus]);

  const handleCellClick = (r: number, c: number) => {
    if (gameStatus === GameStatus.WON || gameStatus === GameStatus.LOST) return;
    if (board[r][c].status === CellStatus.FLAGGED) return;

    let currentBoard = board;

    if (gameStatus === GameStatus.READY) {
      currentBoard = initializeMines(board, config, r, c);
      setGameStatus(GameStatus.PLAYING);
    }

    if (currentBoard[r][c].isMine) {
      setGameStatus(GameStatus.LOST);
      const revealedBoard = currentBoard.map(row => row.map(cell => {
        if (cell.isMine) return { ...cell, status: CellStatus.REVEALED };
        return cell;
      }));
      setBoard(revealedBoard);
      return;
    }

    const nextBoard = revealCell(currentBoard, r, c, config.rows, config.cols);
    setBoard(nextBoard);
    checkWinCondition(nextBoard);
  };

  const handleRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameStatus === GameStatus.WON || gameStatus === GameStatus.LOST) return;
    if (board[r][c].status === CellStatus.REVEALED) return;

    const newBoard = board.map(row => row.map(cell => ({ ...cell })));
    const cell = newBoard[r][c];

    if (cell.status === CellStatus.HIDDEN) {
      cell.status = CellStatus.FLAGGED;
      setFlagsUsed(prev => prev + 1);
    } else if (cell.status === CellStatus.FLAGGED) {
      cell.status = CellStatus.HIDDEN;
      setFlagsUsed(prev => prev - 1);
    }

    setBoard(newBoard);
  };

  const checkWinCondition = (currentBoard: CellData[][]) => {
    let unrevealedNonMines = 0;
    for (const row of currentBoard) {
      for (const cell of row) {
        if (!cell.isMine && cell.status !== CellStatus.REVEALED) {
          unrevealedNonMines++;
        }
      }
    }
    if (unrevealedNonMines === 0) {
      setGameStatus(GameStatus.WON);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-slate-900 rounded-xl shadow-2xl border border-slate-800">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between w-full mb-6 gap-4">
        <div className="flex bg-slate-800 rounded-lg p-1">
          {(Object.keys(DIFFICULTY_CONFIGS) as Difficulty[]).map((diff) => (
            <button
              key={diff}
              onClick={() => setDifficulty(diff)}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
                difficulty === diff 
                ? 'bg-blue-600 text-white shadow-lg' 
                : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-6 px-4 py-2 bg-slate-950 rounded-lg border border-slate-800 shadow-inner">
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase text-slate-500 font-bold tracking-widest">Mines</span>
            <span className="digital-font text-2xl text-red-500 w-12 text-center">
              {String(Math.max(0, config.mines - flagsUsed)).padStart(3, '0')}
            </span>
          </div>

          <button
            onClick={resetGame}
            className="w-12 h-12 flex items-center justify-center bg-slate-800 hover:bg-slate-700 active:bg-slate-600 rounded-full border-2 border-slate-700 shadow-md transition-transform active:scale-95"
          >
            <span className="text-2xl">
              {gameStatus === GameStatus.LOST ? '😵' : gameStatus === GameStatus.WON ? '😎' : '🙂'}
            </span>
          </button>

          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase text-slate-500 font-bold tracking-widest">Time</span>
            <span className="digital-font text-2xl text-red-500 w-12 text-center">
              {String(time).padStart(3, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Game Board Container */}
      <div 
        id="game-container"
        className="relative p-2 bg-slate-800 rounded-lg border-4 border-slate-700 shadow-inner"
        style={{ width: 'fit-content' }}
      >
        <div 
          className="grid gap-0"
          style={{ 
            gridTemplateColumns: `repeat(${config.cols}, minmax(0, 1fr))` 
          }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => (
              <Cell
                key={`${r}-${c}`}
                cell={cell}
                onClick={handleCellClick}
                onContextMenu={handleRightClick}
                gameOver={gameStatus === GameStatus.LOST}
              />
            ))
          )}
        </div>

        {/* Win/Loss Overlay */}
        {(gameStatus === GameStatus.WON || gameStatus === GameStatus.LOST) && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/40 backdrop-blur-[1px] pointer-events-none">
            <div className={`
              px-8 py-4 rounded-xl shadow-2xl border-2 transform scale-110
              ${gameStatus === GameStatus.WON ? 'bg-green-600 border-green-400' : 'bg-red-600 border-red-400'}
            `}>
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter">
                {gameStatus === GameStatus.WON ? 'You Won!' : 'Game Over'}
              </h2>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 text-slate-500 text-xs flex gap-4 font-medium italic">
        <span className="flex items-center gap-1">🖱️ Left Click: Reveal</span>
        <span className="flex items-center gap-1">🚩 Right Click: Flag</span>
      </div>
    </div>
  );
};

export default Minesweeper;
