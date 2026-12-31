"use client";

// src/components/VectorGraphPage.tsx

import React, { useState, useMemo, useRef, useEffect, useCallback, type ComponentRef } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { buildSeasonVectors, computePCA3D, VECTOR_FEATURE_ORDER } from "@/lib/analytics/stats-vectorization";
import type { PlayerSeasonVectorRow, VectorGraphPlayer } from "@/lib/analytics/stats-vectorization";
import { classifyPlayerArchetype, type PlayerArchetype } from "@/lib/analytics/player-archetypes";

const DEFAULT_MIN_SETS = 5;

/* ── Page chrome ─────────────────────────────────────────────────────────────
   Named because several strings are long and many are reused. Every value is
   literal rather than a scale step: this page was written in rem and px that
   do not line up with Tailwind's scale, and rounding them is a look change. */

const vectorGraphPage =
  "p-[20px] max-w-[1200px] mx-auto min-h-[100vh] box-border bg-rvl-ground upto-md:p-[1rem]";

const vectorGraphHeader = "mt-0 mr-0 mb-[20px] ml-0 p-0 border-none";

const vectorGraphHeaderTitle =
  "mt-0 mr-0 mb-[10px] ml-0 p-0 border-none font-display text-[2rem] font-bold text-text upto-md:text-[1.75rem]";

const vectorGraphSubtitle = "text-[1rem] text-rvl-ink-2 leading-[1.5] m-0";

/* Two-column `1fr 1fr` is not grid-cols-2 (that is minmax(0, 1fr)). At 768px
   the stylesheet set both `flex-direction: column` and `grid-template-columns:
   1fr`; it is `display: grid`, so flex-direction was a no-op. gap: 15px won
   over the earlier gap: 12px in the same query. */
const vectorGraphControls =
  "grid grid-cols-[1fr_1fr] gap-[20px] my-[20px] mx-0 py-[12px] px-[15px] " +
  "bg-rvl-panel rounded-[8px] border border-rvl-line " +
  "upto-md:grid-cols-[1fr] upto-md:gap-[15px] upto-md:py-[10px] upto-md:px-[12px]";

/* `.pca-components-row` overrode only columns and margin-top. The 768px
   `.vector-graph-controls` rule still collapses it to one column. */
const vectorGraphControlsPca =
  "grid grid-cols-[1fr_1fr_1fr] gap-[20px] mt-0 mb-[20px] mx-0 py-[12px] px-[15px] " +
  "bg-rvl-panel rounded-[8px] border border-rvl-line " +
  "upto-md:grid-cols-[1fr] upto-md:gap-[15px] upto-md:py-[10px] upto-md:px-[12px]";

const controlGroup =
  "flex flex-col gap-[6px] min-w-[200px] flex-1 upto-md:w-full " +
  "[&_label]:font-medium [&_label]:text-text [&_label]:text-[13px] [&_label]:m-0";

/* `.pca-component { min-width: auto }` beats `.control-group { min-width: 200px }`. */
const pcaComponent =
  "flex flex-col gap-[6px] min-w-auto flex-1 upto-md:w-full " +
  "[&_label]:font-medium [&_label]:text-text [&_label]:text-[13px] [&_label]:m-0";

const statValueLarge =
  "text-[18px] font-bold text-rvl-accent leading-[1] m-0 py-[4px] px-0";

const pcaDescription =
  "text-[12px] text-text font-medium leading-[1.3] m-0 py-[2px] px-0";

const pcaFeature = "inline transition-[opacity] duration-200 ease-[ease]";

/* The chevron is the same glyph as FilterSelect (`--chevron-down-white`).
   Hover/focus restated the url inside the `background` shorthand so the icon
   survived the fill change; `hover:bg-*` only touches background-color, so
   the image stays without repeating it. */
const controlSelect =
  "text-[14px] py-[6px] px-[12px] pr-[32px] border border-rvl-accent-soft rounded-[4px] " +
  "bg-rvl-accent-soft bg-[image:var(--chevron-down-white)] bg-no-repeat bg-[right_8px_center] bg-[length:20px] " +
  "text-rvl-ink cursor-pointer transition-[background-color] duration-200 ease-[ease] " +
  "appearance-none shadow-none h-auto " +
  "hover:bg-rvl-accent-soft hover:border-rvl-accent hover:outline-none " +
  "hover:shadow-[0_0_0_2px_var(--rvl-accent-soft)] " +
  "focus:bg-rvl-accent-soft focus:border-rvl-accent focus:outline-none " +
  "focus:shadow-[0_0_0_2px_var(--rvl-accent-soft)]";

const controlSlider =
  "w-full h-[6px] rounded-[3px] bg-rvl-line outline-none appearance-none " +
  "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:[-webkit-appearance:none] " +
  "[&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] " +
  "[&::-webkit-slider-thumb]:rounded-[50%] [&::-webkit-slider-thumb]:bg-rvl-accent-soft " +
  "[&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-[background] " +
  "[&::-webkit-slider-thumb]:duration-200 [&::-webkit-slider-thumb]:ease-[ease] " +
  "[&::-webkit-slider-thumb:hover]:bg-rvl-accent " +
  "[&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:h-[18px] " +
  "[&::-moz-range-thumb]:rounded-[50%] [&::-moz-range-thumb]:bg-rvl-accent-soft " +
  "[&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-none " +
  "[&::-moz-range-thumb]:transition-[background] [&::-moz-range-thumb]:duration-200 " +
  "[&::-moz-range-thumb]:ease-[ease] [&::-moz-range-thumb:hover]:bg-rvl-accent";

const sliderLabels = "flex justify-between text-[12px] text-rvl-dim mt-[4px]";

const vectorGraphContent =
  "my-[20px] mx-0 bg-rvl-panel rounded-[8px] border border-rvl-line p-[1rem] " +
  "min-h-[600px] upto-md:min-h-[400px]";

const statusContainer =
  "text-center py-[4rem] px-[2rem] bg-rvl-panel rounded-[8px] border border-rvl-line";

const statusTitle = "text-text mb-[1rem] text-[1.5rem] font-bold";

const errorText = "text-[#e53e3e] my-[0.5rem] mx-0";

const vectorGraph3d =
  "relative w-full h-[600px] rounded-[8px] overflow-hidden bg-[#1a1a1a] " +
  "upto-md:flex upto-md:h-auto upto-md:flex-col upto-md:overflow-visible";

const vectorGraphCanvas =
  "relative h-full w-full touch-none [&_canvas]:!touch-none upto-md:order-2 upto-md:h-[400px] upto-md:shrink-0 " +
  "upto-md:overflow-hidden upto-md:rounded-[8px] upto-md:bg-[#1a1a1a]";

const zoomControls =
  "pointer-events-none absolute right-3 bottom-3 z-20 hidden flex-col gap-2 upto-md:flex";

const zoomButton =
  "pointer-events-auto flex size-10 items-center justify-center rounded-[8px] border " +
  "border-rvl-line bg-rvl-ground/95 text-[1.35rem] leading-none text-rvl-ink-2 " +
  "shadow-[0_4px_6px_rgba(0,0,0,0.2)] transition-colors duration-200 ease-[ease] " +
  "hover:bg-rvl-ground hover:text-text";

const playerSearchContainer =
  "absolute top-[1rem] left-[1rem] z-[25] w-[224px] " +
  "upto-md:relative upto-md:inset-auto upto-md:order-1 upto-md:z-auto upto-md:w-full upto-md:p-[0.75rem]";

const playerSearchInput =
  "w-full py-[0.5rem] px-[0.75rem] text-[14px] border border-[#3a3a3a] rounded-[6px] " +
  "bg-[#1a1a1a] text-[#e2e8f0] shadow-[0_2px_4px_rgba(0,0,0,0.2)] " +
  "transition-[border-color,box-shadow] duration-200 ease-[ease] " +
  "focus:outline-none focus:border-[#5a5a5a] focus:shadow-[0_2px_8px_rgba(0,0,0,0.3)] " +
  "placeholder:text-[#6a6a6a]";

const playerSearchResults =
  "mt-[0.5rem] bg-[#1a1a1a] border border-[#3a3a3a] rounded-[6px] " +
  "shadow-[0_4px_6px_rgba(0,0,0,0.3)] max-h-[200px] overflow-y-auto z-[25] " +
  "absolute w-full top-[calc(100%_+_0.5rem)] left-0";

const playerSearchResultItem =
  "py-[0.5rem] px-[0.75rem] cursor-pointer text-[#e2e8f0] text-[14px] " +
  "transition-[background-color] duration-150 ease-[ease] border-b border-b-[#2a2a2a] " +
  "last:border-b-0 hover:bg-[#2a2a2a]";

const playerSearchResultMore =
  "py-[0.5rem] px-[0.75rem] text-[#8a8a8a] text-[12px] italic text-center " +
  "border-t border-t-[#2a2a2a]";

/* `dark-scrollbar` stays a class: it is defined in App.css.
   Default/hidden `transform` is applied in JSX so only one value is present. */
const archetypeLegend =
  "dark-scrollbar absolute top-[4rem] left-[1rem] bottom-[2rem] z-[10] w-[224px] " +
  "max-h-[calc(600px_-_5rem)] overflow-y-auto overflow-x-visible " +
  "pt-[0.75rem] px-[0.75rem] pb-[1rem] bg-[#1a1a1a] border border-[#3a3a3a] rounded-[6px] " +
  "shadow-[0_2px_4px_rgba(0,0,0,0.2)] flex flex-col gap-[0.5rem] " +
  "transition-[transform] duration-300 ease-[ease-in-out] " +
  "upto-md:relative upto-md:inset-auto upto-md:order-3 upto-md:z-auto upto-md:mt-3 " +
  "upto-md:max-h-[16rem] upto-md:w-full upto-md:[transform:none]";

const archetypeLegendToggle =
  "absolute top-[4rem] bg-transparent border-none rounded-none text-[1.1rem] font-semibold " +
  "text-[rgba(226,232,240,0.5)] cursor-pointer py-[0.25rem] px-[0.5rem] min-w-auto h-auto " +
  "flex items-center justify-center leading-[1] transition-all duration-200 ease-[ease] " +
  "z-[15] opacity-[0.6] hover:text-[rgba(226,232,240,1)] hover:opacity-100 " +
  "upto-md:hidden";

const archetypeLegendItem =
  "flex items-center gap-[0.5rem] py-[0.375rem] px-[0.5rem] text-[#e2e8f0] text-[13px] " +
  "cursor-pointer relative rounded-[4px] transition-[background-color] duration-150 ease-[ease] " +
  "overflow-visible hover:bg-[#2a2a2a]";

const archetypeLegendColor =
  "w-[12px] h-[12px] rounded-[50%] shrink-0 border border-[rgba(255,255,255,0.2)]";

const archetypeLegendName =
  "flex-1 font-medium min-w-0 overflow-hidden text-ellipsis whitespace-nowrap";

const archetypeLegendCount = "text-[#8a8a8a] text-[12px]";

const archetypeLegendInlineDetail =
  "px-[0.5rem] pb-[0.5rem] pt-[0.25rem] text-[12px] leading-[1.5] text-[#e2e8f0] " +
  "upto-md:col-span-2";

const archetypePopupDescription = "text-[#e2e8f0]";

const vectorGraphEmpty =
  "flex flex-col items-center justify-center h-[600px] text-rvl-dim text-center p-[2rem] " +
  "upto-md:h-[400px] " +
  "[&_p]:my-[0.5rem] [&_p]:mx-0 [&_p]:text-[1rem] [&_p]:text-rvl-ink-2";

const playerLabel =
  "bg-[rgba(0,0,0,0.85)] text-white py-[0.5rem] px-[0.75rem] rounded-[6px] " +
  "text-[0.85rem] pointer-events-none whitespace-nowrap shadow-[0_2px_8px_rgba(0,0,0,0.3)]";

const playerName = "font-semibold mb-[0.25rem]";

const playerSets = "text-[0.75rem] opacity-90";

const vectorGraphInfo =
  "absolute top-[1rem] right-[1rem] bg-rvl-ground/95 rounded-[8px] p-[1rem] " +
  "min-w-[250px] max-w-[300px] h-fit shadow-[0_4px_6px_rgba(0,0,0,0.2)] z-[10] " +
  "max-h-[calc(100%_-_2rem)] overflow-y-auto border border-rvl-line " +
  "upto-md:relative upto-md:top-auto upto-md:right-auto upto-md:order-4 upto-md:max-w-full " +
  "upto-md:mt-[1rem] upto-md:max-h-none";

const infoBoxToggle =
  "absolute top-[0.75rem] right-[0.75rem] bg-transparent border-none text-[1.5rem] " +
  "text-rvl-ink-2 cursor-pointer p-0 w-[24px] h-[24px] flex items-center justify-center " +
  "leading-[1] transition-[color] duration-200 ease-[ease] z-[11] hover:text-text";

const infoBoxShowButton =
  "absolute top-[1rem] right-[1rem] bg-rvl-ground/95 border border-rvl-line " +
  "rounded-[8px] text-[1.5rem] text-rvl-ink-2 cursor-pointer py-[0.5rem] px-[0.75rem] " +
  "w-[40px] h-[40px] flex items-center justify-center shadow-[0_4px_6px_rgba(0,0,0,0.2)] " +
  "transition-all duration-200 ease-[ease] z-[10] " +
  "hover:bg-rvl-ground hover:text-text hover:shadow-[0_6px_8px_rgba(0,0,0,0.3)]";

const infoSection =
  "mb-[1rem] border-b border-b-rvl-line last:border-b-0 last:mb-0 last:pb-0 " +
  "[&_p]:my-[0.25rem] [&_p]:mx-0 [&_p]:text-[0.85rem] [&_p]:text-rvl-ink-2 [&_p]:leading-[1.4] " +
  "[&_ul]:my-[0.5rem] [&_ul]:mx-0 [&_ul]:pl-[1.25rem] [&_ul]:text-[0.85rem] [&_ul]:text-rvl-ink-2 " +
  "[&_li]:my-[0.25rem] [&_li]:mx-0 [&_li]:leading-[1.4]";

/* Margin-bottom is applied in JSX: `.info-section.collapsed .info-section-header`
   set it to 0, otherwise `margin: 0 0 0.5rem 0`. */
const infoSectionHeader =
  "flex justify-between items-center cursor-pointer select-none py-[0.5rem] pr-[2rem] " +
  "transition-[background-color] duration-200 ease-[ease] rounded-[4px] mt-0 mr-0 ml-0 " +
  "hover:bg-rvl-line";

/* `.info-section-header h4` plus `.info-section h4`: header contributes flex and
   pointer-events; the later h4 rule wins font-size, color, and weight. */
const infoSectionHeaderTitle =
  "m-0 flex-1 pointer-events-none text-[0.95rem] text-rvl-ink-2 font-semibold";

const collapseIcon =
  "text-[0.85rem] text-rvl-dim transition-[transform] duration-200 ease-[ease] " +
  "ml-[0.5rem] pointer-events-none inline-block min-w-[12px]";

const hoveredPlayerInfo =
  "bg-rvl-accent-soft p-[0.75rem] rounded-[6px] mt-[0.5rem] border border-rvl-accent";

const playerInfoHeader = "flex justify-between items-center mb-[0.5rem]";

/* `.hovered-player-info h4` comes last among equal-specificity h4 rules, so it
   wins margin/color/size/weight; `.player-info-header h4` still contributes flex. */
const playerInfoHeaderTitle =
  "mt-0 mr-0 mb-[0.5rem] ml-0 flex-1 text-rvl-accent text-[1rem] font-bold";

const selectedBadge =
  "bg-[#4ecdc4] text-white py-[0.25rem] px-[0.5rem] rounded-[4px] text-[0.75rem] " +
  "font-semibold uppercase tracking-[0.5px]";

const clusterInfo =
  "mt-[0.5rem] pt-[0.5rem] border-t border-t-rvl-line";

const clusterColorIndicator =
  "inline-block w-[12px] h-[12px] rounded-[50%] ml-[0.5rem] align-middle " +
  "border border-rvl-line-strong";

const similarityInfo = "mt-[0.5rem]";

/* `.note { font-size: 0.8rem !important }` beats the p rule; color #718096
   loses to `.info-section p { color: #4a5568 }`. */
const note = "italic text-[0.8rem]!";

// Component for individual player point in 3D space
function PlayerPoint({
  vectorRow,
  position,
  onHover,
  onClick,
  isSelected,
  isClosestHovered,
  archetype
}: {
  vectorRow: PlayerSeasonVectorRow;
  position: [number, number, number];
  onHover: (hovered: boolean, distance: number) => void;
  onClick: () => void;
  isSelected: boolean;
  isClosestHovered: boolean;
  archetype?: PlayerArchetype | null;
}) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { camera } = useThree();
  const [hovered, setHovered] = useState(false);

  const handlePointerEnter = () => {
    setHovered(true);
    // Only update hover state if this point is not selected
    // Selected points should keep their popup visible
    if (!isSelected) {
      const pointWorld = new THREE.Vector3(...position);
      const cameraWorld = camera.position;
      const distance = pointWorld.distanceTo(cameraWorld);
      onHover(true, distance);
    }
  };

  const handlePointerLeave = () => {
    setHovered(false);
    // Only update hover state if this point is not selected
    // Selected points should keep their popup visible
    if (!isSelected) {
      onHover(false, Infinity);
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    e.nativeEvent.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    e.nativeEvent.preventDefault();
    onClick();
  };

  const scale = isSelected ? 1.5 : hovered ? 1.2 : 1;
  // Color priority: selected > hovered > archetype color > default gray
  const color = isSelected 
    ? "#ff6b6b" 
    : hovered 
    ? "#4ecdc4" 
    : archetype 
    ? archetype.color
    : "#95a5a6";
  // Show label if selected (persistent) OR if hovered and closest
  const showLabel = isSelected || (hovered && isClosestHovered);

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      scale={scale}
    >
      <sphereGeometry args={[0.1, 16, 16]} />
      <meshStandardMaterial color={color} />
      {showLabel && (
        <Html distanceFactor={10} position={[0, 0.3, 0]}>
          <div className={playerLabel}>
            <div className={playerName}>{vectorRow.playerName}</div>
            <div className={playerSets}>Sets: {vectorRow.setsPlayed}</div>
          </div>
        </Html>
      )}
    </mesh>
  );
}

// 3D Graph component (inline)
function VectorGraph3D({ vectorRows }: { vectorRows: PlayerSeasonVectorRow[] }) {
  // ALL HOOKS MUST BE CALLED FIRST - before any conditional returns
  const [hoveredPlayer, setHoveredPlayer] = useState<PlayerSeasonVectorRow | null>(null);
  const [clickedPlayer, setClickedPlayer] = useState<PlayerSeasonVectorRow | null>(null);
  const [similarPlayers, setSimilarPlayers] = useState<{
    closest: PlayerSeasonVectorRow | null;
    farthest: PlayerSeasonVectorRow | null;
  }>({ closest: null, farthest: null });
  const [infoBoxHidden, setInfoBoxHidden] = useState<boolean>(false);
  const [playerInfoCollapsed, setPlayerInfoCollapsed] = useState<boolean>(false);
  const [controlsCollapsed, setControlsCollapsed] = useState<boolean>(true);
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const cameraRef = useRef<THREE.Camera | null>(null);
  // Track hovered points with their distances (using object instead of Map for React state)
  const [hoveredPoints, setHoveredPoints] = useState<Record<string, number>>({});
  // Search functionality
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<PlayerSeasonVectorRow[]>([]);

  // Compute PCA on all vectors and project to 3D (uses all 12 dimensions)
  const zVectors = vectorRows.map(row => row.zVector);
  const { projections } = useMemo(() => {
    if (vectorRows.length === 0) {
      return { projections: [] };
    }
    return computePCA3D(zVectors);
  }, [vectorRows, zVectors]);

  // Classify players into archetypes based on their statistical profiles
  const archetypeAssignments = useMemo(() => {
    const archetypeMap = new Map<string, PlayerArchetype>();
    vectorRows.forEach((row) => {
      const archetype = classifyPlayerArchetype(row.rawPerSetFeatures);
      if (archetype) {
        archetypeMap.set(row.playerId, archetype);
      }
    });
    return archetypeMap;
  }, [vectorRows]);

  // Calculate archetype counts for legend
  const archetypeCounts = useMemo(() => {
    const counts = new Map<string, { archetype: PlayerArchetype; count: number }>();
    archetypeAssignments.forEach((archetype) => {
      const existing = counts.get(archetype.id);
      if (existing) {
        existing.count++;
      } else {
        counts.set(archetype.id, { archetype, count: 1 });
      }
    });
    // Sort by count (descending), then by name
    return Array.from(counts.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.archetype.name.localeCompare(b.archetype.name);
    });
  }, [archetypeAssignments]);

  const [clickedArchetype, setClickedArchetype] = useState<string | null>(null);
  const [legendHidden, setLegendHidden] = useState<boolean>(false);
  const legendRef = useRef<HTMLDivElement>(null);

  const points = useMemo(() => {
    if (vectorRows.length === 0) return [];
    return vectorRows.map((row, idx) => {
      const coords = projections[idx] || { x: 0, y: 0, z: 0 };
      return {
        row,
        position: [coords.x, coords.y, coords.z] as [number, number, number]
      };
    });
  }, [vectorRows, projections]);

  // Calculate bounds for camera positioning
  const { centerX, centerY, centerZ, maxRange, cameraDistance } = useMemo(() => {
    if (points.length === 0) {
      return { centerX: 0, centerY: 0, centerZ: 0, maxRange: 10, cameraDistance: 10 };
    }
    const allX = points.map((p) => p.position[0]);
    const allY = points.map((p) => p.position[1]);
    const allZ = points.map((p) => p.position[2]);
    const cx = (Math.max(...allX) + Math.min(...allX)) / 2;
    const cy = (Math.max(...allY) + Math.min(...allY)) / 2;
    const cz = (Math.max(...allZ) + Math.min(...allZ)) / 2;
    const mr = Math.max(
      Math.max(...allX) - Math.min(...allX),
      Math.max(...allY) - Math.min(...allY),
      Math.max(...allZ) - Math.min(...allZ)
    );
    return {
      centerX: cx,
      centerY: cy,
      centerZ: cz,
      maxRange: mr,
      cameraDistance: mr > 0 ? mr * 2 : 10
    };
  }, [points]);

  const handlePlayerHover = (row: PlayerSeasonVectorRow | null, distance: number, isEntering: boolean) => {
    // Update the hovered points object
    setHoveredPoints(prev => {
      if (isEntering && row) {
        return { ...prev, [row.playerId]: distance };
      } else if (!isEntering && row) {
        const { [row.playerId]: removed, ...rest } = prev;
        return rest;
      }
      return prev;
    });
  };

  // Find the closest hovered point
  const closestHoveredPlayerId = useMemo(() => {
    const entries = Object.entries(hoveredPoints);
    if (entries.length === 0) return null;
    let closestId: string | null = null;
    let closestDistance = Infinity;
    entries.forEach(([playerId, distance]) => {
      if (distance < closestDistance) {
        closestDistance = distance;
        closestId = playerId;
      }
    });
    return closestId;
  }, [hoveredPoints]);

  // Update the displayed hovered player based on closest point
  // Note: This only affects hover state, not clicked/selected state
  useEffect(() => {
    // Don't update hover state if a player is clicked (clicked state takes precedence)
    if (clickedPlayer) {
      return;
    }
    
    if (closestHoveredPlayerId) {
      const player = vectorRows.find(row => row.playerId === closestHoveredPlayerId);
      setHoveredPlayer(player || null);
    } else {
      setHoveredPlayer(null);
    }
  }, [closestHoveredPlayerId, vectorRows, clickedPlayer]);

  // Calculate Euclidean distance between two z-vectors
  const calculateDistance = (vec1: number[], vec2: number[]): number => {
    if (vec1.length !== vec2.length) return Infinity;
    let sumSquaredDiffs = 0;
    for (let i = 0; i < vec1.length; i++) {
      const diff = (vec1[i] ?? 0) - (vec2[i] ?? 0);
      sumSquaredDiffs += diff * diff;
    }
    return Math.sqrt(sumSquaredDiffs);
  };

  // Find closest and farthest players based on z-vector similarity
  const findSimilarPlayers = (targetPlayer: PlayerSeasonVectorRow): {
    closest: PlayerSeasonVectorRow | null;
    farthest: PlayerSeasonVectorRow | null;
  } => {
    if (vectorRows.length < 2) {
      return { closest: null, farthest: null };
    }

    let closest: PlayerSeasonVectorRow | null = null;
    let farthest: PlayerSeasonVectorRow | null = null;
    let minDistance = Infinity;
    let maxDistance = -Infinity;

    for (const player of vectorRows) {
      // Skip the target player itself
      if (player.playerId === targetPlayer.playerId) {
        continue;
      }

      const distance = calculateDistance(targetPlayer.zVector, player.zVector);

      if (distance < minDistance) {
        minDistance = distance;
        closest = player;
      }

      if (distance > maxDistance) {
        maxDistance = distance;
        farthest = player;
      }
    }

    return { closest, farthest };
  };

  // Handle player click
  const handlePlayerClick = (player: PlayerSeasonVectorRow) => {
    // Toggle: if clicking the same player, deselect; otherwise select the new player
    if (clickedPlayer?.playerId === player.playerId) {
      setClickedPlayer(null);
      setSimilarPlayers({ closest: null, farthest: null });
    } else {
      setClickedPlayer(player);
      // Calculate similar players when a player is selected
      const similar = findSimilarPlayers(player);
      setSimilarPlayers(similar);
    }
  };

  // Handle canvas click to deselect (fires when clicking empty space)
  // Player clicks stop propagation, so this only fires for background clicks
  const handleCanvasClick = () => {
    setClickedPlayer(null);
    setHoveredPlayer(null); // Also clear hovered player when deselecting
    setHoveredPoints({}); // Clear all hovered points
    setSimilarPlayers({ closest: null, farthest: null }); // Clear similarity data
  };

  // Search functionality
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const matches = vectorRows.filter(row => 
      row.playerName.toLowerCase().includes(query)
    );
    setSearchResults(matches);
  }, [searchQuery, vectorRows]);

  // Handle search result selection
  const handleSearchSelect = (player: PlayerSeasonVectorRow) => {
    // Find the player's position
    const playerPoint = points.find(p => p.row.playerId === player.playerId);
    if (!playerPoint || !controlsRef.current || !cameraRef.current) return;

    // Select the player
    handlePlayerClick(player);

    // Move camera to focus on the player
    const [px, py, pz] = playerPoint.position;
    const target = new THREE.Vector3(px, py, pz);
    
    // Calculate a good camera position (offset from the player)
    const offsetDistance = maxRange * 0.8;
    const offset = new THREE.Vector3(offsetDistance, offsetDistance, offsetDistance);
    const newCameraPos = target.clone().add(offset);
    
    // Animate camera to the new position
    if (controlsRef.current && cameraRef.current) {
      // Set the target (what the camera looks at)
      controlsRef.current.target.copy(target);
      
      // Animate camera position
      const startPos = cameraRef.current.position.clone();
      const duration = 1000; // 1 second
      const startTime = Date.now();
      
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Easing function (ease-out)
        const eased = 1 - (1 - progress) ** 3;
        
        cameraRef.current!.position.lerpVectors(startPos, newCameraPos, eased);
        controlsRef.current!.update();
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      
      animate();
    }
    
    // Clear search after selection
    setSearchQuery("");
  };

  const zoomBy = useCallback((direction: "in" | "out") => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (direction === "in") controls.dollyIn(0.7);
    else controls.dollyOut(0.7);
    controls.update();
  }, []);

  // Keyboard zoom controls
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Check if user is typing in an input field
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        zoomBy("in");
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        zoomBy("out");
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [zoomBy]);

  // Early return AFTER all hooks
  if (vectorRows.length === 0) {
    return (
      <div className={vectorGraphEmpty}>
        <p>No players match the selected criteria.</p>
        <p>Try adjusting the minimum sets threshold or selecting a different season.</p>
      </div>
    );
  }

  return (
    <div className={vectorGraph3d}>
      {/* Search Bar */}
      <div className={playerSearchContainer}>
        <input
          type="text"
          className={playerSearchInput}
          placeholder="Search players..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchResults.length > 0 && (
          <div className={playerSearchResults}>
            {searchResults.slice(0, 5).map((player) => (
              <div
                key={player.playerId}
                className={playerSearchResultItem}
                onClick={() => handleSearchSelect(player)}
              >
                {player.playerName}
              </div>
            ))}
            {searchResults.length > 5 && (
              <div className={playerSearchResultMore}>
                +{searchResults.length - 5} more
              </div>
            )}
          </div>
        )}
      </div>

      {/* Archetype Legend */}
      {archetypeCounts.length > 0 && (
        <>
          <div
            className={`${archetypeLegend} ${legendHidden ? "[transform:translateX(calc(-100%_+_40px))]" : "[transform:translateX(0)]"}`}
            ref={legendRef}
          >
            <div
              className={
                legendHidden
                  ? "hidden upto-md:grid upto-md:grid-cols-2 upto-md:gap-x-1 upto-md:gap-y-1"
                  : "flex flex-col gap-[0.5rem] upto-md:grid upto-md:grid-cols-2 upto-md:gap-x-1 upto-md:gap-y-1"
              }
            >
              {(clickedArchetype
                ? [
                    ...archetypeCounts.filter((entry) => entry.archetype.id === clickedArchetype),
                    ...archetypeCounts.filter((entry) => entry.archetype.id !== clickedArchetype),
                  ]
                : archetypeCounts
              ).map(({ archetype, count }, index) => (
                <React.Fragment key={archetype.id}>
                  <button
                    type="button"
                    className={`${archetypeLegendItem} min-w-0 border-0 bg-transparent p-0 text-left${clickedArchetype === archetype.id ? " bg-[#2a2a2a] upto-md:col-span-2" : ""}`}
                    onClick={() => {
                      const next = clickedArchetype === archetype.id ? null : archetype.id;
                      setClickedArchetype(next);
                      if (next) legendRef.current?.scrollTo({ top: 0 });
                    }}
                  >
                    <span
                      className={archetypeLegendColor}
                      style={{ backgroundColor: archetype.color }}
                    />
                    <span className={archetypeLegendName}>{archetype.name}</span>
                    <span className={archetypeLegendCount}>({count})</span>
                  </button>
                  {index === 0 && clickedArchetype === archetype.id ? (
                    <div className={archetypeLegendInlineDetail}>
                      <div className={archetypePopupDescription}>{archetype.description}</div>
                    </div>
                  ) : null}
                </React.Fragment>
              ))}
            </div>
          </div>
          <button
            className={`${archetypeLegendToggle} ${legendHidden ? "left-[0.75rem]" : "left-[calc(1rem_+_224px_+_1.5rem)]"}`}
            onClick={() => setLegendHidden(!legendHidden)}
            title={legendHidden ? "Show legend" : "Hide legend"}
          >
            {legendHidden ? '>' : '<'}
          </button>
        </>
      )}
      <div className={vectorGraphCanvas}>
      <Canvas
        camera={{
          position: [centerX + cameraDistance, centerY + cameraDistance, centerZ + cameraDistance],
          fov: 50
        }}
        style={{ touchAction: "none" }}
        onClick={handleCanvasClick}
        onCreated={({ camera, gl }) => {
          cameraRef.current = camera;
          gl.domElement.style.touchAction = "none";
        }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        <gridHelper args={[maxRange || 10, 10, "#888888", "#444444"]} />
        <axesHelper args={[maxRange || 5]} />
        {points.map(({ row, position }) => (
          <PlayerPoint
            key={row.playerId}
            vectorRow={row}
            position={position}
            onHover={(hovered, distance) => {
              handlePlayerHover(row, distance, hovered);
            }}
            onClick={() => handlePlayerClick(row)}
            isSelected={clickedPlayer?.playerId === row.playerId}
            isClosestHovered={closestHoveredPlayerId === row.playerId}
            archetype={archetypeAssignments.get(row.playerId) ?? null}
          />
        ))}
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.05}
          minDistance={maxRange * 0.5}
          maxDistance={maxRange * 5}
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          zoomSpeed={1}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
        />
      </Canvas>
      <div className={zoomControls}>
        <button
          type="button"
          className={zoomButton}
          onClick={() => zoomBy("in")}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className={zoomButton}
          onClick={() => zoomBy("out")}
          aria-label="Zoom out"
        >
          −
        </button>
      </div>
      </div>
      {!infoBoxHidden && (
        <div className={vectorGraphInfo}>
          <button 
            className={infoBoxToggle}
            onClick={() => setInfoBoxHidden(true)}
            title="Hide info panel"
            aria-label="Hide info panel"
          >
            ×
          </button>
          
          <div className={infoSection}>
            <button
              type="button"
              className={`${infoSectionHeader} ${playerInfoCollapsed ? "mb-0" : "mb-[0.5rem]"} w-full appearance-none border-0 bg-transparent p-0 text-left`}
              onClick={() => setPlayerInfoCollapsed(!playerInfoCollapsed)}
              aria-expanded={!playerInfoCollapsed}
            >
              <h4 className={infoSectionHeaderTitle}>Player Info</h4>
              <span className={collapseIcon}>{playerInfoCollapsed ? '▶' : '▼'}</span>
            </button>
            {!playerInfoCollapsed && (() => {
              // Prioritize clicked player over hovered player
              const displayPlayer = clickedPlayer || hoveredPlayer;
              if (!displayPlayer) return <p className={note}>Hover or click a player to see info</p>;
              
              return (
                <div className={hoveredPlayerInfo}>
                  <div className={playerInfoHeader}>
                    <h4 className={playerInfoHeaderTitle}>{displayPlayer.playerName}</h4>
                    {clickedPlayer && clickedPlayer.playerId === displayPlayer.playerId && (
                      <span className={selectedBadge}>Selected</span>
                    )}
                  </div>
                  <p>Season: {displayPlayer.seasonNumber}</p>
                  <p>Sets Played: {displayPlayer.setsPlayed}</p>
                  {clickedPlayer && clickedPlayer.playerId === displayPlayer.playerId && (
                    <>
                      {(() => {
                        const archetype = archetypeAssignments.get(displayPlayer.playerId);
                        if (archetype) {
                          const archetypePlayers = vectorRows.filter(
                            row => archetypeAssignments.get(row.playerId)?.id === archetype.id
                          );
                          return (
                            <div className={clusterInfo}>
                              <p>
                                <strong>Archetype:</strong> {archetype.name}
                                <span 
                                  className={clusterColorIndicator}
                                  style={{ backgroundColor: archetype.color }}
                                />
                                ({archetypePlayers.length} players)
                              </p>
                            </div>
                          );
                        }
                        return null;
                      })()}
                      {similarPlayers.closest && (
                        <div className={similarityInfo}>
                          <p><strong>Most Similar:</strong> {similarPlayers.closest.playerName}</p>
                        </div>
                      )}
                      {similarPlayers.farthest && (
                        <div className={similarityInfo}>
                          <p><strong>Least Similar:</strong> {similarPlayers.farthest.playerName}</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })()}
          </div>
          
          <div className={infoSection}>
            <button
              type="button"
              className={`${infoSectionHeader} ${controlsCollapsed ? "mb-0" : "mb-[0.5rem]"} w-full appearance-none border-0 bg-transparent p-0 text-left`}
              onClick={() => setControlsCollapsed(!controlsCollapsed)}
              aria-expanded={!controlsCollapsed}
            >
              <h4 className={infoSectionHeaderTitle}>Controls</h4>
              <span className={collapseIcon}>{controlsCollapsed ? '▶' : '▼'}</span>
            </button>
            {!controlsCollapsed && (
              <ul>
                <li>Rotate: Drag with one finger</li>
                <li>Pan: Two fingers, or right-click drag</li>
                <li>Zoom: Pinch, scroll, or + / −</li>
                <li>View player info: Tap a point</li>
              </ul>
            )}
          </div>
        </div>
      )}
      {infoBoxHidden && (
        <button 
          className={infoBoxShowButton}
          onClick={() => setInfoBoxHidden(false)}
          title="Show info panel"
          aria-label="Show info panel"
        >
          ℹ
        </button>
      )}
    </div>
  );
}

export function VectorGraphPage({
  players,
  seasons,
}: {
  players: VectorGraphPlayer[];
  seasons: { id: number; seasonNumber: number; theme: string | null }[];
}) {
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number | null>(null);
  const [minSetsPlayed, setMinSetsPlayed] = useState<number>(DEFAULT_MIN_SETS);

  // Auto-select first season when seasons load
  React.useEffect(() => {
    if (seasons && seasons.length > 0 && selectedSeasonNumber === null) {
      const sortedSeasons = [...seasons].sort((a, b) => b.seasonNumber - a.seasonNumber);
      const latest = sortedSeasons[0];
      if (latest) setSelectedSeasonNumber(latest.seasonNumber);
    }
  }, [seasons, selectedSeasonNumber]);

  // Compute vectors for selected season
  const vectorRows = useMemo(() => {
    if (!players || !selectedSeasonNumber) {
      return [];
    }
    return buildSeasonVectors(players, selectedSeasonNumber, minSetsPlayed);
  }, [players, selectedSeasonNumber, minSetsPlayed]);

  if (seasons.length === 0) {
    return (
      <div className={vectorGraphPage}>
        <div className={statusContainer}>
          <h2 className={statusTitle}>No Data Available</h2>
          <p className={errorText}>No seasons found. Please ensure data is available in the database.</p>
        </div>
      </div>
    );
  }

  const sortedSeasons = [...seasons].sort((a, b) => b.seasonNumber - a.seasonNumber);

  return (
    <div className={vectorGraphPage}>
      <div className={vectorGraphHeader}>
        <h1 className={vectorGraphHeaderTitle}>Player Stats Vectorization</h1>
        <p className={vectorGraphSubtitle}>
          Explore player statistical profiles in 3D space. Each point represents a player's normalized
          performance across multiple statistical dimensions.
        </p>
      </div>

      <div className={vectorGraphControls}>
        <div className={controlGroup}>
          <label htmlFor="season-select">Season:</label>
          <select
            id="season-select"
            value={selectedSeasonNumber || ""}
            onChange={(e) => setSelectedSeasonNumber(Number(e.target.value))}
            className={controlSelect}
          >
            {sortedSeasons.map((season) => (
              <option key={season.id} value={season.seasonNumber}>
                Season {season.seasonNumber} {season.theme ? `- ${season.theme}` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className={controlGroup}>
          <label htmlFor="min-sets-slider">
            Minimum Sets Played: <strong>{minSetsPlayed}</strong>
          </label>
          <input
            id="min-sets-slider"
            type="range"
            min="1"
            max="50"
            value={minSetsPlayed}
            onChange={(e) => setMinSetsPlayed(Number(e.target.value))}
            className={controlSlider}
          />
          <div className={sliderLabels}>
            <span>1</span>
            <span>25</span>
            <span>50</span>
          </div>
        </div>

        <div className={controlGroup}>
          <label>Players in Graph:</label>
          <div className={statValueLarge}>{vectorRows.length}</div>
        </div>
      </div>

      {/* PCA Components Row */}
      {(() => {
        // Compute PCA to get the model
        const zVectors = vectorRows.map(row => row.zVector);
        const { model } = vectorRows.length > 0 ? computePCA3D(zVectors) : { model: null };
        
        if (!model?.components || model.components.length === 0) {
          return null;
        }

        // Helper to format feature names
        const formatFeatureName = (key: string): string => {
          const names: Record<string, string> = {
            spikeKillsPerSet: "Spike Kills/Set",
            spikeAttemptsPerSet: "Spike Attempts/Set",
            apeKillsPerSet: "APE Kills/Set",
            apeAttemptsPerSet: "APE Attempts/Set",
            blocksPerSet: "Blocks/Set",
            assistsPerSet: "Assists/Set",
            acesPerSet: "Aces/Set",
            digsPerSet: "Digs/Set",
            blockFollowsPerSet: "Block Follows/Set",
            spikingErrorsPerSet: "Spiking Errors/Set",
            settingErrorsPerSet: "Setting Errors/Set",
            servingErrorsPerSet: "Serving Errors/Set",
            miscErrorsPerSet: "Misc Errors/Set"
          };
          return names[key] || key;
        };

        // Get top 4 features for each PC (by absolute value) - 12 dimensions / 3 PCs = 4 per PC
        const getTopFeatures = (component: number[], count: number = 4) => {
          const allFeatures = VECTOR_FEATURE_ORDER.map((key, idx) => ({
            key,
            weight: component[idx] || 0,
            absWeight: Math.abs(component[idx] || 0)
          }));
          
          // Find max weight across ALL features in this component for proper normalization
          const maxWeight = Math.max(...allFeatures.map(f => f.absWeight));
          
          // Get top features sorted by absolute weight
          const topFeatures = [...allFeatures]
            .sort((a, b) => b.absWeight - a.absWeight)
            .slice(0, count);
          
          // Find min and max weights in the top features for better color distribution
          const topWeights = topFeatures.map(f => f.absWeight);
          const minTopWeight = Math.min(...topWeights);
          const maxTopWeight = Math.max(...topWeights);
          const weightRange = maxTopWeight - minTopWeight;
          
          return topFeatures.map(f => {
            const sign = f.weight >= 0 ? '+' : '-';
            // Normalize to 0-1 range within the top features, with better distribution
            // Use the full component's max weight as reference, but scale within top features
            let normalizedWeight = 0;
            if (maxWeight > 0) {
              if (weightRange > 0) {
                // Map to 0.3-1.0 range for better visual distinction
                normalizedWeight = 0.3 + ((f.absWeight - minTopWeight) / weightRange) * 0.7;
              } else {
                // All top features have same weight, give them all medium-high opacity
                normalizedWeight = 0.7;
              }
            }
            return {
              text: `${sign}${formatFeatureName(f.key)}`,
              weight: normalizedWeight,
              absWeight: f.absWeight
            };
          });
        };

        const pc1Features = model.components[0] ? getTopFeatures(model.components[0]) : [];
        const pc2Features = model.components[1] ? getTopFeatures(model.components[1]) : [];
        const pc3Features = model.components[2] ? getTopFeatures(model.components[2]) : [];

        return (
          <div className={vectorGraphControlsPca}>
            <div className={pcaComponent}>
              <label>PC1:</label>
              <div className={pcaDescription}>
                {pc1Features.map((feature, idx) => (
                  <span
                    key={idx}
                    className={pcaFeature}
                    style={{
                      opacity: 0.4 + (feature.weight * 0.6), // Range from 0.4 to 1.0
                      fontWeight: feature.weight > 0.7 ? 700 : feature.weight > 0.4 ? 600 : 500
                    }}
                  >
                    {feature.text}
                    {idx < pc1Features.length - 1 && ', '}
                  </span>
                ))}
              </div>
            </div>
            <div className={pcaComponent}>
              <label>PC2:</label>
              <div className={pcaDescription}>
                {pc2Features.map((feature, idx) => (
                  <span
                    key={idx}
                    className={pcaFeature}
                    style={{
                      opacity: 0.4 + (feature.weight * 0.6), // Range from 0.4 to 1.0
                      fontWeight: feature.weight > 0.7 ? 700 : feature.weight > 0.4 ? 600 : 500
                    }}
                  >
                    {feature.text}
                    {idx < pc2Features.length - 1 && ', '}
                  </span>
                ))}
              </div>
            </div>
            <div className={pcaComponent}>
              <label>PC3:</label>
              <div className={pcaDescription}>
                {pc3Features.map((feature, idx) => (
                  <span
                    key={idx}
                    className={pcaFeature}
                    style={{
                      opacity: 0.4 + (feature.weight * 0.6), // Range from 0.4 to 1.0
                      fontWeight: feature.weight > 0.7 ? 700 : feature.weight > 0.4 ? 600 : 500
                    }}
                  >
                    {feature.text}
                    {idx < pc3Features.length - 1 && ', '}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      <div className={vectorGraphContent}>
        <VectorGraph3D vectorRows={vectorRows} />
      </div>
    </div>
  );
};

