"use client";

import type { FlowLink, FlowNode, FlowNodeId, GrossFlow } from "@finvesting/core";

type Props = {
  flow: GrossFlow;
};

type Box = { x: number; y: number; w: number; h: number };

const BOX_W = 152;
const COL_GAP = 72;
const PAD = 20;
const COL_GAP_Y = 14;
/** 가장 큰 금액이 이 높이(px)가 되도록 비례. 최소 높이로 부풀리지 않는다. */
const MAX_BAND = 120;

const COLUMNS: FlowNodeId[][] = [
  ["gross"],
  ["tax_insurance", "net"],
  ["fixed", "variable", "saving", "remain"],
];

/** 금액 비례 Sankey 띠 (위·아래 베지어로 닫힌 면). */
function ribbonPath(
  x0: number,
  y0Top: number,
  y0Bot: number,
  x1: number,
  y1Top: number,
  y1Bot: number,
): string {
  const mx = (x0 + x1) / 2;
  return [
    `M ${x0} ${y0Top}`,
    `C ${mx} ${y0Top}, ${mx} ${y1Top}, ${x1} ${y1Top}`,
    `L ${x1} ${y1Bot}`,
    `C ${mx} ${y1Bot}, ${mx} ${y0Bot}, ${x0} ${y0Bot}`,
    "Z",
  ].join(" ");
}

function layoutBoxes(
  present: Set<FlowNodeId>,
  byId: Map<FlowNodeId, FlowNode>,
  pxPerWon: number,
): Map<FlowNodeId, Box> {
  const boxes = new Map<FlowNodeId, Box>();
  COLUMNS.forEach((colIds, col) => {
    const ids = colIds.filter((id) => present.has(id));
    let y = PAD;
    for (const id of ids) {
      const amount = byId.get(id)?.amount ?? 0;
      const h = Math.max(14, amount * pxPerWon);
      boxes.set(id, { x: PAD + col * (BOX_W + COL_GAP), y, w: BOX_W, h });
      y += h + COL_GAP_Y;
    }
  });
  return boxes;
}

/**
 * 출발 노드 오른쪽 변을 나가는 링크 금액 비율로 나눠,
 * 도착 노드 왼쪽 변은 통째로(또는 들어오는 비율로) 맞춘다.
 */
function buildRibbons(
  links: FlowLink[],
  boxes: Map<FlowNodeId, Box>,
): Array<{ key: string; d: string; amount: number }> {
  const outLinks = new Map<FlowNodeId, FlowLink[]>();
  const inLinks = new Map<FlowNodeId, FlowLink[]>();
  for (const l of links) {
    if (!boxes.has(l.from) || !boxes.has(l.to)) continue;
    outLinks.set(l.from, [...(outLinks.get(l.from) ?? []), l]);
    inLinks.set(l.to, [...(inLinks.get(l.to) ?? []), l]);
  }

  const outCursor = new Map<FlowNodeId, number>();
  const inCursor = new Map<FlowNodeId, number>();
  const ribbons: Array<{ key: string; d: string; amount: number }> = [];

  for (const [fromId, outs] of outLinks) {
    const from = boxes.get(fromId)!;
    const outTotal = outs.reduce((s, l) => s + l.amount, 0) || 1;
    for (const l of outs) {
      const to = boxes.get(l.to)!;
      const ins = inLinks.get(l.to) ?? [l];
      const inTotal = ins.reduce((s, x) => s + x.amount, 0) || 1;

      const outH = (l.amount / outTotal) * from.h;
      const inH = (l.amount / inTotal) * to.h;
      const y0 = outCursor.get(fromId) ?? from.y;
      const y1 = inCursor.get(l.to) ?? to.y;
      outCursor.set(fromId, y0 + outH);
      inCursor.set(l.to, y1 + inH);

      ribbons.push({
        key: `${l.from}->${l.to}`,
        amount: l.amount,
        d: ribbonPath(from.x + from.w, y0, y0 + outH, to.x, y1, y1 + inH),
      });
    }
  }
  return ribbons;
}

export function GrossFlowSvg({ flow }: Props) {
  if (flow.status === "todo") {
    return (
      <p className="muted settle-todo">
        흐름 그림 데이터는 <code>buildGrossFlowLinks</code>를 채우면 여기에 그려집니다.
      </p>
    );
  }
  if (flow.status === "empty" || flow.nodes.length === 0) {
    return <p className="muted">그릴 급여·현금흐름이 없습니다.</p>;
  }

  const byId = new Map<FlowNodeId, FlowNode>(flow.nodes.map((n) => [n.id, n]));
  const present = new Set(flow.nodes.map((n) => n.id));
  const maxAmount = Math.max(1, ...flow.nodes.map((n) => n.amount));
  const pxPerWon = MAX_BAND / maxAmount;
  const boxes = layoutBoxes(present, byId, pxPerWon);

  const drawableLinks = flow.links.filter(
    (l) => boxes.has(l.from) && boxes.has(l.to) && l.amount > 0,
  );
  const ribbons = buildRibbons(drawableLinks, boxes);

  let maxBottom = 0;
  let maxRight = 0;
  for (const b of boxes.values()) {
    maxBottom = Math.max(maxBottom, b.y + b.h);
    maxRight = Math.max(maxRight, b.x + b.w);
  }
  const w = maxRight + PAD;
  const h = maxBottom + PAD;

  return (
    <svg className="settle-flow-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="돈의 흐름">
      {ribbons.map((r) => (
        <path key={r.key} d={r.d} className="settle-flow-ribbon" />
      ))}

      {[...boxes.entries()].map(([id, b]) => {
        const n = byId.get(id)!;
        const compact = b.h < 40;
        return (
          <g key={id} transform={`translate(${b.x},${b.y})`}>
            <rect width={b.w} height={b.h} rx={6} className="settle-flow-node" />
            {compact ? (
              <text x={10} y={b.h / 2 + 4} className="settle-flow-amount">
                {n.label} {n.amount.toLocaleString("ko-KR")}원
              </text>
            ) : (
              <>
                <text x={10} y={18} className="settle-flow-label">
                  {n.label}
                </text>
                <text x={10} y={36} className="settle-flow-amount">
                  {n.amount.toLocaleString("ko-KR")}원
                </text>
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
