# 🚀 Nova Command Visualization

An interactive, animated visual representation of the Nova Command architecture.

## Features

- **4 Architecture Layers**: Visual breakdown of each system component
- **Interactive Data Flow**: Step-by-step animation of task delegation
- **Mission Control Dashboard**: Simulated UI showing the actual user experience
- **Spec Lifecycle**: Visual state machine from draft to archive
- **Cost Analysis**: Per-task and monthly cost breakdowns

## Views

### 1. Overview Tab
Shows the 4-layer architecture:
- **Layer 1**: User Interface (React + TypeScript + Tailwind)
- **Layer 2**: Real-Time Sync (Convex)
- **Layer 3**: AI Orchestration (Claude-Flow + OpenSpec)
- **Layer 4**: AI Execution (Kimi K2.5)

### 2. Data Flow Tab
Animated walkthrough of how a task flows through the system:
```
User → Spec Generation → Approval → Agent Orchestration → AI Execution → Real-Time Updates → Complete
```

### 3. Mission Control Tab
Interactive dashboard mockup showing:
- AI Agent roster with status indicators
- Chat interface with simulated conversation
- Live telemetry panel

### 4. Spec Lifecycle Tab
Visual state diagram showing spec progression:
```
DRAFT → APPROVED → IN_PROGRESS → COMPLETED → ARCHIVED
```

## Running the Server

```bash
# Start the server
npm start

# Or directly with Node
node server.js

# Server will start on port 3333 (or PORT env variable)
```

Then open http://localhost:3333 in your browser.

## Design

- **Theme**: Cyberpunk/Mission Control aesthetic
- **Colors**: Neon blue, purple, green on dark background
- **Animations**: Floating particles, pulsing elements, smooth transitions
- **Icons**: Font Awesome
- **Fonts**: Inter + JetBrains Mono

## Technologies Used

- Pure HTML5/CSS3/JavaScript (no build step required)
- Tailwind CSS (via CDN)
- Font Awesome icons
- Google Fonts

## Customization

The visualization is a single HTML file that can be easily customized:

- Edit `index.html` to modify content
- CSS is embedded in the `<style>` tag
- JavaScript handles tab switching and animations

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (responsive design)
