import fs from "node:fs";
import crypto from "node:crypto";

type InputRecord = {
  id: string;
  source: string;
  section: string;
  content: string;
  tokenEstimate?: number;
};

type RagChunk = {
  id: string;
  doc_id: string;
  source: string;
  parent_id: string;
  section_path: string[];
  content: string;
};

function cleanMarkdown(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");

  const dropExact = new Set([
    "Gold Star Practice icon",
    "GOLD STAR PRACTICE",
    "Zen Master Genpo Roshi",
  ]);

  const cleaned = lines
    .map(l => l.trimEnd())
    .filter(l => {
      const t = l.trim();
      if (!t) return true;

      // drop obvious image markers or extracted captions
      if (t.startsWith("![")) return false;
      if (t.startsWith("Image:")) return false;

      // drop pure page-number-ish lines
      if (/^\d{1,3}$/.test(t)) return false;

      // drop a few repeated artifacts (customize as you see them)
      if (dropExact.has(t)) return false;

      // drop “Portrait of …” lines (optional)
      if (/^Portrait of /i.test(t)) return false;

      return true;
    })
    .join("\n")
    // collapse excessive blank lines
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return cleaned;
}

type SubSection = { path: string[]; text: string };

// Splits markdown into sub-sections by headings, maintaining a heading stack.
function splitByHeadings(md: string, basePath: string[]): SubSection[] {
  const lines = md.split("\n");
  const out: SubSection[] = [];

  let stack: { level: number; title: string }[] = [];
  let buf: string[] = [];
  let currentPath = [...basePath];

  const flush = () => {
    const text = buf.join("\n").trim();
    if (text) out.push({ path: currentPath, text });
  };

  for (const line of lines) {
    const m = line.match(/^(#{1,6})\s+(.+?)\s*$/);
    if (m) {
      flush();
      buf = [];

      const level = m[1].length;
      const title = m[2];

      while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
      stack.push({ level, title });

      currentPath = [...basePath, ...stack.map(s => s.title)];
    } else {
      buf.push(line);
    }
  }

  flush();
  return out;
}

function chunkByParagraphs(text: string, maxChars = 2800, overlapChars = 400): string[] {
  const paras = text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  let cur = "";

  const push = (s: string) => {
    const t = s.trim();
    if (t) chunks.push(t);
  };

  for (const p of paras) {
    const candidate = cur ? `${cur}\n\n${p}` : p;

    if (candidate.length <= maxChars) {
      cur = candidate;
    } else {
      push(cur);

      const tail = cur.slice(Math.max(0, cur.length - overlapChars)).trim();
      cur = tail ? `${tail}\n\n${p}` : p;

      // hard split if still too big
      while (cur.length > maxChars) {
        push(cur.slice(0, maxChars));
        cur = cur.slice(maxChars - overlapChars).trim();
      }
    }
  }

  push(cur);
  return chunks;
}

function stableId(parts: string[]): string {
  const h = crypto.createHash("sha1").update(parts.join("|")).digest("hex").slice(0, 12);
  return h;
}

function buildChunks(docId: string, rec: InputRecord): RagChunk[] {
  const cleaned = cleanMarkdown(rec.content);

  // base path starts from your metadata `section`
  const basePath = rec.section ? [rec.section] : [];

  const subSections = splitByHeadings(cleaned, basePath);

  const chunks: RagChunk[] = [];
  let i = 0;

  for (const s of subSections) {
    const parts = chunkByParagraphs(s.text);

    for (const part of parts) {
      // Prefix some context into the chunk (helps retrieval & answers)
      const header = `Source: ${rec.source}\nSection: ${s.path.join(" > ")}\n`;
      const chunkText = `${header}\n${part}`.trim();

      const chunkId = `${docId}:${rec.id}:${String(i).padStart(4, "0")}-${stableId([rec.source, rec.id, chunkText])}`;

      chunks.push({
        id: chunkId,
        doc_id: docId,
        source: rec.source,
        parent_id: rec.id,
        section_path: s.path,
        content: chunkText,
      });
      i++;
    }
  }

  return chunks;
}

// ---- main ----
const inputPath = process.argv[2];     // e.g. "ilp_welcome.jsonl"
const outputPath = process.argv[3];    // e.g. "ilp_welcome.chunks.jsonl"
const docId = process.argv[4] ?? "ilp_welcome";

const raw = fs.readFileSync(inputPath, "utf8").split("\n").filter(Boolean);

const outLines: string[] = [];
for (const line of raw) {
  const rec = JSON.parse(line) as InputRecord;
  if (!rec.content || rec.content.trim().length === 0) continue;

  const chunks = buildChunks(docId, rec);
  for (const c of chunks) outLines.push(JSON.stringify(c));
}

fs.writeFileSync(outputPath, outLines.join("\n"), "utf8");
console.log(`Wrote ${outLines.length} chunks to ${outputPath}`);
