# GitHub Comment Collapser

A Chrome extension that automatically collapses comments and code reviews from specific GitHub users, helping you reduce noise and focus on what matters.

## Features

- **Auto-collapse comments**: Automatically hide comments from users you specify
- **Auto-collapse reviews**: Hide inline code review comments from specific users
- **Easy toggle**: Expand/collapse individual comments with one click
- **Global toggle**: Expand or collapse all hidden comments at once
- **Simple configuration**: Add/remove users through a clean popup interface
- **Persists settings**: Your user list is saved and synced across browsers

## Installation

### Option 1: Load Unpacked Extension (Development)

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `github-comment-collapser` folder

### Option 2: Create Icons

Before loading the extension, you'll need to create icon files. You can:

1. Use any image editor to create three PNG files:
   - `icon16.png` (16x16 pixels)
   - `icon48.png` (48x48 pixels)
   - `icon128.png` (128x128 pixels)

2. Or use a simple icon with an eye symbol (👁️) to match the theme

3. Place these files in the extension root directory

## Usage

### Adding Users to Collapse

1. Click the extension icon in Chrome's toolbar
2. Enter a GitHub username (without the @ symbol)
3. Click "Add"
4. The user will appear in your list

### Viewing Collapsed Comments

When you visit a GitHub page with comments from users in your list:

- Comments are automatically collapsed with a gradient header
- Click the **▼** button to expand a comment
- Click the **▲** button to collapse it again
- Use the **"👁️ Toggle All Collapsed"** button to expand/collapse all at once

### Removing Users

1. Open the extension popup
2. Click the **×** button next to any user to remove them
3. Or click "Clear All" to remove all users

### Supported GitHub Pages

The extension works on:
- Pull Request discussions
- Issue comments
- Code review comments (inline)
- Commit discussions

## How It Works

The extension uses Chrome's content scripts to:

1. Monitor the GitHub page for comments and reviews
2. Match comment authors against your configured user list
3. Automatically collapse matching comments
4. Add expand/collapse controls for easy access
5. Watch for dynamically loaded content (GitHub uses AJAX)

## File Structure

```
github-comment-collapser/
├── manifest.json       # Extension configuration
├── content.js          # Main logic for collapsing comments
├── styles.css          # Styles for collapsed comments
├── popup.html          # Configuration popup UI
├── popup.css           # Popup styles
├── popup.js            # Popup functionality
├── icon16.png          # 16x16 icon
├── icon48.png          # 48x48 icon
├── icon128.png         # 128x128 icon
└── README.md           # This file
```

## Permissions

The extension requires:

- `storage`: To save your list of users to collapse
- `https://github.com/*`: To run on GitHub pages only

No data is collected or sent anywhere. All settings are stored locally in your browser.

## Development

### Making Changes

1. Make changes to the source files
2. Go to `chrome://extensions/`
3. Click the **Reload** icon on your extension card
4. Refresh GitHub pages to see changes

### Debugging

1. Open a GitHub page
2. Press F12 to open DevTools
3. Check the Console for any errors
4. Look for elements with class `ghcc-collapsed` to verify collapsing is working

## Troubleshooting

**Comments not collapsing:**
- Verify the username is spelled correctly (case-insensitive)
- Make sure you didn't include the @ symbol
- Try reloading the GitHub page
- Check the browser console for errors

**Extension not loading:**
- Verify all files exist in the extension folder
- Check that icon files are present
- Look for errors in `chrome://extensions/`

**Changes not applying:**
- Click "Reload Active Tab" in the extension popup
- Or manually refresh the GitHub page

## License

MIT License - feel free to modify and distribute.

## Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

---

Made to reduce GitHub noise and improve productivity. 🚀
