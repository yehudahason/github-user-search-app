# GitHub User Search App

A responsive GitHub user search application built with React, TypeScript, Vite, and Tailwind CSS. Search for public GitHub profiles, explore their statistics and profile information, and switch between light and dark themes.

This project is a solution to the [GitHub user search app challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/github-user-search-app-Q09YOgaH6).

## Links

- [Live site](https://yehudahason.github.io/github-user-search-app/)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/github-user-search-app-Q09YOgaH6)

## Screenshot

![Screenshot of the GitHub user search application](./screenshot.png)

## Features

- Search public GitHub profiles by username using the GitHub REST API.
- Display profile details, avatar, bio, join date, repositories, followers, and following counts.
- View available location, Twitter, website, and company information.
- Switch between light and dark themes, with the selected theme saved locally.
- Handle loading, missing users, API rate limits, and network errors.
- Cancel outdated search requests to prevent stale results.
- Responsive layouts for mobile, tablet, and desktop.

## Accessibility

- Semantic HTML and accessible form labels.
- Keyboard navigation with visible focus indicators.
- Screen-reader announcements for search results, loading states, and errors.
- Focus preservation when searching or switching themes.
- Improved color contrast in both themes.
- Support for forced colors and reduced motion.

## Built with

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- GitHub REST API
- ESLint
- Node.js test runner, Playwright, and axe-core

## Getting started

Use Node.js 24 or later.

Install the dependencies and start the development server:

```bash
npm ci
npm run dev
```

No API key is required. The application uses GitHub's public, unauthenticated API, which is subject to rate limits.

## Testing

The project includes 9 unit tests and 5 browser tests covering API requests, error handling, URL validation, keyboard interaction, screen-reader semantics, theme contrast, and responsive behavior.

```bash
npm run lint
npm test
npx playwright install chromium
npm run test:browser
```

## Production build

```bash
npm run build
npm run preview
```

## Deployment

The app is configured for GitHub Pages. To build and deploy the production site:

```bash
npm run deploy
```

## Author

Coded by [Yehuda Hason](https://github.com/yehudahason).

- Frontend Mentor: [@yehudahason](https://www.frontendmentor.io/profile/yehudahason)
