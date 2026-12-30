import { useEffect, useMemo, useRef, useState } from 'react';
import Konva from 'konva';
import {
  Circle,
  Group,
  Image as KonvaImage,
  Layer,
  Line,
  Path,
  Rect,
  Stage,
  Transformer,
} from 'react-konva';
import { getGarmentModelById } from '../../data/garments';
import { getPrintMethodById } from '../../data/printMethods';
import {
  CustomDesignState,
  FabricDefinition,
  FabricWeavePattern,
  PatchShape,
  PlacedArtwork,
  ViewSide,
} from '../../types/studio';
import {
  canvasPxToCm,
  cmToCanvasPx,
  getCanvasMetricsForSide,
  isArtworkOutsideSafeArea,
} from '../../utils/unitConverter';

export const CANVAS_BASE_WIDTH = 500;
export const CANVAS_BASE_HEIGHT = 540;

interface GarmentCanvas2DProps {
  design: CustomDesignState;
  fabric: FabricDefinition;
  activeSide: ViewSide;
  selectedArtworkId: string | null;
  showSafeZone: boolean;
  onSelectArtwork: (id: string | null) => void;
  onUpdateArtwork: (id: string, patch: Partial<PlacedArtwork>) => void;
  onStageRef?: (stage: Konva.Stage | null) => void;
}

function createWeavePatternCanvas(pattern: FabricWeavePattern): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 24;
  c.height = 24;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  if (pattern === 'drill_diagonal') {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.2;
    for (let i = -24; i < 48; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 24, 24);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    for (let i = -21; i < 48; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 24, 24);
      ctx.stroke();
    }
  } else if (pattern === 'ripstop_grid') {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 24; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 24);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(24, i);
      ctx.stroke();
    }
  } else if (pattern === 'lacoste_pique') {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let y = 2; y < 24; y += 6) {
      for (let x = 2; x < 24; x += 6) {
        ctx.beginPath();
        ctx.arc(x + ((y / 6) % 2) * 3, y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, 0, 24, 12);
  }
  return c;
}

function getPatchClipPathData(w: number, h: number, shape: PatchShape): string {
  const hw = w / 2;
  const hh = h / 2;
  if (shape === 'circle') {
    const r = Math.min(hw, hh);
    return `M ${-r},0 A ${r},${r} 0 1,0 ${r},0 A ${r},${r} 0 1,0 ${-r},0 Z`;
  }
  if (shape === 'oval') {
    return `M ${-hw},0 A ${hw},${hh} 0 1,0 ${hw},0 A ${hw},${hh} 0 1,0 ${-hw},0 Z`;
  }
  if (shape === 'shield') {
    return `M ${-hw * 0.78},${-hh * 0.88} L ${hw * 0.78},${-hh * 0.88} Q ${hw * 0.9},${-hh * 0.88} ${hw * 0.9},${-hh * 0.72} L ${hw * 0.86},${hh * 0.14} Q ${hw * 0.72},${hh * 0.68} 0,${hh * 0.94} Q ${-hw * 0.72},${hh * 0.68} ${-hw * 0.86},${hh * 0.14} L ${-hw * 0.9},${-hh * 0.72} Q ${-hw * 0.9},${-hh * 0.88} ${-hw * 0.78},${-hh * 0.88} Z`;
  }
  // rounded_rect or auto
  const r = shape === 'rounded_rect' ? Math.min(w, h) * 0.16 : 4;
  return `M ${-hw + r},${-hh} L ${hw - r},${-hh} Q ${hw},${-hh} ${hw},${-hh + r} L ${hw},${hh - r} Q ${hw},${hh} ${hw - r},${hh} L ${-hw + r},${hh} Q ${-hw},${hh} ${-hw},${hh - r} L ${-hw},${-hh + r} Q ${-hw},${-hh} ${-hw + r},${-hh} Z`;
}

function ArtworkNode({
  artwork,
  canvasPhysicalWidthCm,
  isSelected,
  onSelect,
  onChange,
}: {
  artwork: PlacedArtwork;
  canvasPhysicalWidthCm: number;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<PlacedArtwork>) => void;
}) {
  const groupRef = useRef<Konva.Group>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    let active = true;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) setImgEl(img);
    };
    img.src = artwork.src;
    return () => {
      active = false;
    };
  }, [artwork.src]);

  useEffect(() => {
    if (isSelected && trRef.current && groupRef.current) {
      trRef.current.nodes([groupRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected, artwork.widthCm, artwork.heightCm, artwork.rotation]);

  const widthPx = cmToCanvasPx(
    artwork.widthCm,
    CANVAS_BASE_WIDTH,
    canvasPhysicalWidthCm
  );
  const heightPx = cmToCanvasPx(
    artwork.heightCm,
    CANVAS_BASE_WIDTH,
    canvasPhysicalWidthCm
  );
  const posX = artwork.x * CANVAS_BASE_WIDTH;
  const posY = artwork.y * CANVAS_BASE_HEIGHT;

  const printDef = getPrintMethodById(artwork.printMethod);
  const isPatch =
    artwork.printMethod === 'patch_bordir' ||
    artwork.printMethod === 'patch_woven' ||
    artwork.patch.enabled;

  const patchPath = useMemo(
    () => getPatchClipPathData(widthPx + 10, heightPx + 10, artwork.patch.shape),
    [widthPx, heightPx, artwork.patch.shape]
  );

  const stitchDash =
    artwork.patch.edge === 'merrow'
      ? [5, 3]
      : artwork.patch.edge === 'satin'
        ? [2, 1.5]
        : undefined;

  const stitchWidth =
    artwork.patch.edge === 'merrow' ? 4.5 : artwork.patch.edge === 'satin' ? 3 : 1.4;

  return (
    <>
      <Group
        ref={groupRef}
        x={posX}
        y={posY}
        rotation={artwork.rotation}
        scaleX={artwork.flipX ? -1 : 1}
        draggable
        onClick={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onTap={(e) => {
          e.cancelBubble = true;
          onSelect();
        }}
        onDragEnd={(e) => {
          const nx = Math.min(0.92, Math.max(0.08, e.target.x() / CANVAS_BASE_WIDTH));
          const ny = Math.min(0.92, Math.max(0.08, e.target.y() / CANVAS_BASE_HEIGHT));
          onChange({ x: nx, y: ny });
        }}
        onTransformEnd={() => {
          const node = groupRef.current;
          if (!node) return;
          const sx = Math.abs(node.scaleX());
          const sy = Math.abs(node.scaleY());
          node.scaleX(artwork.flipX ? -1 : 1);
          node.scaleY(1);

          const nextW = canvasPxToCm(
            Math.max(18, widthPx * sx),
            CANVAS_BASE_WIDTH,
            canvasPhysicalWidthCm
          );
          const nextH = canvasPxToCm(
            Math.max(14, heightPx * sy),
            CANVAS_BASE_WIDTH,
            canvasPhysicalWidthCm
          );

          onChange({
            x: Math.min(0.92, Math.max(0.08, node.x() / CANVAS_BASE_WIDTH)),
            y: Math.min(0.92, Math.max(0.08, node.y() / CANVAS_BASE_HEIGHT)),
            widthCm: nextW,
            heightCm: nextH,
            rotation: Math.round(node.rotation()),
          });
        }}
      >
        {/* Patch Backing & Stitched Border */}
        {isPatch && (
          <Path
            data={patchPath}
            fill={artwork.patch.backingColor ?? 'rgba(248, 244, 238, 0.92)'}
            stroke={artwork.patch.borderColor || '#1E1916'}
            strokeWidth={stitchWidth}
            dash={stitchDash}
            shadowColor="rgba(30,25,22,0.45)"
            shadowBlur={6}
            shadowOffset={{ x: 0, y: 2 }}
          />
        )}

        {/* Placed Artwork Image */}
        {imgEl && (
          <KonvaImage
            image={imgEl}
            x={-widthPx / 2}
            y={-heightPx / 2}
            width={widthPx}
            height={heightPx}
            opacity={printDef.visualEffect.opacity}
            globalCompositeOperation={
              printDef.visualEffect.blendMode === 'multiply' ? 'multiply' : 'source-over'
            }
            shadowColor={
              printDef.visualEffect.hasThreadTexture
                ? 'rgba(30,25,22,0.4)'
                : printDef.visualEffect.hasGlossHighlight
                  ? 'rgba(0,0,0,0.18)'
                  : undefined
            }
            shadowBlur={printDef.visualEffect.hasThreadTexture ? 2.5 : 1}
            shadowOffset={{ x: 0.5, y: 1 }}
          />
        )}

        {/* Simulated Thread Emboss Lines for Embroidery / Patch Bordir */}
        {(printDef.visualEffect.hasThreadTexture ||
          (isPatch && artwork.patch.style === 'bordir')) && (
          <Rect
            x={-widthPx / 2}
            y={-heightPx / 2}
            width={widthPx}
            height={heightPx}
            fill="rgba(255,255,255,0.06)"
            listening={false}
          />
        )}
      </Group>

      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled
          keepRatio={false}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 18 || newBox.height < 14) return oldBox;
            return newBox;
          }}
          borderStroke="#1E1916"
          borderDash={[4, 3]}
          anchorStroke="#1E1916"
          anchorFill="#F8F2EC"
          anchorSize={8}
        />
      )}
    </>
  );
}

export function GarmentCanvas2D({
  design,
  fabric,
  activeSide,
  selectedArtworkId,
  showSafeZone,
  onSelectArtwork,
  onUpdateArtwork,
  onStageRef,
}: GarmentCanvas2DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const [stageScale, setStageScale] = useState(1);

  useEffect(() => {
    onStageRef?.(stageRef.current);
    return () => onStageRef?.(null);
  }, [onStageRef]);

  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      const availableW = containerRef.current.clientWidth;
      const scale = Math.min(1, Math.max(0.58, availableW / CANVAS_BASE_WIDTH));
      setStageScale(scale);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const modelDef = useMemo(() => getGarmentModelById(design.modelId), [design.modelId]);
  const metrics = useMemo(
    () => getCanvasMetricsForSide(modelDef, activeSide),
    [modelDef, activeSide]
  );

  const weaveCanvas = useMemo(
    () => createWeavePatternCanvas(fabric.weavePattern),
    [fabric.weavePattern]
  );

  const sideArtworks = useMemo(
    () => design.artworks.filter((a) => a.side === activeSide),
    [design.artworks, activeSide]
  );

  const selectedArtwork = sideArtworks.find((a) => a.id === selectedArtworkId) ?? null;
  const selectedOutsideSafe = selectedArtwork
    ? isArtworkOutsideSafeArea(
        selectedArtwork.x,
        selectedArtwork.y,
        selectedArtwork.widthCm,
        selectedArtwork.heightCm,
        metrics
      )
    : false;

  const isSleeveView = activeSide === 'left_sleeve' || activeSide === 'right_sleeve';
  const bodyColor = activeSide === 'back' ? design.colors.back : design.colors.front;
  const sleeveColor =
    activeSide === 'right_sleeve' ? design.colors.sleeveR : design.colors.sleeveL;

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center">
      <div
        style={{
          width: CANVAS_BASE_WIDTH * stageScale,
          height: CANVAS_BASE_HEIGHT * stageScale,
        }}
        className="relative select-none"
      >
        <Stage
          ref={stageRef}
          width={CANVAS_BASE_WIDTH * stageScale}
          height={CANVAS_BASE_HEIGHT * stageScale}
          scaleX={stageScale}
          scaleY={stageScale}
          onMouseDown={(e) => {
            if (e.target === e.target.getStage()) {
              onSelectArtwork(null);
            }
          }}
          onTouchStart={(e) => {
            if (e.target === e.target.getStage()) {
              onSelectArtwork(null);
            }
          }}
        >
          {/* LAYER 1: GARMENT BASE SILHOUETTE & FABRIC WEAVE OVERLAY */}
          <Layer>
            {isSleeveView ? (
              <Group>
                {/* Focused Sleeve Shape */}
                <Path
                  data="M 160 65 L 340 65 L 385 415 L 115 415 Z"
                  fill={sleeveColor}
                  stroke="#1E1916"
                  strokeOpacity={0.28}
                  strokeWidth={1.6}
                  shadowColor="rgba(35,24,14,0.18)"
                  shadowBlur={24}
                  shadowOffset={{ x: 0, y: 12 }}
                />
                {/* Weave Overlay */}
                <Path
                  data="M 160 65 L 340 65 L 385 415 L 115 415 Z"
                  fillPatternImage={weaveCanvas as unknown as HTMLImageElement}
                  listening={false}
                />
                {/* Cuff */}
                <Rect
                  x={115}
                  y={415}
                  width={270}
                  height={42}
                  cornerRadius={4}
                  fill={design.colors.cuff}
                  stroke="#1E1916"
                  strokeOpacity={0.28}
                  strokeWidth={1.5}
                />
                {/* Skoder Button Strap for PDH */}
                {design.sleeve === 'panjang_skoder' && (
                  <Group>
                    <Rect
                      x={232}
                      y={245}
                      width={36}
                      height={102}
                      cornerRadius={8}
                      fill={design.colors.piping}
                      stroke="#1E1916"
                      strokeOpacity={0.25}
                      strokeWidth={1.2}
                    />
                    <Circle x={250} y={263} radius={5} fill={design.colors.buttons} />
                  </Group>
                )}
                {/* Pen Slot on Left Sleeve */}
                {activeSide === 'left_sleeve' && design.hasPenSlot && (
                  <Group>
                    <Rect
                      x={208}
                      y={180}
                      width={36}
                      height={88}
                      cornerRadius={4}
                      fill={sleeveColor}
                      stroke="#1E1916"
                      strokeOpacity={0.38}
                      strokeWidth={1.2}
                    />
                    <Line
                      points={[226, 180, 226, 268]}
                      stroke="#1E1916"
                      strokeOpacity={0.3}
                      dash={[3, 2]}
                    />
                  </Group>
                )}
              </Group>
            ) : (
              <Group>
                {/* Left Sleeve */}
                <Path
                  data={
                    design.sleeve === 'pendek'
                      ? 'M 122 102 L 42 214 L 94 252 L 138 184 Z'
                      : 'M 122 102 L 32 392 L 94 408 L 140 192 Z'
                  }
                  fill={design.colors.sleeveL}
                  stroke="#1E1916"
                  strokeOpacity={0.25}
                  strokeWidth={1.6}
                />
                <Path
                  data={
                    design.sleeve === 'pendek'
                      ? 'M 122 102 L 42 214 L 94 252 L 138 184 Z'
                      : 'M 122 102 L 32 392 L 94 408 L 140 192 Z'
                  }
                  fillPatternImage={weaveCanvas as unknown as HTMLImageElement}
                  listening={false}
                />

                {/* Right Sleeve */}
                <Path
                  data={
                    design.sleeve === 'pendek'
                      ? 'M 378 102 L 458 214 L 406 252 L 362 184 Z'
                      : 'M 378 102 L 468 392 L 406 408 L 360 192 Z'
                  }
                  fill={design.colors.sleeveR}
                  stroke="#1E1916"
                  strokeOpacity={0.25}
                  strokeWidth={1.6}
                />
                <Path
                  data={
                    design.sleeve === 'pendek'
                      ? 'M 378 102 L 458 214 L 406 252 L 362 184 Z'
                      : 'M 378 102 L 468 392 L 406 408 L 360 192 Z'
                  }
                  fillPatternImage={weaveCanvas as unknown as HTMLImageElement}
                  listening={false}
                />

                {/* Sleeve Cuffs / Rib */}
                {design.sleeve !== 'pendek' ? (
                  <>
                    <Line
                      points={[32, 392, 94, 408, 88, 432, 26, 416]}
                      closed
                      fill={design.colors.cuff}
                      stroke="#1E1916"
                      strokeOpacity={0.25}
                      strokeWidth={1.2}
                    />
                    <Line
                      points={[468, 392, 406, 408, 412, 432, 474, 416]}
                      closed
                      fill={design.colors.cuff}
                      stroke="#1E1916"
                      strokeOpacity={0.25}
                      strokeWidth={1.2}
                    />
                  </>
                ) : (
                  design.modelId === 'polo' && (
                    <>
                      <Line
                        points={[42, 214, 94, 252, 87, 262, 35, 224]}
                        closed
                        fill={design.colors.cuff}
                      />
                      <Line
                        points={[458, 214, 406, 252, 413, 262, 465, 224]}
                        closed
                        fill={design.colors.cuff}
                      />
                    </>
                  )
                )}

                {/* Torso Body */}
                <Path
                  data="M 122 100 L 194 74 L 306 74 L 378 100 L 368 476 Q 250 492 132 476 Z"
                  fill={bodyColor}
                  stroke="#1E1916"
                  strokeOpacity={0.28}
                  strokeWidth={1.7}
                  shadowColor="rgba(35,24,14,0.18)"
                  shadowBlur={24}
                  shadowOffset={{ x: 0, y: 12 }}
                />
                <Path
                  data="M 122 100 L 194 74 L 306 74 L 378 100 L 368 476 Q 250 492 132 476 Z"
                  fillPatternImage={weaveCanvas as unknown as HTMLImageElement}
                  listening={false}
                />

                {/* Epaulettes (Lidah Bahu PDH) */}
                {design.hasEpaulette && (
                  <>
                    <Line
                      points={[128, 98, 190, 77, 187, 94, 131, 114]}
                      closed
                      fill={design.colors.piping}
                      stroke="#1E1916"
                      strokeOpacity={0.25}
                      strokeWidth={1.1}
                    />
                    <Circle x={181} y={87} radius={3.5} fill={design.colors.buttons} />
                    <Line
                      points={[372, 98, 310, 77, 313, 94, 369, 114]}
                      closed
                      fill={design.colors.piping}
                      stroke="#1E1916"
                      strokeOpacity={0.25}
                      strokeWidth={1.1}
                    />
                    <Circle x={319} y={87} radius={3.5} fill={design.colors.buttons} />
                  </>
                )}

                {/* Collar */}
                {design.collar === 'shanghai' ? (
                  <Path
                    data="M 192 72 Q 250 92 308 72 L 304 94 Q 250 110 196 94 Z"
                    fill={design.colors.collar}
                    stroke="#1E1916"
                    strokeOpacity={0.3}
                    strokeWidth={1.4}
                  />
                ) : design.collar === 'camp' ? (
                  <Path
                    data="M 192 74 L 250 128 L 308 74 L 288 56 L 250 78 L 212 56 Z"
                    fill={design.colors.collar}
                    stroke="#1E1916"
                    strokeOpacity={0.3}
                    strokeWidth={1.4}
                  />
                ) : (
                  <Path
                    data="M 192 72 L 250 118 L 308 72 L 292 56 L 208 56 Z"
                    fill={design.colors.collar}
                    stroke="#1E1916"
                    strokeOpacity={0.3}
                    strokeWidth={1.4}
                  />
                )}

                {/* Front Placket, Piping, Buttons & Pocket */}
                {activeSide === 'front' && (
                  <Group>
                    <Rect
                      x={241}
                      y={104}
                      width={18}
                      height={design.modelId === 'polo' ? 116 : 374}
                      fill={design.colors.piping}
                      opacity={0.24}
                    />
                    <Line
                      points={[
                        241,
                        104,
                        241,
                        design.modelId === 'polo' ? 220 : 478,
                      ]}
                      stroke={design.colors.piping}
                      strokeWidth={1.4}
                      opacity={0.65}
                    />
                    {(design.modelId === 'polo'
                      ? [128, 162, 196]
                      : [134, 194, 254, 314, 374, 434]
                    ).map((cy) => (
                      <Circle
                        key={cy}
                        x={250}
                        y={cy}
                        radius={4.2}
                        fill={design.colors.buttons}
                        stroke="rgba(255,255,255,0.45)"
                        strokeWidth={0.8}
                      />
                    ))}

                    {/* Chest Pocket */}
                    {design.pocket !== 'tanpa' && (
                      <Group>
                        {design.pocket === 'bobok' ? (
                          <Rect
                            x={286}
                            y={178}
                            width={54}
                            height={10}
                            cornerRadius={2}
                            fill={design.colors.piping}
                            stroke="#1E1916"
                            strokeOpacity={0.3}
                          />
                        ) : (
                          <>
                            <Rect
                              x={286}
                              y={176}
                              width={56}
                              height={64}
                              cornerRadius={[3, 3, 10, 10]}
                              fill={design.colors.pocket}
                              stroke="#1E1916"
                              strokeOpacity={0.32}
                              strokeWidth={1.3}
                            />
                            {design.pocket === 'tutup_kancing' && (
                              <>
                                <Line
                                  points={[285, 176, 343, 176, 343, 194, 314, 203, 285, 194]}
                                  closed
                                  fill={design.colors.piping}
                                  opacity={0.88}
                                />
                                <Circle x={314} y={191} radius={3.2} fill={design.colors.buttons} />
                              </>
                            )}
                            {design.hasPenSlot && (
                              <Line
                                points={[300, 176, 300, 238]}
                                stroke="#1E1916"
                                strokeOpacity={0.35}
                                dash={[3, 2]}
                              />
                            )}
                          </>
                        )}
                      </Group>
                    )}
                  </Group>
                )}

                {/* Back Yoke & Airflow Vent */}
                {activeSide === 'back' && (
                  <Group>
                    <Line
                      points={[130, 144, 370, 144]}
                      stroke="#1E1916"
                      strokeOpacity={0.22}
                      strokeWidth={1.3}
                    />
                    {design.hasBackVent && (
                      <Line
                        points={[142, 188, 358, 188]}
                        stroke={design.colors.piping}
                        strokeWidth={3}
                        dash={[8, 5]}
                      />
                    )}
                  </Group>
                )}
              </Group>
            )}
          </Layer>

          {/* LAYER 2: SAFE PRINT / EMBROIDERY AREA GUIDE */}
          {showSafeZone && (
            <Layer listening={false}>
              <Rect
                x={metrics.minX * CANVAS_BASE_WIDTH}
                y={metrics.minY * CANVAS_BASE_HEIGHT}
                width={(metrics.maxX - metrics.minX) * CANVAS_BASE_WIDTH}
                height={(metrics.maxY - metrics.minY) * CANVAS_BASE_HEIGHT}
                stroke={selectedOutsideSafe ? '#B91C1C' : '#8E6D4B'}
                strokeWidth={1.25}
                dash={[6, 4]}
                cornerRadius={12}
              />
            </Layer>
          )}

          {/* LAYER 3: INTERACTIVE PLACED ARTWORKS */}
          <Layer>
            {sideArtworks.map((art) => (
              <ArtworkNode
                key={art.id}
                artwork={art}
                canvasPhysicalWidthCm={metrics.canvasPhysicalWidthCm}
                isSelected={art.id === selectedArtworkId}
                onSelect={() => onSelectArtwork(art.id)}
                onChange={(patch) => onUpdateArtwork(art.id, patch)}
              />
            ))}
          </Layer>
        </Stage>
      </div>

      {selectedOutsideSafe && (
        <p className="mt-2 rounded-full bg-[#FEECEB] border border-[#F2B8B5] px-3.5 py-1 text-[11px] font-semibold text-[#9F2D20]">
          Perhatian: Posisi logo melewati garis batas area aman jahit/bordir.
        </p>
      )}
    </div>
  );
}
