/**
 * ForumConstellation — decorative D3 constellation for the Community Forum banner.
 * Pure D3 rendering into an SVG ref. No global IDs, no CSS keyframe conflicts.
 */
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

// Static node positions — artistically balanced across the banner
const NODES = [
  { x: 42,  y: 28,  r: 2.4, hub: false },
  { x: 90,  y: 52,  r: 2.4, hub: false },
  { x: 130, y: 30,  r: 3.8, hub: true  },
  { x: 78,  y: 14,  r: 1.8, hub: false },
  { x: 118, y: 75,  r: 1.8, hub: false },
  { x: 175, y: 18,  r: 2.4, hub: false },
  { x: 160, y: 62,  r: 2.4, hub: false },
  { x: 200, y: 82,  r: 1.8, hub: false },
  { x: 225, y: 38,  r: 2.4, hub: false },
  { x: 250, y: 18,  r: 1.8, hub: false },
  { x: 280, y: 50,  r: 4.5, hub: true  },
  { x: 320, y: 78,  r: 1.8, hub: false },
  { x: 330, y: 28,  r: 2.4, hub: false },
  { x: 355, y: 15,  r: 1.8, hub: false },
  { x: 375, y: 45,  r: 2.4, hub: false },
  { x: 410, y: 72,  r: 1.8, hub: false },
  { x: 420, y: 22,  r: 2.4, hub: false },
  { x: 460, y: 40,  r: 2.4, hub: false },
  { x: 490, y: 70,  r: 1.8, hub: false },
  { x: 500, y: 22,  r: 2.4, hub: false },
  { x: 520, y: 55,  r: 1.8, hub: false },
];

const LINKS = [
  [0,1],[0,3],[1,2],[2,3],[1,4],[4,5],[2,5],
  [5,6],[6,4],[6,7],[7,8],[8,5],[8,9],[9,10],
  [10,8],[10,7],[10,11],[10,12],[12,13],[12,14],
  [11,14],[14,13],[14,15],[14,16],[16,17],[15,17],
  [17,18],[17,19],[19,20],[18,20],
];

export default function ForumConstellation() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const uid = Math.random().toString(36).slice(2, 7);
    const glowId = `fcglow-${uid}`;
    const glowSmId = `fcglow-sm-${uid}`;

    // Filters
    const defs = svg.append('defs');

    const glowFilter = defs.append('filter')
      .attr('id', glowId)
      .attr('x', '-60%').attr('y', '-60%')
      .attr('width', '220%').attr('height', '220%');
    glowFilter.append('feGaussianBlur').attr('stdDeviation', '3.5').attr('result', 'blur');
    const merge = glowFilter.append('feMerge');
    merge.append('feMergeNode').attr('in', 'blur');
    merge.append('feMergeNode').attr('in', 'SourceGraphic');

    const glowSmFilter = defs.append('filter')
      .attr('id', glowSmId)
      .attr('x', '-80%').attr('y', '-80%')
      .attr('width', '260%').attr('height', '260%');
    glowSmFilter.append('feGaussianBlur').attr('stdDeviation', '1.8').attr('result', 'blur');
    const mergeSm = glowSmFilter.append('feMerge');
    mergeSm.append('feMergeNode').attr('in', 'blur');
    mergeSm.append('feMergeNode').attr('in', 'SourceGraphic');

    // Edges
    svg.append('g')
      .selectAll('line')
      .data(LINKS)
      .join('line')
      .attr('x1', d => NODES[d[0]].x)
      .attr('y1', d => NODES[d[0]].y)
      .attr('x2', d => NODES[d[1]].x)
      .attr('y2', d => NODES[d[1]].y)
      .attr('stroke', '#5eead4')
      .attr('stroke-width', 0.7)
      .attr('stroke-opacity', 0.0)
      .each(function(_, i) {
        const delay = (i * 180) % 4200;
        const dur = 3800 + (i * 370) % 2000;
        const line = d3.select(this);
        function pulse() {
          line.transition().delay(delay).duration(dur / 2)
            .attr('stroke-opacity', 0.38)
            .transition().duration(dur / 2)
            .attr('stroke-opacity', 0.1)
            .on('end', pulse);
        }
        pulse();
      });

    // Secondary nodes
    svg.append('g')
      .attr('filter', `url(#${glowSmId})`)
      .selectAll('circle')
      .data(NODES.filter(n => !n.hub))
      .join('circle')
      .attr('cx', d => d.x)
      .attr('cy', d => d.y)
      .attr('r', d => d.r)
      .attr('fill', d => d.r > 2 ? '#2dd4bf' : '#94a3b8')
      .attr('opacity', 0.75)
      .each(function(_, i) {
        const delay = (i * 230) % 3600;
        const dur = 2800 + (i * 310) % 1800;
        const node = d3.select(this);
        const baseR = NODES.filter(n => !n.hub)[i].r;
        function breathe() {
          node.transition().delay(delay).duration(dur / 2).ease(d3.easeSinInOut)
            .attr('r', baseR + 1.2).attr('opacity', 1)
            .transition().duration(dur / 2).ease(d3.easeSinInOut)
            .attr('r', baseR).attr('opacity', 0.65)
            .on('end', breathe);
        }
        breathe();
      });

    // Hub nodes
    svg.append('g')
      .attr('filter', `url(#${glowId})`)
      .selectAll('circle')
      .data(NODES.filter(n => n.hub))
      .join('circle')
      .attr('cx', d => d.x)
      .attr('cy', d => d.y)
      .attr('r', d => d.r)
      .attr('fill', '#5eead4')
      .attr('opacity', 0.9)
      .each(function(_, i) {
        const dur = 3200 + i * 600;
        const node = d3.select(this);
        const baseR = NODES.filter(n => n.hub)[i].r;
        function breathe() {
          node.transition().duration(dur / 2).ease(d3.easeSinInOut)
            .attr('r', baseR + 1.5).attr('opacity', 1)
            .transition().duration(dur / 2).ease(d3.easeSinInOut)
            .attr('r', baseR).attr('opacity', 0.8)
            .on('end', breathe);
        }
        breathe();
      });

    return () => { svg.selectAll('*').remove(); };
  }, []);

  return (
    <svg
      ref={svgRef}
      width="560"
      height="100"
      viewBox="0 0 560 100"
      className="max-w-full"
      aria-hidden="true"
    />
  );
}
