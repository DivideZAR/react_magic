# Git Agent - Comprehensive Git Operations & Best Practices

## Overview

This Git Agent provides comprehensive git operations with best practices enforced for code versioning. It's designed to be used consistently across all projects.

## Core Capabilities

### 1. Repository Status & Health

- Check repository status and working tree
- Verify git configuration and security
- Analyze commit history and branch status
- Detect issues (uncommitted changes, diverged branches, etc.)

### 2. Commit Management

- Smart commit creation with proper formatting
- Pre-commit checks (linting, tests, type checking)
- Commit message validation and style enforcement
- Amend and commit management with safety checks

### 3. Branch Management

- Safe branch creation and switching
- Branch synchronization and merging
- Remote branch tracking
- Branch cleanup and archiving

### 4. Code Review & Integration

- Pull request creation and management
- Code review workflow orchestration
- Merge strategies and conflict resolution
- Integration testing before merges

### 5. Security & Compliance

- Secret detection and prevention
- Access control verification
- Audit trail maintenance
- Compliance checking

## Best Practices Enforced

### Commit Message Standards

```
type(scope): description

[optional body]

[optional footer]
```

**Types:** feat, fix, docs, style, refactor, test, chore, perf, ci, build

### Pre-Commit Hooks

- Linting checks (`npm run lint`, `eslint`, `prettier`)
- Type checking (`npm run typecheck`, `tsc --noEmit`)
- Test execution (`npm test`, unit tests)
- Security scanning (secret detection)

### Branch Strategy

- `main/master`: Production-ready code
- `develop`: Integration branch
- `feature/*`: Feature development
- `hotfix/*`: Production fixes
- `release/*`: Release preparation

### Integration Workflow

1. Feature branch development
2. Pull request creation
3. Code review and automated checks
4. Integration testing
5. Merge to develop/main
6. Branch cleanup

## Safety Protocols

### Never Perform Without Explicit Permission

- `git push --force` (except to feature branches)
- `git reset --hard` with uncommitted changes
- `git clean -fd` (destructive file removal)
- History rewriting on shared branches
- Direct pushes to main/master

### Always Verify Before

- Any destructive operations
- Force pushing
- Branch deletion
- Repository configuration changes

### Required Confirmations

- Merge operations
- Branch deletions
- Remote updates
- Configuration changes

## Usage Patterns

### Daily Development

```bash
# Check status and health
git agent status
git agent health-check

# Smart commit with checks
git agent commit "feat(auth): add user authentication"
git agent commit --fix "fix(auth): resolve token validation issue"

# Branch operations
git agent branch create feature/user-profile
git agent branch switch develop
git agent branch sync
```

### Integration & Release

```bash
# Pull request management
git agent pr create --title "Add user authentication" --draft
git agent pr merge --strategy squash

# Release workflow
git agent release start v1.2.0
git agent release finish v1.2.0
```

### Maintenance

```bash
# Repository cleanup
git agent cleanup branches
git agent cleanup tags
git agent maintenance run

# Security checks
git agent security scan
git agent audit recent
```

## Project Integration

### Configuration Files

The Git Agent expects and can create:

- `.gitignore` (project-specific patterns)
- `.gitattributes` (file handling rules)
- `CONTRIBUTING.md` (contribution guidelines)
- `CODEOWNERS` (code ownership rules)

### Hook Management

- Pre-commit hooks installation
- Commit message validation
- Automated testing integration
- Security scanning integration

### CI/CD Integration

- GitHub Actions workflows
- GitLab CI pipelines
- Jenkinsfile generation
- Build automation

## Cross-Project Consistency

### Standard Commands Available Everywhere

```bash
git agent status      # Consistent status reporting
git agent commit      # Standardized commit process
git agent branch      # Unified branch management
git agent merge       # Safe merge procedures
git agent cleanup     # Repository maintenance
```

### Global Configuration

```bash
git agent config --global user.name "Your Name"
git agent config --global user.email "your.email@example.com"
git agent config --global default-branch "main"
git agent config --global commit-style "conventional"
```

### Project Templates

The Git Agent can initialize projects with:

- Standard .gitignore templates
- Default branching strategy
- Automated hook setup
- CI/CD pipeline templates

## Error Handling & Recovery

### Common Issues Handled

- Merge conflicts (with resolution guidance)
- Diverged branches (safe rebase/merge options)
- Uncommitted changes (stashing and recovery)
- Network issues (retry mechanisms)
- Permission problems (clear error messages)

### Recovery Operations

```bash
git agent restore --commit <hash>     # Safe commit restoration
git agent undo-merge                 # Merge rollback
git agent recover-branch <branch>    # Branch recovery
git agent clean-workspace            # Workspace reset
```

## Security Features

### Secret Prevention

- Pre-commit secret detection
- .gitignore rule enforcement
- Credential scanning
- Audit log maintenance

### Access Control

- Branch protection rules
- Code owner enforcement
- PR requirement verification
- Integration with GitHub/GitLab security

## Implementation

This Git Agent is implemented using the existing Bash tool with comprehensive error handling, safety checks, and best practice enforcement. It can be called consistently across any project using the same command patterns and procedures.

The agent maintains state and context across operations, ensuring that all git actions follow established patterns and maintain repository health and security.
