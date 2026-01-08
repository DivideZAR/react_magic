---
name: git-management
description: Specialized in Git operations using enterprise-grade best practices and safety protocols
license: MIT
compatibility: opencode
metadata:
  audience: developers
  domain: version-control
  project: cross-platform
---

## What I Do

- Implement Git workflows with enterprise-grade safety protocols
- Execute commits with pre-commit validation and testing
- Manage branches with proper synchronization and cleanup
- Handle pull requests with automated checks and reviews
- Perform repository health checks and maintenance
- Enforce security best practices and secret detection

## When to Use Me

- Making commits to any repository
- Creating or managing branches
- Handling pull requests and merges
- Performing repository maintenance
- Setting up Git workflows for new projects
- Troubleshooting Git issues or conflicts

## Core Git Philosophy I Follow

### Safety First Approach

- Never force push to main/master branches
- Always validate changes before committing
- Use pre-commit hooks for quality assurance
- Maintain clean, linear commit history
- Protect critical branches from accidental changes

### Commitment Standards

- Write clear, descriptive commit messages following conventional format
- Ensure all tests pass before committing
- Run linting and type checking automatically
- Include meaningful context in commit descriptions
- Group related changes into logical commits

### Branch Management Excellence

- Use feature branches for all development work
- Keep branches synchronized with main to prevent conflicts
- Clean up merged branches promptly
- Use descriptive branch names with clear purpose
- Implement proper branch protection rules

## Pre-Commit Validation Workflow

### Quality Checks Before Every Commit

```bash
# 1. Check repository status
git status --porcelain

# 2. Run type checking
npm run typecheck

# 3. Run linting
npm run lint

# 4. Run tests
npm test

# 5. Check for staged changes
git diff --cached --name-only

# 6. Validate commit message format
# Format: type(scope): description
```

### Commit Message Standards

```
# Conventional Commits format
feat(animation): add smooth text transition effect
fix(converter): resolve memory leak in large file processing
docs(readme): update installation instructions for Node 18+
test(3d): add coverage for Three.js component rendering
refactor(hooks): optimize useAnimation performance

# Types: feat, fix, docs, style, refactor, test, chore
# Scope: specific area of change
# Description: imperative mood, what the commit does
```

## Branch Management Strategies

### Feature Branch Workflow

```bash
# Create feature branch
git checkout -b feature/2d-animation-enhancement

# Keep branch updated
git fetch origin
git rebase origin/main

# Before merge
git checkout main
git pull origin main
git merge --no-ff feature/2d-animation-enhancement
git push origin main
git branch -d feature/2d-animation-enhancement
```

### Branch Naming Conventions

- `feature/feature-name` - New features
- `fix/issue-description` - Bug fixes
- `hotfix/critical-fix` - Production hotfixes
- `refactor/cleanup-task` - Code refactoring
- `docs/documentation-update` - Documentation changes
- `test/test-enhancement` - Test improvements

### Branch Protection Rules

```bash
# Main branch protection
- Require pull request reviews
- Require status checks to pass
- Include administrators
- Restrict force pushes
- Require conversation resolution
```

## Pull Request Best Practices

### PR Creation Workflow

```bash
# 1. Ensure branch is up to date
git checkout feature/your-feature
git fetch origin
git rebase origin/main

# 2. Create PR with proper description
gh pr create \
  --title "feat(component): add responsive video layout" \
  --body "## Changes
- Implement responsive layout for different video dimensions
- Add CSS Grid for flexible component positioning
- Update animations to adapt to size changes

## Testing
- All existing tests pass
- New test coverage for responsive behavior
- Manual testing on various screen sizes

## Checklist
- [x] Code follows project style guidelines
- [x] All tests pass
- [x] Documentation updated
- [x] No breaking changes"
```

### PR Review Process

- Request reviews from relevant team members
- Ensure all automated checks pass
- Address review comments promptly
- Keep PRs focused and reasonably sized
- Update branch based on review feedback

## Repository Health and Maintenance

### Regular Maintenance Tasks

```bash
# 1. Clean up merged branches
git branch --merged | grep -v "main\|master\|develop" | xargs -n 1 git branch -d

# 2. Remove stale remote branches
git remote prune origin

# 3. Check repository size
du -sh .git

# 4. Find large files
git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' | sed -n 's/^blob //p' | sort --numeric-sort --key=2 | tail -10

# 5. Optimize repository
git gc --aggressive --prune=now
```

### Health Check Commands

```bash
# Check repository status
git status

# Verify remote connectivity
git remote -v

# Check recent activity
git log --oneline -10

# Check for uncommitted changes
git diff --stat

# Verify branch synchronization
git branch -vv

# Check for conflicts
git merge-tree $(git merge-base main HEAD) HEAD main
```

## Security Best Practices

### Secret Detection

```bash
# Scan for potential secrets in commits
git log --all --full-history -- -S "password" --source
git log --all --full-history -- -S "api_key" --source
git log --all --full-history -- -S "token" --source

# Check current working directory
grep -r "password\|api_key\|secret\|token" --exclude-dir=node_modules --exclude-dir=.git .

# Use git-secrets for ongoing protection
git secrets --install
git secrets --register-aws
git secrets --scan
```

### Access Control

```bash
# Configure proper permissions
git config --global user.name "Your Name"
git config --global user.email "your.email@company.com"

# Set up signing keys for important commits
git config --global commit.gpgsign true
git config --global gpg.program gpg

# Configure branch protection via GitHub/GitLab settings
# Prevent force pushes to main branches
# Require signed commits for critical changes
```

## Troubleshooting Common Issues

### Merge Conflicts Resolution

```bash
# 1. Identify conflict files
git status

# 2. Resolve conflicts manually or with tools
git mergetool

# 3. Stage resolved files
git add conflicted-file.ts

# 4. Continue merge
git commit

# Alternative: Abort merge and rebase instead
git merge --abort
git checkout feature-branch
git rebase main
```

### Undoing Changes Safely

```bash
# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Undo specific commit
git revert <commit-hash>

# Undo uncommitted changes
git checkout -- file-to-restore.ts
git clean -fd  # Remove untracked files
```

### Recovery from Mistakes

```bash
# Find lost commits
git reflog

# Restore specific commit
git checkout <commit-hash>
git checkout -b recovery-branch

# Reset to specific state
git reset --hard <commit-hash>

# Always check before destructive operations
git log --oneline -5
git status
```

## Integration with Development Workflows

### Before Starting Development

```bash
# 1. Update main branch
git checkout main
git pull origin main

# 2. Create feature branch
git checkout -b feature/your-feature

# 3. Set up tracking
git push -u origin feature/your-feature

# 4. Start development
```

### During Development

```bash
# Regular commits with validation
git add .
git commit -m "feat(component): implement initial functionality"

# Keep branch updated
git fetch origin
git rebase origin/main

# Push regularly
git push origin feature/your-feature
```

### Before Merging

```bash
# 1. Final quality checks
npm run typecheck && npm run lint && npm test

# 2. Update with latest changes
git fetch origin
git rebase origin/main

# 3. Handle any conflicts
# Resolve conflicts if needed

# 4. Create pull request
gh pr create --title "feat: description" --body "Changes..."
```

## Project-Specific Adaptations

### For React Magic Project

```bash
# Type checking command
npm run typecheck

# Test command
npm test

# Linting command
npm run lint

# Build command
npm run build
```

### Custom Pre-commit Hook Setup

```bash
# .git/hooks/pre-commit
#!/bin/sh
npm run typecheck
if [ $? -ne 0 ]; then
  echo "TypeScript errors found. Please fix before committing."
  exit 1
fi

npm run lint
if [ $? -ne 0 ]; then
  echo "Linting errors found. Please fix before committing."
  exit 1
fi

npm test
if [ $? -ne 0 ]; then
  echo "Test failures found. Please fix before committing."
  exit 1
fi

echo "All checks passed. Proceeding with commit."
```

## Performance Optimization

### Large Repository Management

```bash
# Shallow cloning for faster operations
git clone --depth 1 <repository-url>

# Sparse checkout for large repositories
git config core.sparsecheckout true
echo "src/" > .git/info/sparse-checkout
echo "package.json" >> .git/info/sparse-checkout
git read-tree -mu HEAD

# Optimize .git directory size
git gc --aggressive --prune=now
git repack -a -d --depth=250 --window=250
```

### Network Optimization

```bash
# Configure for better performance
git config --global pack.threads "4"
git config --global pack.windowMemory "512m"
git config --global pack.packSizeLimit "512m"

# Use faster protocols
git config --global protocol.version 2
```

This Git management subagent ensures enterprise-grade version control practices with safety, quality assurance, and maintainability as top priorities.
