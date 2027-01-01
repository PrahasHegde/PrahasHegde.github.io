// A tiny, honest retrieval engine over this site's own content.
// No LLM: curated answers for common questions, BM25 retrieval for everything else,
// and every answer carries the sections it came from.
import { about, allProjects, demos, educationText, experience, glance, interests, languagesText, profile, skills } from '../data/content';
import { details } from '../data/details';
import type { ReactNode } from 'react';

export type Source = { id: string; label: string };
export type Hit = { id: string; label: string; score: number };
export type Answer = { text: string; sources: Source[]; trace: Hit[]; ms: number; mode: 'intent' | 'retrieval' | 'none'; intent?: string };

const STOP = new Set('a an the is are was were be to of in on for and or with at by from about what whats which who how does do did has have he his him prahas tell me you your can could i it its this that any some there their them as into more'.split(' '));
const stem = (w: string) => w.replace(/(ing|ers|er|es|s)$/,'').replace(/'s$/,'');
export const tokenize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9+#.\s]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)).map(stem).filter((w) => w.length > 1);

const plain = (n: ReactNode): string => (typeof n === 'string' ? n : '');

// ---- chunks: every project, role, skill group and section becomes a retrievable chunk ----
type Chunk = { id: string; label: string; text: string; tokens: string[] };
const chunks: Chunk[] = [
  ...allProjects.map((p) => ({
    id: p.id, label: p.title,
    text: [p.title, p.kicker, p.what ?? '', ...p.body.map(plain), ...(p.stack ?? details[p.id]?.stack ?? []), ...(details[p.id]?.points ?? []), p.tags.join(' '),
      p.tags.includes('agents') ? 'agent agentic tool calling' : '', p.tags.includes('rag') ? 'rag retrieval search vector' : '',
      p.tags.includes('eval') ? 'evaluation benchmark llm training' : '', p.tags.includes('cv') ? 'computer vision image video detection' : ''].join(' '),
  })),
  ...experience.map((r) => ({ id: r.id, label: `${r.org}`, text: [r.title, r.org, r.when, r.place, ...r.points, ...(r.stack ?? []), 'experience job work internship role'].join(' ') })),
  { id: 'skills', label: 'Skills', text: skills.map((s) => `${s.title} ${s.items.join(' ')}`).join(' ') + ' stack tools languages frameworks technologies' },
  { id: 'about', label: 'About', text: [about.lead, ...about.paragraphs, ...about.focus.map((x) => `${x.title} ${x.text}`), educationText, languagesText, 'education degree university background goa germany'].join(' ') },
  { id: 'interests', label: 'Off the clock', text: interests.map((i) => `${i.title} ${i.line}`).join(' ') + ' hobbies free time fun outside work' },
  { id: 'contact', label: 'Contact', text: `contact email hire reach ${profile.status} ${glance.map((g) => `${g.k} ${g.v} ${g.s}`).join(' ')}` },
].map((c) => ({ ...c, tokens: tokenize(c.text) }));

// ---- BM25 ----
const N = chunks.length;
const avgdl = chunks.reduce((a, c) => a + c.tokens.length, 0) / N;
const df = new Map<string, number>();
chunks.forEach((c) => new Set(c.tokens).forEach((t) => df.set(t, (df.get(t) ?? 0) + 1)));
function bm25(q: string[]): Hit[] {
  const k1 = 1.4, b = 0.75;
  return chunks
    .map((c) => {
      let s = 0;
      for (const t of new Set(q)) {
        const f = c.tokens.filter((x) => x === t).length;
        if (!f) continue;
        const idf = Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
        s += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * c.tokens.length) / avgdl)));
      }
      return { id: c.id, label: c.label, score: +s.toFixed(2) };
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
}

// ---- curated answers for the questions recruiters actually ask ----
type Intent = { name: string; keys: string[]; text: string; sources: Source[] };
const S = (id: string, label: string): Source => ({ id, label });
const intents: Intent[] = [
  { name: 'availability', keys: ['available', 'availability', 'hire', 'hiring', 'open to', 'full-time', 'full time', 'permanent', 'internship', 'working student', 'job', 'start', 'looking for', 'when'],
    text: `Prahas is open to full-time roles in AI and ML, especially LLM systems, agents, evals and knowledge graphs. He's no longer looking for internships or working student positions. He's based in Munich and is currently an AI Intern at BMW Group. For his start date, or anything else, email is fastest: ${profile.email}.`,
    sources: [S('contact', 'Contact'), S('x-bmw', 'BMW Group')] },
  { name: 'agents', keys: ['agent', 'agentic', 'tool calling', 'tool use', 'autonomous', 'coding agent'],
    text: 'Four agent systems, all of them live. PatchPilot plans a coding task, lets an agent write and test the code, then re-runs pytest itself before it claims success. Pushback checks unfair letters claim by claim against current law, with a citation on every verdict. MoneyWise is a tool-calling finance coach whose numbers always come from deterministic pandas tools, never the model. The Football Knowledge Graph has an agent that searches the graph and writes SQL.',
    sources: [S('p-patchpilot', 'PatchPilot'), S('p-pushback', 'Pushback'), S('p-moneywise', 'MoneyWise'), S('p-footballkg', 'Football Knowledge Graph')] },
  { name: 'robotics', keys: ['robot', 'robotics', 'ros', 'ros2', 'ros 2', 'garmi', 'hardware', 'embedded', 'raspberry pi', 'self-driving', 'self driving', 'autonomous driving', 'autonomous car', 'carla', 'car'],
    text: "At the robo.innovate hackathon in October 2026 he built the computer vision for GARMI, TUM's care robot, in a team of five. It recognises people by face, tracks and follows the person in front, and acts on hand signs: a held fist starts an emergency alert to the family. It ran on the real robot, with the alert itself simulated for the hackathon. In the CARLA simulator he built a self-driving car that uses one camera, from lane and object detection to steering and braking. It completed 48 of 50 routes in a town it was not trained in, 43 of them with no collision or red-light violation. During his bachelor's he built the computer vision for a six-legged rescue robot at Goa College of Engineering and worked on its movement using ROS. His stereo-vision smart lock runs on a Raspberry Pi 5.",
    sources: [S('p-garmi', 'GARMI care robot'), S('p-selfdriving', 'Self-driving car'), S('p-hexapod', 'Hexapod Rescue Robot'), S('p-secure', 'Secure AI lock')] },
  { name: 'rag', keys: ['rag', 'retrieval', 'vector', 'search', 'embedding', 'knowledge base', 'qdrant', 'faiss'],
    text: "RAG is his core. Permission-aware RAG filters retrieval by the caller's identity before anything reaches the LLM, with a hash-chained audit log, and you can try it live. Quillo chats with your own documents, links claims to the source passage and answers spreadsheet questions with SQL. WikiPilot answers questions from Wikipedia as it stood on any date, fusing vector, full-text and time-travel SQL over 862,076 article versions. At BMW he builds LLM and RAG systems for production plants, and the RAG Cost Router halves the cost of always using the large model, at a measured 8-point loss in accuracy.",
    sources: [S('p-permrag', 'Permission-aware RAG'), S('p-quillo', 'Quillo'), S('p-wikipilot', 'WikiPilot'), S('x-bmw', 'BMW Group'), S('p-costrouter', 'Cost Router')] },
  { name: 'evals', keys: ['eval', 'evaluation', 'benchmark', 'tiebreak', 'grpo', 'post-training', 'fine-tun', 'finetun', 'rlhf', 'reinforcement', 'lora', 'training'],
    text: 'Tiebreak is an eval he designed: 19 hand-derived tasks with a deterministic grader, run on 8 open-weight models. Large models scored 43% from memory and 91% with the rule text, and 93% of wrong answers matched the outdated rules exactly. For post-training, his team used GRPO and LoRA on Gemma-2 2B and reached 55% accuracy against a 25% random baseline. He also pretrained a 110M-parameter GPT from scratch and fine-tuned it for chat, for $6.41 of cloud GPU time. Social Pulse benchmarks a transformer ensemble on 12,284 tweets with confidence intervals and a contamination check.',
    sources: [S('p-tiebreak', 'Tiebreak'), S('p-grpo', 'Gemma GRPO'), S('p-gpt', 'GPT from scratch'), S('p-pulse', 'Social Pulse')] },
  { name: 'pretraining', keys: ['from scratch', 'pretrain', 'pre-train', 'gpt', 'gpt-2', 'language model', 'transformer', 'tokenizer', 'hugging face model', 'scaling law', 'quantization', 'quantisation', 'quantize', 'int8', 'dpo', 'preference tuning', 'trained an llm', 'train an llm', 'trained a model', 'train a model'],
    text: 'He built a GPT-style language model from scratch in PyTorch: a BPE tokenizer with a Rust encoder, the transformer, the training loop, the evaluation and the chat fine-tuning. The 110M-parameter model trained on 2.5 billion tokens in 3.27 hours on one A100, and the whole project cost $6.41 in cloud GPU time. It comes within 0.6% of GPT-2 124M in bits per byte on the same web text, while GPT-2 keeps the lead on HellaSwag (0.297 to 0.278). The chat version learned the format of an assistant, but its facts are often wrong at this size. On his laptop he then fitted a scaling law that predicted the big run’s loss within 3.2%, wrote int8 and int4 quantization from scratch (int8 is 4 times smaller with almost no loss), and tried DPO preference tuning, which improved its metric but made replies longer and more repetitive.',
    sources: [S('p-gpt', 'GPT from scratch'), S('p-grpo', 'Gemma GRPO')] },
  { name: 'best project', keys: ['best', 'proud', 'favourite', 'favorite', 'standout', 'impressive', 'strongest', 'flagship', 'top project'],
    text: "Start with Tiebreak. He found that every frontier open model applies FIFA's outdated tie-break rules, proved it with a deterministic grader instead of an LLM judge, and diagnosed exactly which wrong procedure each model followed. It shows the habit that runs through all his work: measure it, don't assume it.",
    sources: [S('p-tiebreak', 'Tiebreak')] },
  { name: 'experience', keys: ['bmw', 'experience', 'work history', 'worked', 'internships', 'career', 'company', 'companies', 'employer', 'current role', 'current job'],
    text: 'Four internships. Since March 2026 he has been an AI Intern at BMW Group in Munich, building knowledge graphs and LLM/RAG systems for production plants on Palantir Foundry and enterprise LLM APIs. Before that: ML pipelines at EI Systems, real-time lane detection at NEXT24Tech, and an OpenAI-powered support chatbot at Persistent Systems.',
    sources: [S('x-bmw', 'BMW Group'), S('x-ei', 'EI Systems'), S('x-next24', 'NEXT24Tech'), S('x-persistent', 'Persistent Systems')] },
  { name: 'stack', keys: ['stack', 'skill', 'tech', 'tools', 'language', 'python', 'pytorch', 'framework', 'technologies', 'know'],
    text: 'Python first, plus SQL and C++. For models: PyTorch, TensorFlow, Hugging Face, LoRA and GRPO. For LLM systems: tool-calling agents, RAG with Qdrant or FAISS, Claude, Gemini, OpenAI and open-weight models like Qwen, Llama and Nemotron via Ollama or Groq. To ship: FastAPI, React and TypeScript, Docker, AWS and Palantir Foundry. For robots: ROS 2.',
    sources: [S('skills', 'Skills')] },
  { name: 'education', keys: ['education', 'study', 'studying', 'degree', 'university', 'msc', 'master', 'bachelor', 'thws', 'college'],
    text: 'He is doing an MSc in Artificial Intelligence at THWS (since 2025), after a BTech in Electronics and Computer Engineering from Goa College of Engineering (2024).',
    sources: [S('about', 'About')] },
  { name: 'location & languages', keys: ['german', 'speak', 'languages', 'english', 'location', 'based', 'where', 'live', 'munich', 'relocate', 'visa'],
    text: `He is based in Munich, Germany. He speaks ${languagesText}. For anything about relocation or work authorisation, ask him directly at ${profile.email}.`,
    sources: [S('about', 'About'), S('contact', 'Contact')] },
  { name: 'computer vision', keys: ['vision', 'computer vision', 'image', 'video', 'detection', 'tracking', 'opencv', 'camera'],
    text: 'Computer vision is his long-running second track: Edge Football Analytics turns match video into tactics on a 4 GB GPU, DrowsyGuard spots tired drivers in the browser, AirTouchpad reads handwriting drawn in the air, LaneVision finds lanes and warns of collisions, and a stereo-vision smart lock rejects photos and screens. For the care robot GARMI he built face recognition, person following and gesture control, and his self-driving car in the CARLA simulator finds lanes, lights, vehicles and pedestrians with one camera. He has also worked on explainable pneumonia detection, traffic sign recognition and generative models of faces. DrowsyGuard and AirTouchpad are live.',
    sources: [S('p-garmi', 'GARMI care robot'), S('p-selfdriving', 'Self-driving car'), S('p-football', 'Football Analytics'), S('p-drowsy', 'DrowsyGuard'), S('p-airtouchpad', 'AirTouchpad'), S('p-lane', 'LaneVision'), S('p-secure', 'Secure AI lock'), S('p-xray', 'Explainable X-ray AI')] },
  { name: 'interests', keys: ['hobby', 'hobbies', 'fun', 'free time', 'outside work', 'interest', 'hike', 'hiking', 'run', 'running', 'travel', 'football', 'blog', 'weekend'],
    text: 'Off the clock he hikes in the Alps, runs, plays and watches football, travels, and writes about his trips on his travel blog.',
    sources: [S('interests', 'Off the clock')] },
  { name: 'live demos', keys: ['demo', 'live', 'try', 'deployed', 'see it working'],
    text: `${demos.length} apps are live and need no install: ${demos.map((d) => d.title).join(', ')}. ${demos.filter((d) => d.signIn).map((d) => d.title).join(' and ')} is behind a sign-in, so email him for access; the rest are open. You can run some of them right on this page, in the live demos section.`,
    sources: [S('demos', 'Live demos')] },
  { name: 'knowledge graphs', keys: ['knowledge graph', 'graph', 'neo4j', 'network'],
    text: "At BMW he builds knowledge graphs that connect multi-source automotive data. In public, his Football Knowledge Graph covers every men's international since 1872 in 120,496 nodes and 421,592 edges, with a tool-calling agent on top. It is live.",
    sources: [S('x-bmw', 'BMW Group'), S('p-footballkg', 'Football Knowledge Graph')] },
  { name: 'why hire', keys: ['why', 'should we hire', 'strength', 'different', 'unique', 'stand out', 'value', 'pitch', 'summary'],
    text: "He builds AI you can check. His systems show their evidence: MoneyWise computes numbers with tools, Pushback cites every claim and strips invented citations, PatchPilot verifies code with independent tests, and Tiebreak grades models deterministically. Pair that with production experience at BMW and he's an engineer who ships LLM systems that hold up on real data.",
    sources: [S('work', 'Selected work'), S('p-tiebreak', 'Tiebreak'), S('x-bmw', 'BMW Group')] },
  { name: 'contact', keys: ['contact', 'email', 'reach', 'linkedin', 'github', 'cv', 'resume', 'phone', 'talk', 'call'],
    text: `Email is fastest: ${profile.email}. He's also on LinkedIn and GitHub (PrahasHegde). You can save his CV as a PDF with the "Save CV as PDF" button on this page.`,
    sources: [S('contact', 'Contact')] },
  // last, so that any more specific answer wins a tie
  { name: 'introduction', keys: ['who is', 'who are you', 'about him', 'about prahas', 'about you', 'introduce', 'introduction', 'background', 'hello', 'hi', 'hey'],
    text: `${profile.name} is an AI engineer in Munich. He is an AI Intern at BMW Group, where he builds knowledge graphs and LLM systems for production plants, and he is studying for an MSc in Artificial Intelligence at THWS. He builds AI you can check: agents that cite their sources, RAG that respects permissions, and evals that catch what models get wrong. He is open to full-time AI and ML roles.`,
    sources: [S('about', 'About'), S('x-bmw', 'BMW Group'), S('work', 'Selected work')] },
];

const intentTokens = intents.map((it) => it.keys.map((k) => ({ phrase: k, toks: tokenize(k) })));

// Everything the engine "knows": words in any chunk or curated answer.
const vocab = new Set<string>([...chunks.flatMap((c) => c.tokens), ...intents.flatMap((it) => tokenize(it.text + ' ' + it.keys.join(' ')))]);
// Question filler that shouldn't count as an unknown topic.
const GENERIC = new Set(['tell', 'know', 'built', 'build', 'use', 'used', 'using', 'work', 'worked', 'project', 'good', 'much', 'many', 'year', 'ever', 'like', 'please', 'show', 'give', 'him', 'she', 'they', 'we', 'our', 'kind', 'type', 'thing', 'anything', 'something', 'experience', 'expert', 'familiar', 'level', 'skill', 'skilled'].map(stem));

export function ask(question: string): Answer {
  const t0 = performance.now();
  const q = question.toLowerCase();
  const qt = tokenize(question);
  const content = qt.filter((t) => !GENERIC.has(t)); // the words that carry the topic
  const trace = bm25(content).slice(0, 4);

  // curated-answer match; remember which words it consumed
  let best = -1, bestScore = 0, bestUsed = new Set<string>();
  intentTokens.forEach((keys, i) => {
    let s = 0;
    const used = new Set<string>();
    for (const k of keys) {
      if (!k.toks.length) { // only small words, such as "who is": match them as written
        if (q.includes(k.phrase)) s += 1;
      } else if (k.toks.length > 1) {
        if (q.includes(k.phrase)) { s += 2; k.toks.forEach((t) => used.add(t)); }
      } else {
        const hit = qt.find((w) => k.toks.some((t) => w === t || (t.length > 4 && w.startsWith(t))));
        if (hit) { s += 1; used.add(hit); }
      }
    }
    if (s > bestScore) { bestScore = s; best = i; bestUsed = used; }
  });
  // what retrieval finds from the words the curated match did NOT explain
  const rest = bm25(content.filter((t) => !bestUsed.has(t)));

  const ms = () => +(performance.now() - t0).toFixed(1);

  // Guardrail 1: the question's topic appears nowhere on this site → say so, don't imply it.
  const unknown = question
    .replace(/[^A-Za-z0-9+#.\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w.toLowerCase()) && !GENERIC.has(stem(w.toLowerCase())) && !vocab.has(stem(w.toLowerCase())));
  const strongRetrieval = (trace[0]?.score ?? 0) >= 2;
  if (unknown.length && bestScore <= 1 && !strongRetrieval) {
    const term = unknown.slice(0, 2).join(' ');
    return {
      text: `"${term}" isn't mentioned anywhere on this site, so I won't claim it either way. Ask Prahas directly at ${profile.email}, or ask me about his agents, RAG, evals or work at BMW.`,
      sources: [S('contact', 'Contact')], trace, ms: ms(), mode: 'none',
    };
  }

  // Guardrail 2: a one-word curated match must not override a specific project the other words point to.
  if (best >= 0 && bestScore <= 1 && rest[0] && rest[0].score >= 2 && !intents[best].sources.some((s) => s.id === rest[0].id)) {
    best = -1;
  }

  if (best >= 0) {
    const it = intents[best];
    return { text: it.text, sources: it.sources, trace, ms: ms(), mode: 'intent', intent: it.name };
  }
  if (trace.length && trace[0].score > 1.2) {
    const top = trace.slice(0, 2).filter((h) => h.score >= trace[0].score * 0.6).map((h) => chunks.find((c) => c.id === h.id)!);
    const lines = top.map((c) => {
      const p = allProjects.find((x) => x.id === c.id);
      if (p) return `${p.title}: ${p.what ?? plain(p.body[0]).split('. ')[0] + '.'}`;
      const r = experience.find((x) => x.id === c.id);
      if (r) return `${r.title} at ${r.org} (${r.when}): ${r.points[0]}`;
      return `${c.label}: ${c.text.split('. ')[0]}.`;
    });
    return { text: `The closest matches on this site: ${lines.join(' ')}`, sources: top.map((c) => ({ id: c.id, label: c.label })), trace, ms: ms(), mode: 'retrieval' };
  }
  return {
    text: "I can only answer from what's on this site, and I couldn't find that here. Rather than guess, try asking about his agents, RAG work, evals, experience at BMW or availability.",
    sources: [], trace, ms: ms(), mode: 'none',
  };
}

export const suggestions = [
  'Is he open to full-time roles?',
  'What has he built with agents?',
  'Which demos are live?',
  "What's his best project?",
  'Tell me about BMW',
  "What's his stack?",
  'What does he do for fun?',
];

export const indexStats = { chunks: chunks.length, intents: intents.length };
