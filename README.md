# Rio's Learning Schedule Web App

A web-based homework and learning schedule tracker designed for children with parent monitoring capabilities.

## Features

### Child View
- Daily task checklist for Chinese, Nederlands, and Math
- Day-specific tasks (weekend and Sunday tasks automatically shown/hidden)
- Progress tracking with visual completion indicators
- Kid-friendly, colorful interface
- Celebration message when all tasks are completed

### Parent View
- Weekly summary statistics
- Daily progress tracking for the last 7 days
- Subject-specific breakdown with completion rates
- Progress notes for Staal and Math exercises
- Date filtering to view specific days
- Reset and clear data options

## Schedule Details

### Chinese
- **Daily:** 5 words
- **Saturday & Sunday:** 2 extra reading tasks
- **Sunday:** Weekly test

### Nederlands
- **Daily:** 15 minutes reading
- **Daily:** Nieuwsbegrip (frequency to be confirmed)
- **Daily:** Staal - one practice until full
- **Daily:** Taaljacht Spelling - one new practice (blue) + one review practice (yellow)

### Math
- **Daily:** One practice until full
- When finished, ask Inge for more exercises

## Technology Stack

- Pure HTML5, CSS3, and JavaScript (no frameworks required)
- LocalStorage for data persistence
- Fully responsive design
- No backend required - runs entirely in the browser

## Deployment Options

### Option 1: GitHub Pages (Recommended - Free)

1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "Add Rio's schedule web app"
   git push origin main
   ```

2. **Enable GitHub Pages:**
   - Go to your repository on GitHub
   - Click "Settings" → "Pages"
   - Under "Source", select "main" branch
   - Select "/ (root)" folder
   - Click "Save"
   - Your site will be live at: `https://yourusername.github.io/Rio_HomeWork/`

**Pros:**
- Completely free
- Easy to set up
- Custom domain support
- Integrated with Git workflow

### Option 2: Netlify (Free)

1. **Sign up at [netlify.com](https://www.netlify.com/)**

2. **Deploy via GitHub:**
   - Click "New site from Git"
   - Connect your GitHub repository
   - Select your repository
   - Deploy settings:
     - Build command: (leave empty)
     - Publish directory: `/`
   - Click "Deploy site"

3. **Your site will be live at:** `https://your-site-name.netlify.app`

**Pros:**
- Automatic deployments on git push
- Custom domain support (free)
- Better performance with global CDN
- Easy rollbacks
- Preview deployments for branches

### Option 3: Vercel (Free)

1. **Sign up at [vercel.com](https://vercel.com/)**

2. **Deploy via GitHub:**
   - Click "New Project"
   - Import your GitHub repository
   - Click "Deploy"

3. **Your site will be live at:** `https://your-project.vercel.app`

**Pros:**
- Excellent performance
- Automatic deployments
- Custom domain support (free)
- Great developer experience

### Option 4: Local Hosting (Free)

Simply open `index.html` in any web browser. Data will be stored locally on that device.

**Best for:** Testing or single-device use

## Usage

### For Children (Rio)

1. Open the app (use the Child View - it's selected by default)
2. Check off tasks as you complete them
3. Fill in progress notes for Staal and Math
4. When all tasks are done, you'll see a celebration message!

### For Parents

1. Click "👨‍👩‍👦 Parent View" button at the top
2. View weekly statistics and completion rates
3. Check daily progress for the last 7 days
4. Review subject-specific performance
5. Read progress notes from Rio
6. Use the date filter to view specific days

### Data Management

- **Data Storage:** All data is stored locally in the browser (LocalStorage)
- **Privacy:** No data is sent to any server
- **Backup:** To backup data, use browser export tools or screenshots
- **Reset Today:** Clears only today's data
- **Clear All Data:** Removes all historical data (use with caution!)

## File Structure

```
Rio_HomeWork/
├── index.html          # Main HTML structure
├── styles.css          # Styling and responsive design
├── script.js           # App logic and data management
└── README.md          # This file
```

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Customization

### Modify Tasks

Edit `index.html` to add/remove tasks in each subject section.

### Change Colors

Edit CSS variables in `styles.css`:
```css
:root {
    --primary-color: #4CAF50;
    --secondary-color: #2196F3;
    /* ... other colors */
}
```

### Adjust Schedule

Modify the schedule logic in `script.js`:
- `getExpectedTasks()` - Define expected tasks per day
- `showDaySpecificTasks()` - Control when tasks appear

## Troubleshooting

### Data not saving
- Check if browser allows LocalStorage
- Try a different browser
- Clear browser cache and reload

### Tasks not showing
- Check the day of the week
- Some tasks only appear on weekends or Sundays

### Parent view not updating
- Switch to Child View and back
- Refresh the page
- Check if there's data for the selected date

## Support

For issues or questions, please create an issue in the GitHub repository.

## License

MIT License - Free to use and modify

---

Made with ❤️ for Rio's learning journey
