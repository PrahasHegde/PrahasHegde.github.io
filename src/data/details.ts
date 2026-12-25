// Extra facts for the project pop-ups, taken from each project's README. Not printed in the PDF CV.
export type Details = { points: string[]; stack?: string[]; metrics?: { v: string; l: string }[] };

export const details: Record<string, Details> = {
  'p-tiebreak': { points: [
    'Each task exercises one clause of Article 13. Its answer was derived by hand, then re-derived by a reference implementation; both had to agree.',
    'On 8 of the 19 tasks, none of the 128 answers from memory was correct. With the rule text, 119 of 128 were.',
    'Small 7–8B models fail either way (5–11%), because they can’t reliably build the table.',
  ] },
  'p-garmi': { points: [
    'Names are a majority vote over recent frames, so labels don’t flicker.',
    'A gesture only counts once it is held, so a stray hand never triggers an alert.',
    'It can follow one enrolled person only, and waits instead of switching to a bystander.',
    'Speed changes are limited, and an old command counts as “stop”.',
  ] },
  'p-permrag': { points: [
    'Classification levels, roles and individual grants decide who can read what.',
    'Losing access to a document also hides older answers that were based on it.',
    'People can request missing information, and admins approve or deny it.',
    'Flags documents that contain passwords, card or bank numbers, or that are shared too widely.',
  ] },
  'p-pushback': { points: [
    'Highlights the claims, amounts and dates in the letter in about two seconds.',
    'Verdicts read Likely invalid, Questionable, Valid or Unverified, and official sources are marked.',
    'Shows the money at stake, the next deadline and the other side’s best argument.',
    'Nothing is sent until you approve it.',
  ] },
  'p-footballkg': { stack: ['Python', 'NetworkX', 'DuckDB', 'FastAPI', 'Groq tool calling', 'React + TS', 'd3-force'], points: [
    'Replay football history decade by decade, with team size showing Elo rating.',
    'A club view links clubs that shared players, and a pipeline view shows where national-team players built their careers.',
    'Compare teams and players: head-to-heads, goals, caps, clubs and team-mates.',
    'Tested with pytest and Vitest.',
  ] },
  'p-patchpilot': { points: [
    'Import an existing Python project as a ZIP, review the diff and download the patched result.',
    'Optional web search gives the planner and the coder current documentation, treated as untrusted.',
    'The turn budget grows while the agent makes progress, up to a fixed maximum.',
    'A build only counts as successful if at least one test ran and all of them pass.',
  ] },
  'p-costrouter': { points: [
    'A cached answer is reused only if numbers and negations match and a model confirms the meaning.',
    'Hybrid search puts the right passage first for 76% of questions, against 64% with embeddings alone.',
    'Separate documents, caches, budgets and rate limits for each tenant.',
  ] },
  'p-kg': { stack: ['Knowledge graphs', 'RAG', 'Enterprise LLM APIs', 'Palantir Foundry'], points: [
    'Part of my current role as AI Intern at BMW Group in Munich.',
    'The pipelines run end to end on enterprise LLM APIs, Palantir Foundry and cloud infrastructure.',
    'This is internal work, so there is no code or demo to share.',
  ] },
  'p-football': { stack: ['YOLO26', 'BoT-SORT', 'Homography', 'Optical flow', 'FastAPI', 'React + TS'], metrics: [{ v: '~1 min', l: 'to analyse a 15 s clip on an RTX 3050 Ti laptop' }], points: [
    'Broken tracks are stitched back together once the whole clip has been seen.',
    'Counts possession, passes, sprints, pressing and defensive-line height.',
    'The dashboard plays the video in sync with a live 2D radar; click an event to jump to it.',
    'Passes are inferred from changes of possession, so long balls out of view are missed.',
  ] },
  'p-grpo': { stack: ['Gemma-2 2B', 'GRPO', 'LoRA', 'Google Tunix'], metrics: [{ v: '55%', l: 'accuracy on ARC, against 25% at random' }, { v: '80%', l: 'of answers in the required format' }], points: [
    'LoRA trains small adapter weights instead of the whole model.',
    'GRPO samples several answers to each question and reinforces the ones that score best.',
    'The write-up is on Kaggle.',
  ] },
  'p-wikipilot': { stack: ['MariaDB vector search', 'System versioning', 'Gemini', 'bge-m3', 'FastAPI', 'React'], metrics: [{ v: '862,076', l: 'article versions' }, { v: '12.2 GB', l: 'of wikitext, queryable with SQL' }], points: [
    'Click a sentence to see who wrote it, when, and each time it was removed or restored.',
    'A heat map shows which text is settled and which is fresh, on any date.',
    'Compares how Finnish, Swedish and English Wikipedia tell the same story.',
    'Ask by voice, listen to answers and read any version in 12 languages.',
  ] },
  'p-pulse': { stack: ['Twitter-RoBERTa', 'BERTweet', 'XLM-RoBERTa', 'DeBERTa-v3', 'Integrated Gradients', 'GoEmotions'], metrics: [{ v: '73.2%', l: 'macro-F1 on 12,284 tweets' }, { v: '60%', l: 'lower calibration error than the baseline' }], points: [
    '“Love the camera, hate the battery” comes out as mixed: camera positive, battery negative.',
    'A simple average beat a learned combiner, and the project shows why.',
    'Upload a CSV to get trends, topics and a queue for human review.',
    'All models run on your own machine.',
  ] },
  'p-drowsy': { stack: ['PyTorch', 'ONNX Runtime Web', 'MediaPipe', 'React + TS', 'PWA', 'FastAPI', 'Docker'], metrics: [{ v: '~1 ms', l: 'per model on a laptop CPU' }, { v: '6 MB', l: 'per model, 1.5 M parameters' }], points: [
    'Alerts escalate from a chime to a spoken warning to a full-screen alarm.',
    'Suggests the nearest rest areas when fatigue builds up.',
    'Every drive ends with a fatigue timeline, a safety score and a route map.',
    'A one-minute check before setting off rates how fit you are to drive.',
  ] },
  'p-airtouchpad': { stack: ['PyTorch', 'CNNs', 'MediaPipe', 'React', 'WebSocket bridge'], metrics: [{ v: '98.97%', l: 'on MNIST digits' }, { v: '90.0%', l: 'on 47 EMNIST classes' }], points: [
    'Five modes: calculator, writing, sketching, touchpad and a 60-second challenge.',
    'Smart shapes turn a rough circle into a perfect one.',
    'A small local helper moves the real mouse, and only after a one-time pairing code.',
    'Works with a mouse, pen or touch screen when there is no camera.',
  ] },
  'p-quillo': { stack: ['Hybrid search', 'Groq', 'FastAPI', 'PostgreSQL', 'React', 'Docker'], points: [
    'Reads PDF, Word, Markdown, text, CSV and Excel files.',
    'Works out what to search for first, so follow-ups like “what about the second one?” work.',
    'Every spreadsheet gets a dashboard with totals, trends and filters.',
    'If one model reaches its rate limit, another steps in and the answer says so.',
  ] },
  'p-moneywise': { stack: ['Tool calling', 'pandas', 'Claude or Gemini', 'Python'], points: [
    'Sorts spending into three baskets: fixed essentials, irregular essentials and everyday spending.',
    'Shows what is safe to spend this week, with the calculation behind it.',
    'Compares spending with the Finnish average from Statistics Finland.',
    'Never recommends specific investment products, and points people in distress to debt counselling.',
  ] },
  'p-lane': { stack: ['YOLO11', 'Multi-object tracking', 'OpenCV', 'Pure pursuit'], metrics: [{ v: '2.0 cm', l: 'mean lateral error, synthetic scenes' }, { v: '0.14°', l: 'mean heading error, synthetic scenes' }], points: [
    'Learns the camera geometry from each video, so dash cams, phones and drones all work.',
    'Falls back to the road edges when there are no lane markings.',
    'Estimates distance and time to collision from a single camera.',
    'Comes as a desktop app and a batch command-line tool.',
  ] },
  'p-secure': { stack: ['Raspberry Pi 5', 'Stereo vision', 'YuNet + SFace', 'OpenCV', 'Arduino', 'Python'], metrics: [{ v: '15 ms', l: 'per frame for the chosen pipeline' }], points: [
    'Compares the eyes and nose across both cameras to measure real depth.',
    'Recognition runs on the device, with no cloud delay.',
    'An Arduino and a relay drive a 12 V solenoid lock.',
    'A web dashboard handles registration, live monitoring and approvals.',
  ] },
  'p-hexapod': { points: [
    'Full title: Hexapod for the Rescue of Excavation Site Trapped Workers.',
    'Six legs keep it stable on uneven, confined terrain.',
    'The survival-chance rating is calculated from the sensor readings, for example “Moderate”.',
    'Rescuers can monitor it remotely.',
  ] },
  'p-xray': { stack: ['PyTorch', 'ResNet50', 'Grad-CAM', 'LIME', 'ResNet18 pruning'], metrics: [{ v: '94%', l: 'of pneumonia cases caught' }, { v: '86.5%', l: 'accuracy on 624 test images' }], points: [
    'Grad-CAM looks inside the model; LIME treats it as a black box. Using both gives two views of each prediction.',
    'The pruning part compares L2-norm and Taylor pruning, in one step and in five.',
    'It includes a design concept for inspecting bottles on a factory line, which was not built.',
  ] },
  'p-traffic': { stack: ['PyTorch', 'Custom ResNet', 'OpenCV', 'GTSRB'], metrics: [{ v: '~97%', l: 'test accuracy' }, { v: '43', l: 'sign classes' }], points: [
    'Three stages of residual blocks grow from 64 to 256 channels.',
    'Trained for 15 epochs with data augmentation.',
    'Reports loss curves, a confusion matrix and per-class results.',
    'Works on single images as well as a live webcam.',
  ] },
  'p-vae': { stack: ['PyTorch', 'VAE and β-VAE', 'CelebA'], metrics: [{ v: '128', l: 'latent dimensions' }, { v: '64 × 64', l: 'pixel face images' }], points: [
    'The encoder and decoder have four convolutional layers each.',
    'Moving one latent dimension can turn the head or change the skin tone.',
    'With a low β, features stay tangled: changing the hair might also change the gender.',
  ] },
  'p-vidsum': { stack: ['Gemini', 'FastAPI', 'React 19 + TS', 'Tailwind CSS', 'PWA', 'Vercel'], points: [
    'Six summary styles, from key takeaways to study notes with a self-quiz.',
    'Click any line of the transcript to jump to that moment.',
    'Summarises in 18 languages, whatever the video’s language.',
    'Installs on a phone and takes videos shared from the YouTube app on Android.',
  ] },
  'p-f1': { stack: ['React', 'Vite', 'OpenF1 API'], points: [
    'Six views: overview, race story, pace, telemetry, strategy and weather.',
    'A ghost replay shows both cars on track, in sync with the charts.',
    'Includes team radio, safety-car periods and overtakes.',
    'The pace projection is a simple trend, not machine learning, and says so.',
  ] },
  'p-worldcup': { stack: ['XGBoost', 'Elo ratings', 'Poisson models', 'Monte Carlo', 'Python'], metrics: [{ v: '49,000+', l: 'international results since 1872' }], points: [
    'Features include form, fatigue, knockout pressure and head-to-head history.',
    'The analysis found that World Cup scoring has declined since the 1950s.',
    'Roughly one in five World Cup matches ends in a draw.',
    'A dashboard shows ratings, title chances and a match simulator.',
  ] },
  'p-careerforge': { stack: ['Llama 3.3 70B', 'Groq', 'LangChain', 'FAISS', 'Whisper', 'Streamlit'], points: [
    'Feedback from three points of view: HR recruiter, senior engineer and CTO.',
    'The skill graph shows what you have in green and what is missing in red.',
    'Collects a company’s values, news and tech stack from the web.',
    'Exports a PDF report.',
  ] },
  'p-rivalsense': { stack: ['React', 'FastAPI', 'Context.dev', 'Supabase'], points: [
    'Ask about companies and markets, then open the source behind each claim.',
    'Compares products only when their identity is confirmed and the currencies match.',
    'A pricing simulator estimates gross profit from price, cost and units.',
    'Saved answers keep their citations and the time they were retrieved.',
  ] },
  'p-trainer': { stack: ['MediaPipe Pose', 'OpenCV', 'NumPy', 'Python'], metrics: [{ v: '30+', l: 'FPS on a CPU' }, { v: '33', l: 'body landmarks' }], points: [
    'The elbow angle comes from the shoulder, elbow and wrist positions.',
    'A rep counts only after a full move between “down” and “up”.',
    'A progress bar fills as the arm curls and turns from red to yellow to green.',
  ] },
  'p-sahi': { stack: ['SAHI', 'Sliced inference', 'FiftyOne', 'Python'], points: [
    'The image is cut into slices that cover it completely.',
    'The detector runs on every slice, so small objects fill more of its view.',
    'The detections are merged into one list for the whole image.',
    'Results are explored in FiftyOne.',
  ] },
  'p-particle': { stack: ['Particle filters', 'K-means', 'Hungarian matching', 'Python'], points: [
    'Each ball’s state is its position and velocity, moving under gravity.',
    'The filters keep estimating while the sensor drops out.',
    'One joint filter captures how the balls interact, but costs more to compute.',
    'One filter per ball scales better and works well once the paths separate.',
  ] },
  'p-blackjack': { stack: ['Q-learning', 'SARSA', 'NumPy', 'Matplotlib'], points: [
    'Agents learn from thousands of simulated hands instead of fixed rules.',
    'With card counting, both the bets and the moves adapt to the count.',
    'Q-learning learns from the best next move, SARSA from the move it actually makes.',
    'Compares win rates between strategies and rule variations.',
  ] },
};
