const inputTypes = ['Images', 'Audio/video', 'Records', 'Text'];
const stages = ['Completed', 'Prototype', 'Hackathon', 'Research'];

const projects = [
  {
    id: 'pothole', name: 'Roads at 14.66 FPS', short: 'Road vision', field: 'vision', x: 0, y: 1, sticker: 'camera',
    title: 'A road, a camera and a Pi.',
    detail: 'Real-Time Road Anomaly Detection',
    note: 'A road camera leaves little time to decide which frames to keep. I built the Flask dashboard that let our team watch the detector, replay a clip and see where the Pi slowed down.',
    figure: '14.66 FPS', figureLabel: 'INT8 model benchmark on a Raspberry Pi 4',
    build: 'Our Pi Camera 2 fed road frames to a YOLOv8 detector exported to TFLite. I connected the live stream, event history and saved clips in Flask and analysed the timing across the pipeline.',
    finding: 'Float16 ran at about 4–6 FPS. INT8 reached 14.66 FPS in the model benchmark. With capture, inference and streaming running together, we saw roughly 3 FPS and kept the system running for over two hours.',
    tools: 'YOLOv8, TFLite, OpenCV, Flask'
  },
  {
    id: 'dvlog', name: 'The disagreement study', short: 'D-VLOG', field: 'research', x: 1, y: 3, sticker: 'audio',
    title: 'When two models disagree.',
    detail: 'D-VLOG Disagreement Study',
    note: 'I kept a vlog’s acoustic and visual predictions separate, even after combining them. The gap between those predictions gave me a signal to test against actual mistakes.',
    figure: '72 / 102', figureLabel: 'correct fused predictions on the validation split',
    build: 'I aligned acoustic and visual features across 961 vlogs, built temporal summaries and calibrated separate logistic baselines. I compared weighted fusion with each individual stream.',
    finding: 'Of 102 validation predictions, 30 were wrong. Combining confidence with cross-modal disagreement reached 0.6088 ROC–AUC for flagging those errors. The small validation set limits what I can infer.',
    tools: 'Python, scikit-learn, calibration, late fusion'
  },
  {
    id: 'aid', name: 'Aid under a changing sky', short: 'Aid policy', field: 'systems', x: 2, y: 2, sticker: 'math',
    title: 'When yesterday’s policy slips.',
    detail: 'Dynamic Aid Optimization',
    note: 'In a hackathon on aid allocation, I wanted to see the moment a policy fell behind. We marked shocks directly on the regret curve and tracked how quickly the bandit adapted.',
    figure: 'γ(t)', figureLabel: 'adaptation tracked alongside cumulative regret',
    build: 'I worked on the mathematical framing, gamma KPI, shock interpretation and Streamlit charts. I also helped normalize CSV, JSON and Firebase input and connect the prediction and update endpoints.',
    finding: 'Reading the gamma trace beside regret and shock markers let us inspect how individual choices changed after a shift in conditions.',
    tools: 'Contextual bandits, FastAPI, Firebase, Streamlit'
  },
  {
    id: 'searchai', name: 'VectorBrief / SEARCH AI', short: 'SEARCH AI', field: 'agents', x: 3, y: 0, sticker: 'evidence',
    title: 'From a question to a sourced brief.',
    detail: 'VectorBrief / SEARCH AI',
    note: 'For my completed PrepVector internship, I built the path from a topic to a newsletter. A reader can follow the references in both the Markdown and PDF editions.',
    figure: 'MD + PDF', figureLabel: 'two export formats with their references intact',
    build: 'I connected local and cloud model routing with Tavily, Exa and SerpAPI. I also handled topic images, reference checks, newsletter layouts and export.',
    finding: 'The finished workflow lets one topic move through search, verification, writing and layout. Source references travel with the final document.',
    tools: 'Python, Ollama, Gemini, search APIs'
  },
  {
    id: 'career', name: 'CareerPilot AI', short: 'CareerPilot', field: 'agents', x: 3, y: 1, sticker: 'evidence',
    title: 'One thread through a job search.',
    detail: 'CareerPilot AI',
    note: 'I designed a prototype around the things I kept losing between tabs during a job search. A saved role, a draft application and a follow-up share the same context.',
    figure: '5', figureLabel: 'connected steps in the application workflow',
    build: 'I designed Profile Lab, Job Radar, Application Forge, Daily Mission and Tracker Vault, then worked through how they should pass information between them.',
    finding: 'The prototype follows an application from discovery through follow-up. It gave me a way to test which context needs to survive each handoff.',
    tools: 'AI workflows, product design, automation'
  },
  {
    id: 'graph', name: 'Tracing a claim', short: 'SciFact', field: 'research', x: 3, y: 3, sticker: 'evidence',
    title: 'Can I follow that claim home?',
    detail: 'Graph-Augmented Hallucination Mitigation',
    note: 'I am studying how a reader could follow a generated claim back to its evidence. SciFact gives me a concrete place to test which links in that chain hold up.',
    figure: '528', figureLabel: 'documents in the SciFact corpus',
    build: 'My experimental design links claims, candidate documents and supporting evidence in a graph. I am defining how to score the retrieved path alongside the answer.',
    finding: 'This is ongoing work. The comparison I am setting up asks whether a graph makes a system’s evidence easier to inspect and whether the answer itself improves.',
    tools: 'SciFact, retrieval, graph methods, explainable NLP'
  }
];

const plans = {
  'images-edge': ['Road images', 'Compact detector', 'mAP + FPS', 'Start with a small YOLO-family detector, measure accuracy and latency together, then compare Float16 and INT8 export on the target device.', ['device-level benchmark', 'false-negative review', 'thermal stability test']],
  'images-trust': ['Road images', 'Calibrated detector', 'mAP + reliability', 'Keep the detector baseline, then inspect confidence by road condition and location. Route low-confidence or novel scenes for review.', ['reliability curve', 'slice-based errors', 'human review threshold']],
  'images-shift': ['Road images', 'Drift-aware detector', 'mAP over time', 'Create time or location slices, monitor representation drift, and schedule retraining only when field performance changes meaningfully.', ['drift dashboard', 'rolling holdout', 'version comparison']],
  'images-explain': ['Road images', 'Detector + evidence view', 'localisation + trace', 'Pair every detection with the frame, bounding box, confidence and device metadata so a reviewer can trace the decision.', ['evidence capture', 'event log', 'review interface']],
  'multimodal-edge': ['Audio + video', 'Compressed dual encoder', 'F1 + latency', 'Summarise each modality efficiently, compare single- and dual-stream models, and quantify the latency cost of fusion.', ['modality ablation', 'memory profile', 'late-fusion baseline']],
  'multimodal-trust': ['Audio + video', 'Calibrated late fusion', 'Brier + disagreement', 'Train separate calibrated baselines first. Treat confidence and cross-modal distance as signals for uncertainty and review.', ['calibration check', 'error ROC‑AUC', 'disagreement cases']],
  'multimodal-shift': ['Audio + video', 'Slice-aware fusion', 'performance by context', 'Audit duration and demographic slices, then monitor whether one modality degrades under new recording conditions.', ['context slices', 'missing modality test', 'rolling calibration']],
  'multimodal-explain': ['Audio + video', 'Interpretable late fusion', 'evidence agreement', 'Keep modality scores separate in the interface and show where they agree, disagree or lack enough evidence.', ['separate scores', 'timeline evidence', 'review notes']],
  'tabular-edge': ['Operational rows', 'Compact tree model', 'F1 + response time', 'Start with a regularised linear model and a compact tree ensemble. Prefer the simplest model that meets the operational threshold.', ['simple baseline', 'feature latency', 'API benchmark']],
  'tabular-trust': ['Operational rows', 'Calibrated classifier', 'Brier + error slices', 'Calibrate probabilities, inspect class imbalance and review error rates across the groups that matter operationally.', ['class balance', 'calibration plot', 'group audit']],
  'tabular-shift': ['Operational rows', 'Contextual bandit', 'regret + reward', 'When actions affect future data, compare a contextual bandit with a fixed policy and track regret around detected shocks.', ['policy baseline', 'shock markers', 'offline replay']],
  'tabular-explain': ['Operational rows', 'Sparse model + SHAP', 'fidelity + stability', 'Use a transparent baseline, then check whether local explanations stay stable under small input changes.', ['global effects', 'local reason codes', 'stability test']],
  'text-edge': ['Documents', 'Small embedding model', 'recall + latency', 'Chunk only as much as necessary, cache embeddings, and measure retrieval recall before adding a larger generator.', ['retrieval baseline', 'cache profile', 'small reranker']],
  'text-trust': ['Documents', 'Evidence-grounded RAG', 'faithfulness + coverage', 'Require every answer to map to retrieved evidence and evaluate unsupported claims separately from answer usefulness.', ['citation coverage', 'claim audit', 'abstention rule']],
  'text-shift': ['Documents', 'Freshness-aware RAG', 'recall by date', 'Version the corpus, track source dates, and test whether new evidence replaces outdated retrieval paths.', ['dated corpus', 'freshness slices', 'update checks']],
  'text-explain': ['Documents', 'Graph-grounded RAG', 'path validity', 'Represent claims, documents and evidence as a graph so the interface can show the path behind an answer.', ['evidence graph', 'path scoring', 'source trace']]
};

const messages = {
  research: 'Hi Rounak,\n\nI found your [project / paper] while reading about [topic]. I am working on [one-sentence problem], and the part I am stuck on is [specific question].\n\nWould you be open to comparing notes for 20 minutes next week?\n\nBest,\n[Your name]',
  project: 'Hi Rounak,\n\nI am trying to build [plain-language description]. We already have [data / prototype / constraint], but [specific problem] is getting in the way.\n\nYour work on [relevant project] made me think you might have a useful perspective. Could we talk through a small first experiment?\n\nBest,\n[Your name]',
  role: 'Hi Rounak,\n\nI am hiring for a [internship / research / full-time] role focused on [actual work]. The team is [short context], and the first problem would be [specific responsibility].\n\nWould you have time for a short conversation on [two possible dates]?\n\nBest,\n[Your name]'
};
