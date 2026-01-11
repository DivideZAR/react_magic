# Subagent Workflow Guide

## Table of Contents

1. [Introduction](#introduction)
2. [What Are Subagents?](#what-are-subagents)
3. [How to Invoke Subagents](#how-to-invoke-subagents)
4. [Available Subagents](#available-subagents)
5. [Common Workflows](#common-workflows)
6. [Best Practices](#best-practices)
7. [Examples](#examples)

---

## Introduction

This guide explains how to use the specialized subagent system in the React Magic project. Subagents are AI-powered assistants designed to handle specific types of tasks, from code analysis to Git operations to animation creation.

---

## What Are Subagents?

Subagents are specialized AI agents that focus on specific domains. Instead of a single general-purpose assistant, you have access to multiple experts:

| Subagent           | Purpose                                                                 |
| ------------------ | ----------------------------------------------------------------------- |
| **codebase_agent** | Deep codebase analysis, architectural mapping, dependency investigation |
| **git-management** | Git operations with enterprise-grade safety protocols                   |
| **remotion-2d**    | 2D Remotion animations and compositions                                 |

Each subagent:

- Has specialized knowledge in its domain
- Follows project-specific patterns and conventions
- Provides structured, actionable outputs
- Integrates with the broader development workflow

---

## How to Invoke Subagents

Subagents are invoked using the **Task tool** with the `subagent_type` parameter:

```typescript
Task(
  subagent_type: "codebase_agent" | "git-management" | "remotion-2d",
  description?: string,
  prompt?: string,
  // Additional parameters specific to each subagent
)
```

### Basic Syntax

```typescript
Task(subagent_type: "subagent-name", prompt: "Your request here")
```

### Full Syntax with All Options

```typescript
Task(
  subagent_type: "codebase_agent",
  description: "Analyze animation system",
  prompt: "Analyze the migration engine architecture and identify key components",
  thoroughness: "medium",
  focus_files: ["src/migration/"],
  exclude_patterns: ["node_modules", ".git"]
)
```

---

## Available Subagents

### 1. Codebase Agent

**Purpose**: Deep codebase analysis, architectural mapping, and system-wide dependency investigation

**Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `query` | string | Required | The analysis question or task |
| `thoroughness` | "quick" \| "medium" \| "very_thorough" | "medium" | Depth of analysis |
| `focus_files` | string[] | [] | Specific files/directories to focus on |
| `exclude_patterns` | string[] | ["node_modules", ".git", "dist", "build"] | Patterns to exclude |

**Example**:

```typescript
Task(
  subagent_type: "codebase_agent",
  prompt: "Analyze the animation system and identify all components that use useCurrentFrame"
)
```

**Output**:

- Key file paths
- Symbols (functions, components, types)
- Architectural insights
- Recommendations

---

### 2. Git Management Agent

**Purpose**: Git operations with enterprise-grade safety protocols

**Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `description` | string | Brief description of the Git task |
| `prompt` | string | Detailed Git operation instructions |

**Common Tasks**:

- Creating and managing branches
- Making commits with validation
- Handling pull requests
- Repository maintenance
- Troubleshooting Git issues

**Example**:

```typescript
Task(
  subagent_type: "git-management",
  prompt: "Create a feature branch called feature/new-animation and commit the changes to the animation system with a conventional commit message"
)
```

---

### 3. Remotion 2D Agent

**Purpose**: Creating 2D Remotion animations and compositions

**Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `prompt` | string | Description of the animation to create |
| `description` | string | Brief description of the task |

**The agent will ask**:

- Target video format and resolution
- Frame rate and duration
- Color scheme preferences
- Specific animation effects needed
- Performance requirements

**Example**:

```typescript
Task(
  subagent_type: "remotion-2d",
  prompt: "Create a fade-in text animation with a scale effect for a 1920x1080 video at 30fps"
)
```

---

## Common Workflows

### Workflow 1: Analyzing Before Refactoring

When you want to refactor or modify existing code:

```typescript
// Step 1: Analyze the codebase
const analysis = await Task(subagent_type: "codebase_agent", prompt: "Analyze the src/migration/ directory and identify all Analyzer, Converter, and Transformer classes with their responsibilities")

// Step 2: Use insights to plan refactoring
// The analysis provides file paths, symbols, and recommendations
```

### Workflow 2: Creating a New Animation

```typescript
// Invoke the 2D animation agent with requirements
const animation = await Task(
  subagent_type: "remotion-2d",
  prompt: "Create a bouncing ball animation that bounces 5 times with increasing height. Use a 1920x1080 canvas at 60fps for smooth motion."
)

// The agent will create the file and test, then you can render it
```

### Workflow 3: Git-Driven Development

```typescript
// Create a feature branch and commit changes
const gitTask = await Task(
  subagent_type: "git-management",
  prompt: "Create a new branch called feature/performance-optimization, then analyze and commit any pending changes with proper type checking and linting validation"
)
```

### Workflow 4: Full Code Investigation

```typescript
// Deep analysis of a complex system
const deepAnalysis = await Task(
  subagent_type: "codebase_agent",
  prompt: "Provide a complete architectural review of the entire project with dependency maps, code quality assessment, and a phased refactoring plan",
  thoroughness: "very_thorough"
)
```

---

## Best Practices

### 1. Use the Right Subagent

Match your task to the appropriate subagent:

| Task Type                                   | Use This Subagent |
| ------------------------------------------- | ----------------- |
| Code analysis, architecture, dependencies   | `codebase_agent`  |
| Git operations, commits, branches           | `git-management`  |
| 2D animations, compositions, visual effects | `remotion-2d`     |

### 2. Be Specific in Your Prompts

**Good**:

```typescript
Task(subagent_type: "codebase_agent", prompt: "Find all React components in src/animations/2d/ that use the useAnimation hook")
```

**Less Effective**:

```typescript
Task(subagent_type: "codebase_agent", prompt: "Look at the code")
```

### 3. Use Thoroughness Appropriately

| Thoroughness  | Use When                           |
| ------------- | ---------------------------------- |
| quick         | Finding specific patterns or files |
| medium        | Standard analysis and planning     |
| very_thorough | Complete architectural reviews     |

### 4. Combine Subagents for Complex Tasks

```typescript
// Example: Add a new feature with proper Git workflow
// Step 1: Analyze existing patterns
const analysis = await Task(subagent_type: "codebase_agent", prompt: "Analyze how other animations implement the useAnimation hook")

// Step 2: Create the new animation
const animation = await Task(subagent_type: "remotion-2d", prompt: "Create a new animation following the patterns identified")

// Step 3: Commit with proper workflow
const gitTask = await Task(subagent_type: "git-management", prompt: "Create a feature branch and commit the new animation")
```

### 5. Review Outputs Carefully

Subagents provide structured outputs with:

- Exact file paths and line numbers
- Actionable recommendations
- Code examples and patterns

Always verify the suggestions match your requirements.

---

## Examples

### Example 1: Quick File Search

```typescript
Task(
  subagent_type: "codebase_agent",
  prompt: "Find all test files in the animations directory",
  thoroughness: "quick"
)
```

### Example 2: Dependency Analysis

```typescript
Task(
  subagent_type: "codebase_agent",
  prompt: "Map all dependencies of the migration engine and identify which modules are most heavily imported",
  thoroughness: "medium"
)
```

### Example 3: Animation with Specific Requirements

```typescript
Task(
  subagent_type: "remotion-2d",
  prompt: "Create a pulsing circle animation that expands and contracts with a glowing effect. The animation should last 5 seconds at 30fps and use the project's color scheme."
)
```

### Example 4: Safe Git Commit

```typescript
Task(
  subagent_type: "git-management",
  prompt: "Check the current git status, run typecheck and lint, and if all passes, create a commit with message 'feat(animations): add new bounce animation effect' for any pending changes in src/animations/2d/"
)
```

### Example 5: Comprehensive Code Review

```typescript
Task(
  subagent_type: "codebase_agent",
  prompt: "Perform a comprehensive code review of the entire src/ directory. Identify code smells, potential bugs, performance issues, and areas for improvement. Provide a prioritized list of recommendations.",
  thoroughness: "very_thorough"
)
```

### Example 6: Focused Component Analysis

```typescript
Task(
  subagent_type: "codebase_agent",
  prompt: "Analyze the Fade component in src/components/Fade.tsx. Identify its props, how it uses useCurrentFrame, and any potential issues with its implementation.",
  focus_files: ["src/components/Fade.tsx"]
)
```

---

## Output Interpretation

### Codebase Agent Output

The agent returns a structured markdown report:

```markdown
## Analysis Summary

Brief overview of findings

## Key File Paths

| File         | Purpose     | Relevance       |
| ------------ | ----------- | --------------- |
| path/to/file | Description | High/Medium/Low |

## Symbols

### Functions

| Name         | Location  | Purpose           |
| ------------ | --------- | ----------------- |
| functionName | file:line | Brief description |

## Architectural Insights

### Strengths

- Observation 1
- Observation 2

### Concerns

- Concern 1
- Concern 2

## Recommendations

### Immediate Actions

1. Action item
2. Action item
```

### Git Management Agent Output

The agent provides:

- Step-by-step Git commands executed
- Validation results (typecheck, lint, tests)
- Commit confirmation
- Branch status

### Remotion 2D Agent Output

The agent:

- Creates the animation file in `src/animations/2d/`
- Creates a corresponding test file
- Provides usage instructions
- Suggests next steps for rendering

---

## Troubleshooting

### Subagent Returns Unexpected Results

1. **Be more specific** in your prompt
2. **Use focus_files** to narrow the scope
3. **Adjust thoroughness** to quick or very_thorough

### Subagent Times Out

For very_thorough analyses, the default timeout is 3 minutes. Try:

- Narrowing the scope with `focus_files`
- Using `thoroughness: "quick"` or `"medium"`
- Breaking the task into smaller parts

### Subagent Cannot Access Files

Ensure:

- Files exist in the project directory
- Exclude patterns aren't hiding relevant files
- Path references are correct relative to project root

---

## Advanced Usage

### Chaining Subagent Tasks

```typescript
// Chain multiple tasks sequentially
const analysis = await Task(subagent_type: "codebase_agent", prompt: "Identify all animation components that need performance optimization")
const optimized = await Task(subagent_type: "remotion-2d", prompt: "Optimize the following animations: [list from analysis]")
const gitResult = await Task(subagent_type: "git-management", prompt: "Commit all optimization changes")
```

### Parallel Subagent Invocation

For independent tasks, invoke multiple subagents:

```typescript
// These can run in parallel
const [analysis, gitStatus] = await Promise.all([
  Task(subagent_type: "codebase_agent", prompt: "Analyze the animation system"),
  Task(subagent_type: "git-management", prompt: "Show current git status and pending changes")
])
```

### Customizing Behavior

Pass additional parameters to customize behavior:

```typescript
Task(
  subagent_type: "codebase_agent",
  prompt: "Analyze only the migration code",
  focus_files: ["src/migration/"],
  exclude_patterns: ["node_modules", ".git", "**/*.test.ts"],
  thoroughness: "very_thorough"
)
```

---

## Summary

| Task           | Subagent         | Example Prompt                       |
| -------------- | ---------------- | ------------------------------------ |
| Code analysis  | `codebase_agent` | "Analyze the animation system"       |
| Git operations | `git-management` | "Create a feature branch and commit" |
| 2D animations  | `remotion-2d`    | "Create a fade-in text animation"    |

### Quick Reference

```typescript
// Code analysis
Task(subagent_type: "codebase_agent", prompt: "Your analysis question")

// Git operations
Task(subagent_type: "git-management", prompt: "Your Git task")

// Animations
Task(subagent_type: "remotion-2d", prompt: "Your animation requirements")
```

---

## Additional Resources

- [AGENTS.md](../AGENTS.md) - Development guidelines and command references
- [USER_GUIDE.md](../USER_GUIDE.md) - React Magic animation workflow guide
- [codebase_agent Design](CODEBASE_AGENT_DESIGN.md) - Detailed codebase agent specification
- [Remotion Documentation](https://www.remotion.dev/docs) - Official Remotion docs
