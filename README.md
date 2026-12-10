# Rounak Sengupta — Interactive Portfolio

An interactive portfolio where **Data Science, Artificial Intelligence and Mathematics** share one visual language.

The site presents my projects as points on a research map. A visitor can move between edge computer vision, multimodal analysis, decision systems, agentic AI and evidence-grounded research while seeing the data type and development stage behind each project.

The interface is built with semantic HTML, modern CSS and vanilla JavaScript. It runs without a framework, package manager or build step.

## Portfolio concept

The opening scene is a live mathematical landscape generated from

\[
z = \sin(x+t)\cos(y) + \frac{1}{2}\sin(2y-t)
\]

The surface changes over time while a Cartesian plane tracks the pointer. Nearby particles connect to the cursor and display its current coordinates. Together, these elements introduce the three themes that run through the portfolio.

- **Mathematics** supplies the structure, equations and geometric language.
- **Data Science** supplies the measurements, visualisations and experimental reasoning.
- **Artificial Intelligence** supplies the models, workflows and research questions.

## Main features

### Interactive mathematical hero

- Canvas-rendered harmonic terrain generated from a trigonometric function
- Cartesian axes, coordinate readout and geometric annotations
- Pointer-responsive particles that connect to nearby points
- Play and pause control for ambient motion
- Responsive composition for desktop, tablet and mobile screens

### Sunrise and sunset themes

The theme control animates the whole sky through a sunrise or sunset sequence. The sun travels across the horizon while the gradient, stars, terrain and interface palette change with it. The selected theme is stored in the browser and restored on the next visit.

The animation also respects the visitor's reduced-motion preference.

### Project map

Six projects are plotted using two categorical dimensions.

- The horizontal axis represents the input type: images, audio/video, records or text.
- The vertical axis represents the project stage: completed, prototype, hackathon or research.

Visitors can explore the work through the visual plot or switch to a compact index. A field selector filters the collection by vision, research, decision systems or agentic AI.

| Project | Input | Stage | Highlight |
| --- | --- | --- | --- |
| Real-Time Road Anomaly Detection | Images | Prototype | INT8 TFLite model benchmark of 14.66 FPS on a Raspberry Pi 4 |
| D-VLOG Disagreement Study | Audio/video | Research | 72 correct fused predictions from 102 validation examples |
| Dynamic Aid Optimization | Records | Hackathon | Contextual-bandit adaptation shown through gamma, regret and shock markers |
| VectorBrief / SEARCH AI | Text | Completed | Source-aware research workflow with Markdown and PDF exports |
| CareerPilot AI | Text | Prototype | Five connected stages for managing an application workflow |
| Graph-Augmented Hallucination Mitigation | Text | Research | Evidence-path research using the 528-document SciFact corpus |

Each project opens into a focused note explaining the question, build, result and my contribution.

### D-VLOG research visualisation

The research section turns the validation results into three inspectable views.

1. **Outcomes** shows all 102 validation predictions as individual marks, with 72 correct predictions and 30 errors.
2. **Error signals** compares uncertainty, modality disagreement and their combination for ranking mistakes. The combined signal reached an error-detection ROC–AUC of 0.6088 on the validation split.
3. **Single models** presents acoustic and visual classification metrics, including ROC–AUC, average precision and Brier score.

The classification results and error-detection results are displayed separately because they answer different questions.

### Experimental-design lab

The lab combines four signal types with four practical constraints, producing 16 first-experiment plans.

Signal types include road images, audio and video, operational records and documents. Constraints include device speed, uncertainty, changing conditions and traceable explanations. Each combination recommends a baseline, evaluation measure and three checks.

### Personal and academic journey

The About section includes my current academic route.

- M.Sc. Data Science at St. Xavier's College, Kolkata, expected June 2027
- BS Data Science and Applications at IIT Madras, in progress
- B.Sc. Mathematics from the University of Calcutta
- Schooling at Kendriya Vidyalaya IIT Kharagpur

The section also includes a keyboard-accessible, draggable Kolkata tram sticker.

### Earlier portfolio editions

Five previous designs remain available through the **Previous designs** link in the footer. The archive makes it possible to compare how the portfolio's visual language and information structure developed across editions.

## Technology

| Layer | Implementation |
| --- | --- |
| Structure | Semantic HTML5 |
| Styling | CSS custom properties, responsive media queries and custom animations |
| Interaction | Vanilla JavaScript |
| Generative visuals | Canvas 2D API |
| Typography | Fraunces and DM Sans, served locally |
| Persistence | Browser local storage for theme preference |
| Hosting | Compatible with GitHub Pages and other static hosts |

The site has no runtime framework or remote database. Contact-note drafting and theme persistence happen entirely in the visitor's browser.

## Project structure

```text
.
├── index.html              # Main portfolio page
├── styles.css             # Themes, layout, typography and responsive design
├── content.js             # Project content and experimental-design plans
├── script.js              # Navigation, theme, project and research interactions
├── visuals.js             # Canvas terrain, Cartesian plane and cursor network
├── designs.html           # Viewer for earlier portfolio editions
├── editions/
│   ├── v1.html
│   ├── v2.html
│   ├── v3.html
│   ├── v4.html
│   └── v5.html
└── assets/
    ├── field-lab-totem-v1.webp
    ├── field-stickers-v1.webp
    └── type/               # Local fonts and their licence files
```

## Run locally

No installation or build command is required.

1. Download or clone the repository.
2. Open a terminal inside the project folder.
3. Start a small local web server.

```bash
python -m http.server 8000
```

On Windows, this command may be more convenient.

```powershell
py -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a browser.

Opening `index.html` directly also works in many browsers. A local server gives the most reliable behaviour for fonts, assets and browser security rules.

## Deploy with GitHub Pages

### Personal GitHub Pages address

1. Create a public repository named `YOUR-USERNAME.github.io`.
2. Place the contents of this project at the top level of the repository. `index.html` must be visible in the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and the `/(root)` folder.
6. Save the configuration.

The site will be available at

```text
https://YOUR-USERNAME.github.io/
```

### Regular repository address

The portfolio can also be published from a repository with any name. For a repository called `portfolio`, the address will usually be

```text
https://YOUR-USERNAME.github.io/portfolio/
```

All internal assets use relative paths, so both GitHub Pages formats are supported.

## Update the portfolio

Project copy and numerical highlights live in `content.js`. Academic details and section text live in `index.html`. Visual styling belongs in `styles.css`, while the canvas artwork and cursor behaviour are in `visuals.js`.

After editing, commit and push the update.

```bash
git add .
git commit -m "Update portfolio content and interactions"
git push origin main
```

GitHub Pages will rebuild the published site from the updated branch.

## Accessibility and responsive behaviour

The interface includes

- semantic landmarks and heading structure
- keyboard-accessible navigation and project controls
- visible focus indicators
- labelled controls and live regions for changing content
- native dialogs for project details and message drafting
- a reduced-motion mode
- a text-based project index alongside the plotted interface
- layouts tested at desktop, tablet and narrow mobile widths

The canvas layers are decorative enhancements. Core project information remains available as readable HTML.

## Browser support

The portfolio is designed for current versions of Chrome, Edge, Firefox and Safari. It uses the Canvas 2D API, CSS custom properties, native dialogs and modern JavaScript.

## Fonts and visual assets

Fraunces and DM Sans are bundled locally. Their licence files are included in `assets/type`. The project illustrations and sticker sheet are part of this portfolio's visual identity.

## Author

**Rounak Sengupta**  
Data Science · Artificial Intelligence · Mathematics  
Kolkata, India

## Licence

This repository currently has no project-wide open-source licence. The included font licence files apply to the respective typefaces. Please ask before reusing the personal content, project writing or visual assets.
