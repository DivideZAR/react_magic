# Codebase Investigator Sub-Agent

The **codebase_investigator** is a specialized sub-agent designed for deep codebase analysis, architectural mapping, and understanding system-wide dependencies.

## capabilities

1.  **Deep Codebase Analysis**: It can traverse the file system to understand the project structure and file relationships.
2.  **Architectural Mapping**: It identifies key components, their responsibilities, and how they interact with each other.
3.  **Dependency Analysis**: It maps out imports and usage to understand system-wide dependencies.
4.  **Root-Cause Analysis**: It is effective for investigating bugs to find their origin.
5.  **Refactoring Planning**: It can help plan complex refactors by identifying all affected parts of the system.
6.  **Feature Implementation Planning**: It assists in planning comprehensive features by understanding the existing context.

## Output Format

The agent returns a structured report containing:

- **Key File Paths**: Locations of significant files relevant to the query.
- **Symbols**: Important classes, functions, and variables.
- **Actionable Architectural Insights**: High-level observations and recommendations based on the analysis.

## When to Use

Invoke this agent for:

- Vague user requests that require context.
- Investigating the root cause of a bug.
- Planning system refactoring.
- Planning comprehensive feature implementations.
- Answering broad questions about the codebase.
