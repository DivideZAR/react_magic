# React Magic Git Workflow Guide

## Conventional Commit Messages

We follow conventional commit format for better version management and changelog generation.

### Format

```
type(scope): subject
```

### Types

- `feat`: New features (increments minor version)
- `fix`: Bug fixes (increments patch version)
- `docs`: Documentation changes only
- `style`: Code style changes (formatting, missing semicolons, etc.)
- `refactor`: Code changes that neither fix a bug nor add a feature
- `test`: Adding missing tests or correcting existing tests
- `chore`: Changes to the build process or auxiliary tools
- `perf`: Performance improvements
- `ci`: Changes to CI configuration files
- `build`: Changes to build system or dependencies
- `revert`: Reverts a previous commit

### Scopes

Common scopes for React Magic:

- `converter`: Animation conversion logic
- `2d`: 2D animation specific features
- `3d`: 3D animation specific features
- `migration`: Migration tool functionality
- `test`: Testing infrastructure
- `docs`: Documentation
- `config`: Configuration files
- `deps`: Dependency management

### Examples

```bash
feat(converter): add 3D animation to MP4 export
fix(migration): resolve @react-three/fiber conflicts
test(animations): add FloatingSphere3D test coverage
docs(readme): update installation instructions
refactor(hooks): extract reusable animation logic
chore(deps): update remotion to v4.1.0
```

## Branch Strategy

### Main Branches

- `main`: Production-ready code (renamed from master)
- `develop`: Integration branch for features

### Feature Branches

Format: `feature/feature-name`

```bash
feature/3d-model-loader
feature/animation-timeline
feature/migration-tool-ui
```

### Bugfix Branches

Format: `fix/bug-description`

```bash
fix/converter-memory-leak
fix/test-runner-issues
```

### Release Branches

Format: `release/version`

```bash
release/1.1.0
release/1.2.0-beta.1
```

## Release Workflow

### Semantic Versioning

- `MAJOR.MINOR.PATCH`
- Breaking changes increment MAJOR
- New features increment MINOR
- Bug fixes increment PATCH

### Release Process

1. Create release branch: `git checkout -b release/1.1.0`
2. Update version in package.json
3. Update CHANGELOG.md
4. Run full test suite
5. Merge to main: `git checkout main && git merge release/1.1.0`
6. Create tag: `git tag -a v1.1.0 -m "Release v1.1.0"`
7. Push: `git push origin main --tags`

## Git Hooks Setup

The project includes Husky for git hooks:

- `pre-commit`: Runs linting, formatting, type-checking, and tests
- `commit-msg`: Enforces conventional commit format

## Common Git Commands for React Magic

### Daily Development

```bash
# Start new feature
git checkout -b feature/your-feature-name

# Save work in progress
git add .
git commit -m "wip: implementing feature logic"

# Continue work
git commit -am "feat(converter): add animation preprocessing"
```

### Dependency Management

```bash
# Update dependency
npm install package@latest --save
git commit -am "chore(deps): update package to latest version"

# Fix dependency conflicts
git commit -am "fix(deps): resolve react-three-fiber version conflicts"
```

### Testing Changes

```bash
# Add tests for new feature
git add test/
git commit -m "test(converter): add unit tests for 3D conversion"

# Fix broken tests
git commit -m "fix(tests): resolve async test timeouts"
```

### Migration Tool Development

```bash
# Add new transformer
git commit -m "feat(migration): add framer-motion to remotion transformer"

# Fix transformer issues
git commit -m "fix(migration): resolve complex animation mapping"
```

## Hotfix Workflow

For urgent fixes to production:

```bash
# Create hotfix from main
git checkout -b hotfix/critical-bug-fix main

# Apply fix
git commit -m "fix(converter): resolve video export crash"

# Merge to main and develop
git checkout main
git merge hotfix/critical-bug-fix
git checkout develop
git merge hotfix/critical-bug-fix

# Tag release
git tag -a v1.0.1 -m "Hotfix v1.0.1"
```

## Code Review Process

1. Create pull request with conventional commit title
2. Ensure all CI checks pass
3. Request review from team member
4. Address feedback with additional commits
5. Squash merge to main with conventional commit message

## Release Notes Generation

Use conventional commits to generate changelog:

```bash
# Install conventional-changelog
npm install -g conventional-changelog-cli

# Generate changelog
conventional-changelog -p angular -i CHANGELOG.md -s
```

## Git Configuration for Team

Set up git configuration:

```bash
git config user.name "Your Name"
git config user.email "your.email@example.com"
git config pull.rebase true
git config push.default current
```
