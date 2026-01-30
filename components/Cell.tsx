
import React from 'react';
import { CellData, CellStatus } from '../types';

interface CellProps {
  cell: CellData;
  onClick: (r: number, c: number) => void;
  onContextMenu: (e: React.MouseEvent, r: number, c: number) => void;
  gameOver: boolean;
}

const Cell: React.FC<CellProps> = ({ cell, onClick, onContextMenu, gameOver }) => {
  const renderContent = () => {
    if (cell.status === CellStatus.FLAGGED) {
      return <span className="text-red-500">🚩</span>;
    }
    if (cell.status === CellStatus.REVEALED) {
      if (cell.isMine) return <span className="text-xl">💣</span>;
      if (cell.neighborCount > 0) {
        const colors = [
          '',
          'text-blue-400',
          'text-green-400',
          'text-red-400',
          'text-indigo-400',
          'text-amber-400',
          'text-cyan-400',
          'text-purple-400',
          'text-gray-400',
        ];
        return <span className={`font-bold ${colors[cell.neighborCount]}`}>{cell.neighborCount}</span>;
      }
      return null;
    }
    if (gameOver && cell.isMine) {
      return <span className="text-xl opacity-50">💣</span>;
    }
    return null;
  };

  const getBgColor = () => {
    if (cell.status === CellStatus.REVEALED) {
      return cell.isMine ? 'bg-red-900/40' : 'bg-slate-700/50';
    }
    return 'bg-slate-800 hover:bg-slate-700';
  };

  const getBorder = () => {
    if (cell.status === CellStatus.REVEALED) {
      return 'border-slate-600/30';
    }
    return 'border-t-slate-600 border-l-slate-600 border-b-slate-900 border-r-slate-900';
  };

  return (
    <div
      onClick={() => onClick(cell.r, cell.c)}
      onContextMenu={(e) => onContextMenu(e, cell.r, cell.c)}
      className={`
        w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center 
        cursor-pointer text-sm sm:text-lg border-2 transition-colors duration-75
        ${getBgColor()} ${getBorder()}
      `}
    >
      {renderContent()}
    </div>
  );
};

export default Cell;
