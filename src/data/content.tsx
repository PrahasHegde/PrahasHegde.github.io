// All site content lives here. Edit this file to update the portfolio;
// components only handle layout and behaviour.
import type { ReactNode } from 'react';

export type Tag = 'agents' | 'rag' | 'eval' | 'cv' | 'robotics' | 'data';
/** Every focus area has its own colour. */
export type Hue = Tag;

export const profile = {
  name: 'Prahas Hegde',
  role: 'AI engineer',
  city: 'Munich',
  email: 'hegde.prahas@gmail.com',
  site: 'prahashegde.github.io',
  status: 'Open to full-time AI/ML roles',
  github: 'https://github.com/PrahasHegde',
  linkedin: 'https://www.linkedin.com/in/prahaas-baburai-hegdae-4a2464255/',
  kaggle: 'https://www.kaggle.com/prahashegde',
};

export const glance = [
  { k: 'Now', v: 'AI Intern, BMW Group', s: 'Knowledge graphs, LLM and RAG' },
  { k: 'Looking for', v: 'Full-time AI/ML roles', s: 'LLM systems, agents and evals' },
  { k: 'Studying', v: 'MSc Artificial Intelligence', s: 'THWS, since 2025' },
  { k: 'Based in', v: 'Munich, Germany', s: 'English C1 · German B1' },
];

export type Link = { label: string; href: string };

export type Project = {
  id: string;
  title: string;
  kicker: string;
  when: string;
  hue: Hue;
  tags: Tag[];
  what?: string;
  /** One line for the compact project list. */
  line?: string;
  body: ReactNode[];
  metrics?: { v: string; l: string }[];
  stack?: string[];
  links?: Link[];
  note?: string;
  /** A photo for the card, used instead of a drawing. Needs a `-720.webp` version next to it. */
  /** A film for the pop-up. Expects `.mp4`, `.webp` (first picture) and, unless `silent`, `.vtt` (captions) with this path. */
  video?: { src: string; label: string; length: string; silent?: boolean };
  photo?: { src: string; alt: string; /** Width in pixels, if not 1200. Always 16:10. */ w?: number };
};

const live = (app: string) => `https://${app}.vercel.app`;

export const featured: Project[] = [
  {
    id: 'p-tiebreak',
    title: 'Tiebreak',
    kicker: 'LLM evaluation',
    when: 'Nov 2026',
    hue: 'eval',
    tags: ['eval'],
    what: 'An eval that caught every frontier open model applying outdated rules.',
    body: [
      'FIFA changed its World Cup group tie-break rules for 2026. I turned Article 13 of the regulations into 19 tasks with exact, hand-derived answers and a deterministic grader (no LLM judge), then ran 8 open-weight models through it, with and without the rule text.',
      <>The grader also diagnoses <em>which</em> wrong procedure a model followed. 93% of wrong closed-book answers were exactly the ranking the old pre-2026 rules produce: the gap is stale knowledge, not reasoning.</>,
    ],
    stack: ['Eval design', 'Deterministic grading', 'Failure diagnosis', 'Kimi K3', 'Qwen 3.5', 'DeepSeek V4', 'Nemotron 3'],
    links: [
      { label: 'View code', href: 'https://github.com/PrahasHegde/Micro1_Eval' },
      { label: 'Watch video', href: 'https://youtu.be/_jOE2jT77CU' },
    ],
  },
  {
    id: 'p-gpt',
    title: 'GPT from scratch',
    kicker: 'LLM pretraining',
    when: 'Dec 2026',
    hue: 'eval',
    tags: ['eval'],
    what: 'A 110M-parameter language model, from tokenizer to chat, for $6.41 of cloud GPU time.',
    body: [
      'I wrote every stage in PyTorch, without Hugging Face transformers: the tokenizer, the transformer, training, evaluation and chat fine-tuning. The main run took 3.27 hours on one A100, for 2.5 billion tokens of web text.',
      'On the same text it comes within 0.6% of OpenAI’s GPT-2 124M in bits per byte, though GPT-2 still leads on HellaSwag, 0.297 to 0.278. Fine-tuning taught it to answer like an assistant, but not to be reliable: it once called the Sun the largest planet.',
      'Three more experiments ran on my 4 GB laptop: a scaling law, quantization from scratch and DPO preference tuning.',
    ],
    metrics: [
      { v: '$6.41', l: 'total cloud cost, of a $50 budget' },
      { v: '0.6%', l: 'behind GPT-2 124M in bits per byte (1.037 vs 1.031)' },
    ],
    stack: ['PyTorch', 'Rust + PyO3', 'BPE tokenizer', 'RoPE + SwiGLU', 'SFT + DPO', 'Quantization', 'Scaling laws', 'pytest'],
    links: [
      { label: 'View code', href: 'https://github.com/PrahasHegde/LLM' },
      { label: 'Get the model', href: 'https://huggingface.co/prahasH10/gpt2-124m-chat' },
    ],
  },
  {
    id: 'p-garmi',
    title: 'GARMI care robot',
    kicker: 'Robotics + computer vision',
    when: 'robo.innovate · Oct 2026',
    hue: 'robotics',
    tags: ['robotics', 'cv'],
    what: 'Vision that lets a care robot recognise people, follow them and act on hand signs.',
    body: [
      "GARMI is TUM's research robot for elderly care. At the robo.innovate hackathon I built the computer vision in a team of five; my teammates built the voice agent, the animated face and the ROS 2 integration.",
      'The camera recognises enrolled people by face, then detects and tracks the person in front. A follow controller turns that into motion, so GARMI moves with them, keeps them centred and stops if the camera stalls. It all ran on the real robot.',
      'Hand signs trigger actions. An open palm starts or stops following. A held fist means a health emergency: a countdown starts, then the family is alerted unless a thumbs up cancels it. For the hackathon, the alert itself was simulated.',
    ],
    stack: ['YOLOv8 + ByteTrack', 'YuNet + SFace', 'MediaPipe gestures', 'OpenCV', 'ROS 2', 'Python'],
    note: 'Code on request',
    video: { src: '/assets/garmi-demo', label: 'GARMI recognises faces, turns to follow a person, answers an emergency hand sign, takes notes and switches language', length: '2 min' },
    photo: { src: '/assets/garmi-team.webp', alt: 'Prahas and four teammates standing around GARMI, a white two-armed robot with a screen for a face' },
  },
  {
    id: 'p-selfdriving',
    title: 'Self-driving car in CARLA',
    kicker: 'Autonomous driving',
    when: 'Dec 2026',
    hue: 'robotics',
    tags: ['robotics', 'cv'],
    what: 'A simulated car that keeps its lane, stops at red lights and brakes for people, using one camera.',
    body: [
      'I built the whole chain: a dataset with automatic labels, a lane network, an object detector, distance and tracking, decisions, steering and speed control. Lanes, traffic and light colours come only from the camera. The route and the car’s own position and speed come from the simulator.',
      'I trained and tuned it in one town, froze the code, then tested it on 50 new routes in another, in clear weather, rain and at night. Every run counts. It still had 4 collisions in 19.6 km, and I examined each failure using the video and the log.',
    ],
    metrics: [
      { v: '48 of 50', l: 'unseen routes completed' },
      { v: '43 of 50', l: 'completed with no collision or red-light violation' },
    ],
    stack: ['PyTorch', 'YOLO11n', 'LR-ASPP lane network', 'OpenCV', 'Pure Pursuit + PID', 'CARLA', 'pytest'],
    links: [{ label: 'View code', href: 'https://github.com/PrahasHegde/Auto_car' }],
    video: { src: '/assets/selfdriving-demo', label: 'The simulated car stops at a red light, keeps its lane, brakes for a pedestrian and follows a car at night, then the test results and two failures (no sound)', length: '54 sec', silent: true },
    photo: { src: '/assets/selfdriving.webp', alt: 'Illustrated cover: “One camera. Drives itself. 48 of 50 routes completed in simulation”, over a simulated Munich street at dusk with the lane glowing and a red light and pedestrians boxed' },
  },
  {
    id: 'p-permrag',
    title: 'Permission-aware RAG',
    kicker: 'Enterprise RAG',
    when: '2026',
    hue: 'rag',
    tags: ['rag'],
    what: 'Multi-tenant retrieval where unauthorized text never reaches the model.',
    body: [
      'Search is filtered by who is asking, and every passage is checked again before the model sees it. If nothing is allowed, the model is never called. Each question goes into a hash-chained audit log, and if that log fails, no answer is released. 193 test cases run on every push, including prompt injection and a deliberately broken index.',
    ],
    stack: ['Qdrant + BM25', 'Qwen', 'Groq or Ollama', 'FastAPI', 'PostgreSQL', 'OpenID Connect', 'React + TS'],
    links: [{ label: 'Live demo', href: live('permission-rag') }, { label: 'View code', href: 'https://github.com/PrahasHegde/Permission_RAG' }],
  },
  {
    id: 'p-pushback',
    title: 'Pushback',
    kicker: 'Agentic research',
    when: 'Junction 2026',
    hue: 'agents',
    tags: ['agents', 'rag'],
    what: "An AI advocate that checks unfair letters claim by claim against today's law.",
    body: [
      'Paste or photograph a rent increase, a flight-delay refusal or a surprise bill. Pushback highlights every claim, researches current law and official sources live with Exa, stamps each claim with a verdict, and drafts a reply that quotes the rule. Every statement carries a citation, and any citation the model invents is removed automatically.',
    ],
    stack: ['Exa search', 'Gemini vision', 'Citation grounding', 'Human-in-the-loop'],
    links: [{ label: 'Live demo', href: live('pushback-junction-2026') }, { label: 'View code', href: 'https://github.com/PrahasHegde/Pushback_junction_2026' }],
  },
  {
    id: 'p-footballkg',
    title: 'Football Knowledge Graph',
    kicker: 'Knowledge graph + agent',
    when: 'Dec 2026',
    hue: 'data',
    tags: ['data', 'agents'],
    what: '150 years of international football as one graph, with an agent that answers from it.',
    body: [
      "Every men's international since 1872: 120,496 nodes, 421,592 edges and 50,099 matches. The agent searches entities, writes read-only SQL, finds paths between players and draws its answers on the canvas.",
    ],
    links: [{ label: 'Live demo', href: live('footballkg') }, { label: 'View code', href: 'https://github.com/PrahasHegde/Football_KG' }],
  },
  {
    id: 'p-patchpilot',
    title: 'PatchPilot',
    kicker: 'Coding agents',
    when: '2026',
    hue: 'agents',
    tags: ['agents'],
    what: 'Plain-language task in, planned and independently tested Python project out.',
    body: [
      'A planner model structures the work, a coding agent writes files and runs tests through a tool loop, and the backend re-runs pytest itself before it reports success. Failures go back to the agent within a bounded turn budget. Imported projects are sandboxed per run, with ZIP checks against unsafe paths and symlinks.',
    ],
    stack: ['Nemotron 3 Ultra + Nano', 'Tool calling', 'FastAPI', 'SSE', 'React + TS', 'Tavily'],
    links: [{ label: 'Live demo', href: live('patchpilot-mu') }, { label: 'View code', href: 'https://github.com/PrahasHegde/Patch_Pilot' }],
  },
];

export const tiebreakChart = {
  title: 'Accuracy of 6 large open models',
  note: 'Pooled over 304 responses per condition',
  bars: [
    { label: 'From memory', value: 43, good: false },
    { label: 'With the rule text', value: 91, good: true },
  ],
};

/** HellaSwag score of the GPT from scratch after every 250M training tokens (README, tier 2). The last point is the final report's score. */
export const gptChart = {
  title: 'Closing in on GPT-2',
  note: 'HellaSwag score over 2.5B training tokens',
  scores: [24.3, 25.1, 25.9, 26.4, 26.3, 27.2, 27.1, 27.5, 27.7, 27.8],
  gpt2: 29.7,
  chance: 25,
};

const gh = (repo: string) => `https://github.com/PrahasHegde/${repo}`;

/**
 * All of these slide by in the "more projects" rows, in this order: strongest first.
 * A desktop shows five per row before anyone presses the arrow, so the first five of each row matter most.
 */
export const more: Project[] = [
  // Language models, data and machine learning
  {
    id: 'p-costrouter',
    title: 'RAG Cost Router',
    kicker: 'LLM infrastructure',
    when: 'Dec 2026',
    hue: 'rag',
    tags: ['rag', 'eval'],
    line: 'Half the cost of the large model, with the trade-off measured',
    what: 'Uses the large model only when the small one isn\'t good enough.',
    body: [
      'Reuses confirmed earlier answers, sends simple questions to a small model, verifies the result and escalates when it falls short. On 500 SQuAD questions a learned verifier halved the cost and gave up 8 points of accuracy. The report shows that trade-off, with confidence intervals and what didn\'t work.',
    ],
    metrics: [
      { v: '52%', l: 'of the cost of always using the large model' },
      { v: '68%', l: 'correct, vs. 76% large-only and 61% small-only' },
    ],
    stack: ['Semantic cache', 'Learned verifier', 'Qdrant', 'FastAPI', 'Prometheus + Grafana', 'Docker'],
    links: [{ label: 'View code', href: 'https://github.com/PrahasHegde/Cost_Router' }],
  },
  { id: 'p-moneywise', title: 'MoneyWise', kicker: 'Tool-calling agent', when: 'Junction 2026', hue: 'agents', tags: ['agents'],
    line: 'A finance coach whose numbers come from code',
    body: ['A finance coach that chats with your own transactions. Every number comes from deterministic pandas tools, never the model, and each reply shows the data it checked. Works in Finnish, Swedish and English, with Claude or Gemini.'],
    links: [{ label: 'Live demo', href: live('money-wise-junction-2026') }, { label: 'View code', href: gh('MoneyWise_junction_2026') }, { label: 'Watch video', href: 'https://youtu.be/KpjejMlj3NM' }] },
  { id: 'p-wikipilot', title: 'WikiPilot', kicker: 'Time-travel RAG', when: 'Junction 2026', hue: 'rag', tags: ['rag', 'data'],
    line: 'Ask Wikipedia as it stood on any day since 2003',
    body: ['Vector search, full-text match and system-versioned history fused in one MariaDB query over 862,076 Wikipedia article versions since 2003, plus sentence-level blame and edit-war detection.'],
    links: [{ label: 'View code', href: gh('wiki_pilot_junction_2026') }] },
  { id: 'p-grpo', title: 'Teaching Gemma to show its work', kicker: 'LLM post-training', when: 'Kaggle · Jan 2026', hue: 'eval', tags: ['eval'],
    line: 'A 2B model post-trained with GRPO to reason first',
    body: ['For the Google Tunix hackathon, our team of four post-trained Gemma-2 2B with LoRA and GRPO on ARC science questions, rewarding format, visible reasoning and the correct answer. It reached 55% accuracy against a 25% random baseline, with 80% of answers in the required format.'],
    links: [{ label: 'Read the write-up', href: 'https://www.kaggle.com/prahashegde/writeups' }] },
  { id: 'p-quillo', title: 'Quillo', kicker: 'Document RAG', when: 'Dec 2026', hue: 'rag', tags: ['rag', 'data'],
    line: 'Cited answers from your documents and spreadsheets',
    body: ['Chat with your own documents and check every answer. Hybrid semantic and keyword search links claims to the exact passage, shown beside the PDF page. Spreadsheet questions become sandboxed SQL over every row, with the query on show.'],
    links: [{ label: 'Live app (sign-in)', href: live('quillo-rho') }, { label: 'View code', href: gh('Chat_with_Your_Data') }] },
  { id: 'p-pulse', title: 'Social Pulse', kicker: 'NLP + evaluation', when: 'Dec 2026', hue: 'eval', tags: ['eval', 'data'],
    line: 'Sentiment ensemble, benchmarked on 12,284 tweets',
    body: ['Sentiment, aspects and emotions with word-level explanations. Averaging three transformers scores 73.2% macro-F1 on 12,284 TweetEval tweets, +0.84 points over the single-model baseline (95% CI 0.32 to 1.42). The pipeline also caught one model that had trained on its own validation data.'],
    links: [{ label: 'View code', href: gh('Social-Pulse-sentiment-Analysis') }] },
  { id: 'p-f1', title: 'APEX: F1 race intelligence', kicker: 'Data product', when: 'Dec 2026', hue: 'data', tags: ['data'],
    line: 'Any two F1 drivers compared, lap by lap',
    body: ['Compares any two drivers in any session since 2023: lap-by-lap race story, distance-aligned telemetry, tyre strategy and a short pace projection that shows its own backtest error.'],
    links: [{ label: 'Live demo', href: live('f1-analytics-indol') }, { label: 'View code', href: gh('F1') }] },
  { id: 'p-vidsum', title: 'VidSum', kicker: 'Video understanding', when: 'Dec 2026', hue: 'rag', tags: ['rag'],
    line: 'Video summaries where every point links to its moment',
    body: ['Summaries and chat for any YouTube video, where every point links to the second it came from. If a video has no captions, Gemini watches it and writes the transcript.'],
    links: [{ label: 'Live demo', href: live('ai-video-summarizer-nu') }, { label: 'View code', href: gh('AI-Video-summarizer') }] },
  { id: 'p-careerforge', title: 'CareerForge AI', kicker: 'RAG platform', when: 'THWS · team of 4', hue: 'rag', tags: ['rag'],
    line: 'Resume matching, skill gaps and mock interviews',
    body: ['Reads a resume against a job description, scores the semantic match with embeddings, draws a skill-gap graph and runs an audio mock interview that grades spoken answers with Whisper.'],
    links: [{ label: 'View code', href: gh('CareerForge_AI') }] },
  { id: 'p-worldcup', title: 'World Cup 2026 predictor', kicker: 'Machine learning', when: 'Jul 2026', hue: 'data', tags: ['data'],
    line: 'Scorelines from 150 years of results',
    body: ['Combines time-decayed Elo ratings, engineered form and fatigue features, dual Poisson XGBoost models and Monte Carlo simulation of the tournament.'],
    links: [{ label: 'View code', href: gh('FIFA_WC_prediction_EDA') }] },
  { id: 'p-vae', title: 'Exploring latent faces', kicker: 'Generative models', when: 'Jan 2026', hue: 'data', tags: ['data'],
    line: 'VAEs that learn what makes one face differ from another',
    body: ['Variational autoencoders trained in PyTorch on the CelebA faces, then explored by blending two faces and by moving one latent dimension at a time. Comparing β = 4 and β = 10 shows the trade-off: cleaner separation of features, blurrier images.'],
    links: [{ label: 'View code', href: gh('Variational_Autoencoders') }] },
  { id: 'p-particle', title: 'Particle-filter tracking', kicker: 'State estimation', when: 'Jun 2025', hue: 'data', tags: ['data'],
    line: 'Follows several balls through noise and sensor dropouts',
    body: ['Estimates the position and speed of several identical balls in flight from noisy observations with gaps. Compares one joint filter, using K-means and Hungarian matching to tell the balls apart, with one filter per ball.'],
    links: [{ label: 'View code', href: gh('Particle-Filter') }] },
  { id: 'p-blackjack', title: 'Blackjack with RL', kicker: 'Reinforcement learning', when: 'Jul 2025', hue: 'data', tags: ['data'],
    line: 'Q-learning and SARSA agents that learn to count cards',
    body: ['Trains agents with Q-learning and SARSA, with and without card counting, and compares them on standard Blackjack, Spanish 21 and late surrender.'],
    links: [{ label: 'View code', href: gh('Blackjack_with_RL') }] },

  // Computer vision and robotics
  { id: 'p-hexapod', title: 'Hexapod Rescue Robot', kicker: 'Robotics + computer vision', when: 'Aug 2023 – Jun 2024', hue: 'robotics', tags: ['robotics', 'cv'],
    line: 'A six-legged robot that scouts for trapped workers',
    what: 'A six-legged robot for search and rescue in quarries and excavation sites. It streams live camera video with object detection and reports environmental readings to help rescuers judge survival chances.',
    body: ["When workers are trapped in a quarry or excavation site, rescuers often know little about the conditions inside. This six-legged robot is designed to go in first, over rough, confined ground that wheeled and tracked robots can't reach. A team project at Goa College of Engineering.",
      "I built the computer vision, which detects and recognises objects on the robot's camera feed, and worked on its movement using ROS.",
      'Live “Hexa Cam” video runs in a Flask web page with people, vehicles and laptops labelled. Temperature, humidity, gas and distance sensors feed a survival-chance rating, and a Blynk dashboard shows live gauges and history charts.'],
    stack: ['Python', 'ROS', 'OpenCV', 'Object detection', 'Machine learning', 'Flask', 'Arduino', 'Blynk', 'Embedded systems'],
    video: { src: '/assets/hexapod-walk', label: 'The hexapod stands up on six legs and walks across a stone floor (no sound)', length: '35 sec', silent: true },
    photo: { src: '/assets/hexapod-robot.webp', w: 796, alt: 'Grey six-legged robot with a front-mounted camera and ultrasonic sensor, standing on stone paving' } },
  { id: 'p-drowsy', title: 'DrowsyGuard', kicker: 'On-device vision', when: 'Dec 2026', hue: 'cv', tags: ['cv'],
    line: 'Spots a tired driver, on the device and offline',
    body: ["Watches a driver for microsleeps, slow blinks, yawns and head nods, entirely in the browser and offline. Fixing a mismatch between training and live mouth crops took yawn accuracy from 76% to 100% on a small public test set. Real cabins are harder, so the alarm relies on signals over time, never on a single frame."],
    links: [{ label: 'Live demo', href: live('driver-drowsiness-detection-system-red') }, { label: 'View code', href: gh('Driver-Drowsiness-Detection-System') }] },
  { id: 'p-secure', title: 'Secure AI smart lock', kicker: '3D vision', when: 'CAIRO.thws expo', hue: 'cv', tags: ['cv'],
    line: 'A lock that a photo of you can’t open',
    body: ["Uses stereo vision to check real depth in real time, so a printed photo or a screen can't unlock it. Runs on a Raspberry Pi 5 with two camera modules. Demonstrated live at the CAIRO.thws expo.", 'We compared several face-recognition pipelines. The one we chose (YuNet + SFace) made no errors at 15 ms per frame, in a small test of 150 images and three people.'],
    links: [{ label: 'View code', href: gh('Vision_pro_surveillance') }, { label: 'Paper draft', href: gh('Vision_Pro_Research-Paper') }] },
  { id: 'p-football', title: 'Edge Football Analytics', kicker: 'Computer vision', when: 'Dec 2026', hue: 'cv', tags: ['cv', 'data'],
    line: 'Match video in, tactical analysis out, on a 4 GB laptop GPU',
    body: ['Detects and tracks every player and the ball, splits teams by kit colour and corrects for camera movement. A homography maps the video onto a real 105 × 68 m pitch, which gives true speeds, pass networks, pressing and space control. Without calibration, the dashboard labels its distances as estimates. A 15-second clip takes about a minute on an RTX 3050 Ti laptop.'],
    links: [{ label: 'View code', href: gh('Football_player_detection_tracking') }] },
  { id: 'p-airtouchpad', title: 'AirTouchpad', kicker: 'Hand tracking + CNNs', when: 'Dec 2026', hue: 'cv', tags: ['cv'],
    line: 'Handwriting in the air, read by CNNs in your browser',
    body: ['Write, calculate and move your mouse with hand gestures. Two CNNs I trained in PyTorch (98.97% on MNIST digits, 90.0% on 47 EMNIST classes) run in the browser, which checks its output against PyTorch on load. No video leaves the device.'],
    links: [{ label: 'Live demo', href: live('airtouchpad') }, { label: 'View code', href: gh('Air_Touchpad') }] },
  { id: 'p-lane', title: 'LaneVision', kicker: 'Driving perception', when: 'Dec 2026', hue: 'cv', tags: ['cv'],
    line: 'Lane and collision warnings from ordinary road video',
    body: ['Finds lanes, tracks traffic and warns of lane departures and collisions on ordinary road video, with no camera calibration. Mean lateral error is 2.0 cm on 15 synthetic scenes with exact ground truth; real footage is scored for stability only.'],
    links: [{ label: 'View code', href: gh('Lane-Detection-GUI') }] },
  { id: 'p-xray', title: 'Explainable X-ray AI', kicker: 'Explainable + edge AI', when: 'THWS · team of 3', hue: 'cv', tags: ['cv'],
    line: 'Pneumonia detection that shows where it looked',
    body: ['A fine-tuned ResNet50 finds pneumonia on chest X-rays with 86.5% accuracy on 624 test images. It catches 94% of pneumonia cases, but also flags 26% of healthy scans. Grad-CAM and LIME show which regions drove each prediction.', 'A second part prunes a vision model for edge devices: zeroing half its filters cut the zipped file from 39.6 to 21.7 MB. Built with Rohan Sanjay Patil and Vidya Padmanabha.'],
    links: [{ label: 'View code', href: gh('Explainable-and-Edge-Al') }] },
  { id: 'p-traffic', title: 'Traffic sign recognition', kicker: 'Custom ResNet', when: 'PyTorch', hue: 'cv', tags: ['cv'],
    line: 'Reads 43 kinds of road sign from a live webcam',
    body: ['A residual network I wrote and trained in PyTorch on the German GTSRB dataset, reaching about 97% test accuracy across 43 sign classes. On a webcam, a voting filter over recent frames keeps the prediction from flickering.'],
    links: [{ label: 'View code', href: gh('Traffic-Sign-Recognition') }] },
  { id: 'p-trainer', title: 'AI personal trainer', kicker: 'Pose estimation', when: 'MediaPipe', hue: 'cv', tags: ['cv'],
    line: 'Rep counting and form feedback at 30+ FPS on a CPU',
    body: ['Tracks 33 body landmarks, measures the elbow angle and counts reps with a state machine.'],
    links: [{ label: 'View code', href: gh('AI-Personal-Trainer-Bicep-Curl-Counter') }] },
  { id: 'p-sahi', title: 'Small-object detection', kicker: 'Small objects', when: 'SAHI', hue: 'cv', tags: ['cv'],
    line: 'Finds objects that standard detectors miss',
    body: ['Uses slicing-aided hyper inference (SAHI): the detector runs on every slice of a high-resolution image, then the results are merged.'],
    links: [{ label: 'View code', href: gh('smallObjectDetection-using-SAHI') }] },
];

// Deployed apps. `id` is the project entry each one belongs to; it gets a Live badge, a screenshot and a tip.
export type Demo = { id: string; title: string; href: string; shot: string; tryThis: string;
  /** The app allows other sites to frame it, so it can run inside the page. */
  embed?: boolean;
  /** Set when visitors can't get in on their own. */
  signIn?: boolean;
  /** There is no -2400.webp version of the screenshot. */
  small?: boolean };
export const demos: Demo[] = [
  { id: 'p-footballkg', title: 'Football Graph', href: live('footballkg'), shot: '/demos/footballkg.webp', tryThis: 'ask how Pelé and Messi are connected', embed: true },
  { id: 'p-permrag', title: 'Permission RAG', href: live('permission-rag'), shot: '/demos/permrag.webp', tryThis: 'ask about salary bands as Alice from HR, then as Dave the intern' },
  { id: 'p-pushback', title: 'Pushback', href: live('pushback-junction-2026'), shot: '/demos/pushback.webp', tryThis: 'load one of the six sample letters' },
  { id: 'p-airtouchpad', title: 'AirTouchpad', href: live('airtouchpad'), shot: '/demos/airtouchpad.webp', tryThis: 'write a sum by hand, or with the mouse if you have no camera', embed: true },
  { id: 'p-patchpilot', title: 'PatchPilot', href: live('patchpilot-mu'), shot: '/demos/patchpilot.webp', tryThis: 'the LRU cache quick start' },
  { id: 'p-moneywise', title: 'MoneyWise', href: live('money-wise-junction-2026'), shot: '/demos/moneywise.webp', tryThis: 'switch customers, then ask the coach', embed: true },
  { id: 'p-vidsum', title: 'VidSum', href: live('ai-video-summarizer-nu'), shot: '/demos/vidsum.webp', tryThis: 'paste a talk you never finished', embed: true },
  { id: 'p-drowsy', title: 'DrowsyGuard', href: live('driver-drowsiness-detection-system-red'), shot: '/demos/drowsyguard.webp', tryThis: 'start a drive and fake a yawn' },
  { id: 'p-f1', title: 'APEX F1', href: live('f1-analytics-indol'), shot: '/demos/f1.webp', tryThis: 'compare two laps', embed: true },
  { id: 'p-quillo', title: 'Quillo', href: live('quillo-rho'), shot: '/demos/quillo.webp', tryThis: 'upload a spreadsheet and open Analytics', signIn: true, small: true },
];

export const allProjects = [...featured, ...more];

// "What are you hiring for?": each role points to the evidence for it. `id` is where the proof lives on the page.
export type Fit = { id: string; role: string; hue: Hue; pitch: string; proof: { id: string; label: string; text: string }[]; stack: string[] };
export const fits: Fit[] = [
  { id: 'llm', role: 'AI / LLM engineer', hue: 'agents',
    pitch: 'I build agents and RAG systems, and the evals that tell you whether to trust them.',
    proof: [
      { id: 'x-bmw', label: 'BMW Group', text: 'LLM and RAG systems for real production problems in BMW plants' },
      { id: 'p-pushback', label: 'Pushback', text: 'Live agent that cites a source for every claim and strips invented ones' },
      { id: 'p-permrag', label: 'Permission-aware RAG', text: 'Live: text you may not read never reaches the model, guarded by 193 test cases' },
      { id: 'p-tiebreak', label: 'Tiebreak', text: 'An eval of 8 open-weight models: 684 graded responses, no LLM judge' },
    ],
    stack: ['Tool calling', 'RAG', 'Evals', 'Qdrant', 'FastAPI', 'Claude, Gemini, open models'] },
  { id: 'ml', role: 'Machine learning engineer', hue: 'eval',
    pitch: 'I train, post-train and ship models, and I measure them before I believe them.',
    proof: [
      { id: 'p-grpo', label: 'GRPO on Gemma-2 2B', text: 'Team of four, 55% accuracy on ARC vs. a 25% random baseline' },
      { id: 'p-pulse', label: 'Social Pulse', text: 'Transformer ensemble with confidence intervals and a data-contamination check' },
      { id: 'p-costrouter', label: 'RAG Cost Router', text: 'Half the cost of the large model, with the accuracy trade-off measured' },
      { id: 'x-ei', label: 'EI Systems', text: 'ML pipelines for real-time data processing, training and deployment' },
    ],
    stack: ['PyTorch', 'TensorFlow', 'XGBoost', 'LoRA and GRPO', 'scikit-learn', 'Docker, AWS'] },
  { id: 'cv', role: 'Computer vision engineer', hue: 'cv',
    pitch: 'I build vision systems that run in real time on modest hardware.',
    proof: [
      { id: 'p-secure', label: 'Secure AI smart lock', text: 'Stereo depth on a Raspberry Pi 5, so a photo can’t unlock it' },
      { id: 'p-garmi', label: 'GARMI care robot', text: 'Face recognition, person following and emergency hand signs, running on TUM’s care robot' },
      { id: 'p-selfdriving', label: 'Self-driving car in CARLA', text: 'One camera, from perception to control: 48 of 50 routes completed in an unseen town' },
      { id: 'x-next24', label: 'NEXT24Tech', text: 'Real-time lane detection on custom datasets, from preprocessing to evaluation' },
    ],
    stack: ['PyTorch', 'OpenCV', 'YOLO', 'ONNX Runtime', 'MediaPipe', 'ROS 2', 'Stereo vision', 'Grad-CAM'] },
  { id: 'kg', role: 'Data / knowledge graph engineer', hue: 'data',
    pitch: 'I turn scattered tables into connected data that people and models can query.',
    proof: [
      { id: 'x-bmw', label: 'BMW Group', text: 'Knowledge graphs over complex, multi-source automotive data' },
      { id: 'p-footballkg', label: 'Football graph', text: 'Live: 120,496 nodes, 421,592 edges and an agent on top' },
      { id: 'p-wikipilot', label: 'WikiPilot', text: 'Vector, full-text and time-travel SQL over 862,076 article versions' },
      { id: 'p-f1', label: 'APEX', text: 'Live F1 analytics with distance-aligned telemetry' },
    ],
    stack: ['Python, SQL', 'Palantir Foundry', 'DuckDB', 'NetworkX', 'FastAPI', 'React and TypeScript'] },
];

export type Filter = 'all' | Tag;
export const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'agents', label: 'Agents' },
  { id: 'rag', label: 'RAG & retrieval' },
  { id: 'eval', label: 'Evals & post-training' },
  { id: 'cv', label: 'Computer vision' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'data', label: 'Graphs, data & ML' },
];

export type Role = { id: string; when: string; place: string; title: string; org: string; points: string[]; stack?: string[]; current?: boolean };

export const experience: Role[] = [
  { id: 'x-bmw', when: 'Mar 2026 – present', place: 'Munich, Germany', title: 'Artificial Intelligence Intern', org: 'BMW Group', current: true,
    points: [
      'Build knowledge graphs that connect complex, multi-source automotive data into entities and relationships.',
      'Develop and optimize LLM and RAG systems that solve real production problems in BMW plants.',
      'Run end-to-end AI pipelines on enterprise LLM APIs, Palantir Foundry and cloud infrastructure.',
    ],
    stack: ['Knowledge graphs', 'RAG', 'Enterprise LLM APIs', 'Palantir Foundry'] },
  { id: 'x-ei', when: 'Aug 2024 – Dec 2024', place: 'India', title: 'Machine Learning Intern', org: 'EI Systems',
    points: [
      'Designed ML pipelines for real-time data processing, training and deployment.',
      'Built predictive models with feature engineering to improve automation efficiency and accuracy.',
    ] },
  { id: 'x-next24', when: 'Apr 2024 – Jun 2024', place: 'India', title: 'Machine Learning Engineer Intern', org: 'NEXT24Tech Technologies',
    points: ['Built a real-time road lane detection model on custom datasets, from preprocessing to evaluation.'] },
  { id: 'x-persistent', when: 'Jul 2023 – Oct 2023', place: 'India', title: 'Software and AI Intern', org: 'Persistent Systems',
    points: ['Integrated OpenAI APIs into an e-commerce platform and built a real-time customer-support chatbot.'] },
];

export const skills: { title: string; hue: Hue; items: string[] }[] = [
  { title: 'LLM systems', hue: 'agents', items: ['Tool-calling agents', 'RAG and hybrid retrieval', 'Evals and deterministic graders', 'LoRA and GRPO post-training', 'Knowledge graphs', 'Prompt and reward design'] },
  { title: 'Models and serving', hue: 'rag', items: ['Claude, Gemini, OpenAI APIs', 'Qwen, Llama, Gemma, Nemotron', 'Ollama, Groq, OpenRouter', 'Qdrant, FAISS, embeddings', 'LangChain, Hugging Face', 'Prometheus and Grafana'] },
  { title: 'Machine learning', hue: 'cv', items: ['PyTorch', 'TensorFlow and Keras', 'scikit-learn', 'CNNs, detection and tracking', 'OpenCV, MediaPipe, YOLO', 'ONNX Runtime (in the browser)'] },
  { title: 'Engineering', hue: 'eval', items: ['Python, SQL, C++', 'FastAPI, PostgreSQL', 'React and TypeScript', 'Docker, AWS, Linux', 'ROS 2', 'Palantir Foundry', 'Git and CI/CD'] },
];

export type Focus = { tag: 'data' | 'agents' | 'cv'; title: string; link: string; text: string; area: string; groups: { tag: Tag; title?: string }[] };

export const about = {
  lead: 'I enjoy turning good ideas into AI that people can rely on.',
  paragraphs: [
    'I’m from Goa, India, and I now live in Munich. I’m an AI Intern at BMW Group, where I build knowledge graphs and LLM systems for production plants, and I’m studying for an MSc in Artificial Intelligence at THWS.',
    'I care about AI that is useful and easy to trust. That’s why I test my work carefully, show where answers come from and keep things simple for the people who use them.',
    'I learn best by building. That has led to a care robot that follows people, an agent that helps with unfair letters and a map of 150 years of football. Several of my projects were team efforts, and those are often the most fun. If you’re working on something interesting, I’d love to hear about it.',
  ],
  focusTitle: "Three things I'll happily talk about for too long",
  // Each card opens a pop-up with the projects of its `groups`. A project appears once, in the first group it matches.
  focus: [
    { tag: 'data', title: 'Knowledge graphs', link: 'See the graph projects',
      area: 'Graphs, data and machine learning', groups: [{ tag: 'data' }],
      text: "I studied electronics, where the problem was usually a loose connection. Then I moved to data, and it's still usually a loose connection." },
    { tag: 'agents', title: 'LLMs and agents', link: 'See the LLM projects',
      area: 'LLMs and agents', groups: [{ tag: 'agents', title: 'Agents' }, { tag: 'rag', title: 'RAG and retrieval' }, { tag: 'eval', title: 'Evals and training' }],
      text: 'That friend with an answer for everything and a source for nothing. I love them. I also check their homework, with tools, citations and evals.' },
    { tag: 'cv', title: 'Computer vision', link: 'See the vision projects',
      area: 'Computer vision', groups: [{ tag: 'robotics', title: 'Robots and driving' }, { tag: 'cv', title: 'Seeing and understanding' }],
      text: "I built a smart lock that won't open for a photo of you, however good the photo. It has trust issues too. I've never been prouder." },
  ] as Focus[],
  education: [
    { degree: 'MSc Artificial Intelligence', school: 'Technical University of Applied Sciences Würzburg-Schweinfurt (THWS)', year: '2025 – present' },
    { degree: 'BTech Electronics and Computer Engineering', school: 'Goa College of Engineering', year: '2024' },
  ],
  languages: [
    { name: 'English', level: 'C1' },
    { name: 'German', level: 'B1' },
    { name: 'Hindi', level: 'C2' },
    { name: 'Marathi', level: 'C2' },
    { name: 'Konkani', level: 'C2' },
  ],
};

// One-line versions for the copyable summary and the chat.
export const educationText = about.education.map((e) => `${e.degree}, ${e.school} (${e.year})`).join('; ');
export const languagesText = about.languages.map((l) => `${l.name} (${l.level})`).join(', ');

// The PDF CV (Cv.tsx). Experience, education, skills and languages come from the lists above.
// It is meant to fill exactly two pages. Run `npm run cv` after changing any of them.
export const cv: { headline: string; profile: string; projects: { title: string; when: string; what: string; points: string[]; tech: string; link?: string }[] } = {
  headline: 'AI Engineer | LLM systems, agents, evals and knowledge graphs',
  profile: 'AI engineer who builds systems you can check: agents that cite their sources, RAG that respects permissions, and evals that catch what models get wrong. Currently an AI Intern at BMW Group in Munich and an MSc Artificial Intelligence student at THWS. Open to full-time AI/ML roles.',
  projects: [
    { title: 'Tiebreak: LLM evaluation', when: 'Nov 2026', what: 'An eval that tests whether models apply the new 2026 World Cup tie-break rules.',
      points: [
        'Wrote 19 tasks with exact, hand-derived answers and a deterministic grader, and ran 8 open-weight models.',
        'Six large open models scored 43% from memory and 91% with the rule text. 93% of wrong closed-book answers matched the old rules, which points to stale knowledge rather than poor reasoning.',
      ],
      tech: 'Eval design, deterministic grading, failure diagnosis', link: gh('Micro1_Eval') },
    { title: 'Permission-aware RAG', when: '2026', what: 'Multi-tenant document search where unauthorized text never reaches the model.',
      points: [
        'Filters retrieval by user, re-checks every passage, and records each question in a hash-chained audit log.',
        'Runs 193 test cases on every push, including prompt injection and a deliberately broken index.',
      ],
      tech: 'Qdrant, BM25, FastAPI, PostgreSQL, OpenID Connect, React', link: live('permission-rag') },
    { title: 'GARMI care robot, robo.innovate hackathon', when: 'Oct 2026', what: 'Computer vision for TUM’s research robot for elderly care, in a team of five.',
      points: [
        'Built face recognition, person tracking and a follow controller that ran on the real robot.',
        'Added hand signs to start or stop following and to trigger a (simulated) emergency alert.',
      ],
      tech: 'YOLOv8, ByteTrack, MediaPipe, OpenCV, ROS 2, Python' },
    { title: 'Football Knowledge Graph', when: 'Dec 2026', what: 'Men’s international football since 1872 as one graph, with an agent that answers from it.',
      points: ['Connected 50,099 matches into 120,496 nodes and 421,592 edges. The agent searches entities, writes read-only SQL and finds paths between players.'],
      tech: 'Knowledge graph, tool-calling agent, SQL', link: live('footballkg') },
    { title: 'Pushback, Junction hackathon', when: '2026', what: 'An AI advocate that checks unfair letters claim by claim against current law.',
      points: ['Researches official sources live, gives each claim a verdict and drafts a reply. Citations the model invents are removed automatically.'],
      tech: 'Exa search, Gemini vision, citation grounding', link: live('pushback-junction-2026') },
    { title: 'RAG Cost Router', when: 'Dec 2026', what: 'Uses the large model only when the small one isn’t good enough.',
      points: ['On 500 SQuAD questions, a learned verifier cut the cost to 52% of always using the large model, with 68% correct against 76%.'],
      tech: 'Semantic cache, learned verifier, Qdrant, FastAPI, Docker', link: gh('Cost_Router') },
  ],
};

// Interests. To add a photo, put an image in public/interests/ and set `photo`,
// e.g. photo: '/interests/hiking.jpg'; `pos` is the CSS object-position for the crop.
// Without a photo the card shows an illustration.
export type Interest = {
  id: string; title: string; line: string; /** Drawn when there is no photo. */ icon?: 'mountain' | 'run' | 'globe' | 'pen' | 'ball'; hue: Hue;
  photo?: string; pos?: string; alt?: string; link?: Link;
  /** Photo credit for images that are not Prahas's own (required by CC licences). */
  credit?: { text: string; href: string };
};

export const interests: Interest[] = [
  { id: 'hiking', title: 'Hiking', icon: 'mountain', hue: 'cv',
    photo: '/interests/hiking-summit.webp', pos: '50% 78%', alt: 'Prahas standing on a rocky summit above forested valleys and Alpine peaks',
    line: 'Long trails, early starts and no notifications. The best place I know to think a problem through.' },
  { id: 'football', title: 'Football', icon: 'ball', hue: 'data',
    photo: '/interests/football-messi.webp', pos: '50% 45%', alt: 'Lionel Messi dribbling past AS Roma defenders in a 2015 pre-season match',
    credit: { text: 'Photo: Justine Magny, CC BY-SA 2.0', href: 'https://commons.wikimedia.org/wiki/File:Messi_v_AS_Roma_2015.jpg' },
    line: 'Playing and watching. Team sport taught me most of what I know about passing the ball at the right moment.' },
  { id: 'travel', title: 'Travelling', icon: 'globe', hue: 'rag',
    photo: '/interests/mountain-lake.webp', pos: '50% 50%', alt: 'A turquoise mountain lake seen from a grassy slope, with snowy peaks behind',
    line: 'From Goa to Germany and onward. New cities, new food, and a lot of trains.' },
  { id: 'blog', title: 'Travel writing', icon: 'pen', hue: 'agents',
    photo: '/interests/paris-night.webp', pos: '50% 100%', alt: 'Glowing street lamps on the Pont Alexandre III in Paris at night, with the lit dome of Les Invalides behind',
    line: 'My travel blog: the places, the people and the small details worth remembering.' },
  { id: 'building', title: 'Building things', hue: 'robotics',
    photo: '/interests/hexa-cam.webp', pos: '10% 50%', alt: 'Purple night-camera picture of Prahas sitting on the floor, with a blue detection box labelled person around him',
    line: 'AI, robots and computer vision algorithms. Here, my Hexa Cam correctly concludes that I’m a person.' },
  { id: 'running', title: 'Running', icon: 'run', hue: 'eval',
    photo: '/interests/valley-view.webp', pos: '50% 74%', alt: 'Prahas crouching on a mountain viewpoint above a town in a wide Alpine valley',
    line: 'Steady kilometres before the day starts. Consistency beats intensity, in engineering too.' },
];
