'use client';

import {
  BaseEdge,
  getBezierPath,
  type EdgeProps,
  EdgeLabelRenderer,
} from '@xyflow/react';

export function NormalEdge(props: EdgeProps) {
  const { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, label } = props;
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        path={edgePath}
        style={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 2 }}
        markerEnd="url(#arrow)"
      />
      {label && (
        <EdgeLabelRenderer>
          <div
            className="absolute text-xs bg-background px-1.5 py-0.5 rounded border text-muted-foreground"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all',
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export function ConditionalEdge(props: EdgeProps) {
  const { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, label } = props;
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        path={edgePath}
        style={{
          stroke: 'hsl(var(--muted-foreground))',
          strokeWidth: 2,
          strokeDasharray: '8 4',
        }}
        markerEnd="url(#arrow)"
      />
      {/* Diamond indicator */}
      <EdgeLabelRenderer>
        <div
          className="absolute"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: 'all',
          }}
        >
          <div className="w-4 h-4 bg-amber-400 border border-amber-600 rotate-45" />
          {label && (
            <span className="absolute top-5 left-1/2 -translate-x-1/2 text-xs bg-background px-1.5 py-0.5 rounded border text-muted-foreground whitespace-nowrap">
              {label}
            </span>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export function AnimatedEdge(props: EdgeProps) {
  const { sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, label } = props;
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        path={edgePath}
        style={{
          stroke: 'hsl(var(--primary))',
          strokeWidth: 2.5,
          animation: 'dashdraw 0.5s linear infinite',
          strokeDasharray: '8 4',
        }}
        markerEnd="url(#arrow-active)"
      />
      {label && (
        <EdgeLabelRenderer>
          <div
            className="absolute text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: 'all',
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
