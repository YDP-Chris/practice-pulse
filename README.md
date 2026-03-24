# Practice Pulse - Guitar Practice Analytics

A comprehensive guitar practice tracking application that provides data-driven insights into your practice sessions, chord transitions, and tempo consistency.

## Features

### 🎯 Session Tracking
- Accurate timer with start/pause/resume functionality
- Session notes and practice logging
- Persistent session data across browser restarts

### 🎵 Chord Transition Analysis
- Manual chord transition logging (success/failure)
- Quick-log buttons for common transitions
- Success rate tracking and improvement trends
- Identification of weakest transitions

### 🎼 Tempo Tracking
- Manual BPM input
- Tap tempo functionality
- Tempo consistency analysis
- Quick preset buttons for common tempos

### 📊 Comprehensive Analytics
- Session duration trends over time
- Daily success rate visualization
- Chord transition performance analysis
- Tempo consistency patterns
- Practice streak tracking
- Weekly and monthly summaries

### 📱 Mobile-Optimized
- Responsive design for all screen sizes
- Touch-friendly controls for practice use
- Optimized for use while holding guitar

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## How to Use

### Starting Your First Session

1. **Click "Start Practice"** - The large amber button begins session tracking
2. **Practice normally** - The timer runs in the background
3. **Log transitions** - Use the chord logger to track successful/missed transitions
4. **Track tempo** - Input BPM manually or use tap tempo
5. **End session** - Click "End Session" when done practicing

### Logging Chord Transitions

**Manual Logging:**
- Select "From" and "To" chords from dropdowns
- Click "Success" or "Miss" based on your transition quality

**Quick Logging:**
- Use the preset buttons for common transitions (G→C, C→Am, etc.)
- Green button = successful transition
- Red button = missed transition

### Tempo Tracking

**Manual Input:**
- Enter BPM value and click "Set Tempo"
- Use preset buttons for common tempos

**Tap Tempo:**
- Tap the large "TAP" button to the beat
- After 3+ taps, BPM is calculated and logged
- Resets after 3 seconds of inactivity

### Viewing Analytics

Click the "Analytics" button to view:

**Sessions Tab:**
- Duration trends over time
- Daily success rate patterns
- Practice consistency

**Transitions Tab:**
- Success rates for each chord transition
- Identification of weakest transitions
- Improvement trends

**Tempo Tab:**
- Tempo consistency over time
- Variance in practice tempos

## Data Management

### Local Storage
All data is stored in your browser's localStorage:
- No account required
- Data persists across sessions
- Works completely offline

### Export/Import
- **Export**: Download all your practice data as JSON
- **Import**: Restore data from a previous export
- Access via the settings gear icon

### Storage Limits
- Automatic cleanup of sessions older than 90 days
- Storage usage monitoring
- Graceful handling of localStorage quota limits

## Technical Details

### Built With
- **React 18** - Modern React with hooks
- **TypeScript** - Type safety and better development experience
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Beautiful, responsive charts
- **Vite** - Fast build tool and development server
- **Lucide React** - Clean, consistent icons

### Browser Compatibility
- Modern browsers with ES2020+ support
- Mobile browsers (iOS Safari, Chrome Mobile)
- Progressive Web App features

### Performance
- Optimized bundle size
- Efficient localStorage operations
- Smooth animations and transitions
- Mobile-first responsive design

## Practice Tips

### Getting the Most from Practice Pulse

1. **Be Consistent** - Log every practice session to build meaningful trends
2. **Focus on Weak Areas** - Use the analytics to identify problem transitions
3. **Set Tempo Goals** - Track your progress at different speeds
4. **Use Notes** - Add session notes to remember what you worked on
5. **Review Analytics Weekly** - Look for patterns and improvement areas

### Best Practices

- Start the timer as soon as you pick up your guitar
- Log transitions in real-time during practice
- Be honest about success/failure for accurate analytics
- Export your data regularly as backup
- Review your weakest transitions and focus practice time there

## Privacy & Data

- **No tracking** - Your practice data never leaves your device
- **No accounts** - No personal information collected
- **Local only** - All data stored in browser localStorage
- **No analytics** - No usage statistics collected
- **Open source** - Full transparency in data handling

Your practice data is completely private and under your control.

## License

MIT License - Feel free to modify and distribute as needed.

---

**Built with ❤️ for guitarists who believe in data-driven practice improvement**