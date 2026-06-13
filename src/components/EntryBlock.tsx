/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BlockInfo } from '../types';

interface EntryBlockProps {
  block: BlockInfo;
  isInteractive?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  showJigsawSlots?: boolean;
  puzzleSlotBg?: string; // background color of workspace to blend the notch
  children?: React.ReactNode;
  innerContent?: React.ReactNode;
}

export default function EntryBlock({
  block,
  isInteractive = false,
  isSelected = false,
  onClick,
  showJigsawSlots = true,
  puzzleSlotBg = 'bg-slate-50',
  children,
  innerContent,
}: EntryBlockProps) {
  const { name, category, color, isNesting, innerLabelBefore, innerLabelAfter, childrenBlocks } = block;

  // Render a jigsaw notch at the top and a jigsaw tab at the bottom
  return (
    <div
      onClick={isInteractive ? onClick : undefined}
      className={`
        relative flex flex-col w-full text-white font-sans select-none transition-all
        ${isInteractive ? 'cursor-pointer hover:brightness-105 active:scale-[0.98]' : ''}
        ${isSelected ? 'ring-4 ring-amber-400 brightness-110 shadow-lg scale-[1.02]' : 'shadow-md'}
      `}
      style={{
        borderRadius: '6px',
        maxWidth: '100%',
      }}
    >
      {/* Top Notch (Hollow/Concave indentation on top edge) */}
      {showJigsawSlots && (
        <div
          className={`absolute -top-[1px] left-10 w-6 h-2 rounded-b-md z-1 ${puzzleSlotBg} border-x border-b border-transparent`}
        />
      )}

      {/* Main Block Body */}
      <div
        className="flex flex-col p-3 rounded-md"
        style={{ backgroundColor: color }}
      >
        <div className="flex items-center gap-2">
          {/* Category Icon Badge */}
          <span
            className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-black/20 text-white/90"
            style={{ fontFamily: 'monospace' }}
          >
            {category}
          </span>
          {children ? (
            <div className="flex items-center flex-wrap font-semibold text-sm tracking-tight text-white drop-shadow-sm" onClick={(e) => e.stopPropagation()}>
              {children}
            </div>
          ) : (
            <span className="font-semibold text-sm tracking-tight text-white drop-shadow-sm">
              {name}
            </span>
          )}
        </div>

        {/* If the block is nesting (e.g. Loop, Conditional) and has children */}
        {isNesting && (
          <div className="mt-2.5 pl-4 border-l-4 border-black/15 flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
            {innerContent ? (
              innerContent
            ) : childrenBlocks && childrenBlocks.length > 0 ? (
              childrenBlocks.map((child, idx) => (
                <div key={idx} className="relative py-1 pr-1">
                  <div
                    className="flex items-center gap-1.5 p-2 rounded text-xs font-medium"
                    style={{ backgroundColor: child.color }}
                  >
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-black/10 text-white/80">
                      {child.category}
                    </span>
                    <span>{child.name}</span>
                  </div>
                  {/* Miniature connection indicators for sub-blocks */}
                  <div className="absolute -bottom-1 left-4 w-3 h-1 bg-black/10 rounded-b" />
                </div>
              ))
            ) : (
              <div className="py-2 px-3 border border-dashed border-white/40 rounded text-xs text-white/75 bg-white/5 italic">
                여기에 블록이 조립됩니다!
              </div>
            )}
          </div>
        )}

        {/* Inner Label description helper for complex conditions */}
        {(innerLabelBefore || innerLabelAfter) && (
          <div className="mt-1.5 flex flex-wrap gap-1 items-center text-xs text-white/85">
            {innerLabelBefore && (
              <span className="bg-black/10 px-1.5 py-0.5 rounded">{innerLabelBefore}</span>
            )}
            {innerLabelAfter && (
              <span className="text-white/80 tracking-tight text-[11px] font-medium leading-none">
                {innerLabelAfter}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Bottom Tab (Convex extrusion on bottom edge) */}
      {showJigsawSlots && (
        <div
          className="absolute -bottom-1.5 left-10 w-6 h-2 rounded-b-md z-10 shadow-sm"
          style={{ backgroundColor: color }}
        />
      )}
    </div>
  );
}
