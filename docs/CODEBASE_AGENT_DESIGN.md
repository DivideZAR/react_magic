# Codebase Agent Design Document

## Overview

**Name**: `codebase_agent`
**Version**: 1.0.0
**Created**: January 11, 2026
**Status**: Implemented

## Purpose

The `codebase_agent` is a specialized global sub-agent for deep codebase analysis, architectural mapping, and system-wide dependency investigation. It provides intelligent insights into code organization, identifies patterns, and helps with refactoring and feature planning.

## Architecture

### Directory Structure

```
.opencode/
└── skill/
    └── codebase_agent/
        ├── SKILL.yaml         # Skill metadata and configuration
        └── PROMPT.md          # System prompt and behavior instructions
```

### Component Relationships

```
+-------------------------------------------------------------+
|                    OpenCode Task Tool                       |
+-------------------------+-----------------------------------+
                          | Task(subagent_type="codebase_agent", ...)
                          v
+-------------------------------------------------------------+
|                    Codebase Agent                           |
+-------------------------------------------------------------+
|  +------------------+  +------------------+  +------------+  |
|  | Analysis         |  | Tool             |  | Output     |  |
|  | Orchestrator     |  | Dispatcher       |  | Formatter  |  |
|  +------------------+  +------------------+  +------------+  |
+-------------------------------------------------------------+
|  +------------------+  +------------------+  +------------+  |
|  | Glob             |  | Grep             |  | Read       |  |
|  | Explore          |  | Task             |  | Bash       |  |
|  | CodeSearch       |  | WebSearch        |  | (8 tools)  |  |
|  +------------------+  +------------------+  +------------+  |
+-------------------------------------------------------------+
                          v
+-------------------------------------------------------------+
|              Markdown Report Output                         |
|  - Key File Paths    - Symbols                              |
|  - Architectural Insights                                   |
+-------------------------------------------------------------+
```

## Configuration Summary

| Parameter         | Value                          |
| ----------------- | ------------------------------ |
| **Name**          | `codebase_agent`               |
| **Category**      | investigation                  |
| **Timeout**       | 3 minutes (180000 ms)          |
| **File Limit**    | 500 files (very_thorough mode) |
| **Caching**       | Session-level, 1 hour TTL      |
| **Special Focus** | React Magic patterns           |

## File Specifications

### SKILL.yaml

Machine-readable metadata defining:

- Skill name, version, description
- 6 core capabilities
- 5 input parameters (query, thoroughness, focus_files, exclude_patterns, file_limit)
- Output format specification
- Performance constraints
- 5 specializations
- 8 allowed tools

### PROMPT.md

Comprehensive system prompt containing:

- Role definition and core principles
- 5-phase analysis methodology
- Tool selection guidelines
- React Magic specialization patterns
- Output format with templates
- Performance constraints
- Caching strategy
- Error handling procedures
- Example interactions

## Core Capabilities

1. **Deep Codebase Analysis**: Traverses file system to understand project structure and relationships
2. **Architectural Mapping**: Identifies key components, responsibilities, and interactions
3. **Dependency Analysis**: Maps imports and usage to understand system-wide dependencies
4. **Root-Cause Analysis**: Effective for investigating bugs to find their origin
5. **Refactoring Planning**: Identifies all affected parts for complex refactors
6. **Feature Implementation Planning**: Understands existing context for comprehensive features

## Analysis Methodology

### Phase 1: Discovery and Traversal

- Initial reconnaissance with glob
- File classification (source, config, docs, tests)
- Size assessment and complexity estimation

### Phase 2: Dependency Mapping

- Import analysis (internal, external, built-in)
- Module relationships (hubs, isolates, entry points)
- Cross-cutting concerns identification

### Phase 3: Pattern Identification

- Architectural patterns (layered, component, service, repository)
- Framework patterns (React, Remotion, Three.js/R3F)
- Code smells detection

### Phase 4: Symbol Extraction

- Key symbols (functions, components, hooks, types)
- Symbol documentation with location and purpose

### Phase 5: Synthesis and Insights

- Architectural assessment (quality, coupling, cohesion)
- Key observations (strengths, concerns, opportunities)
- Actionable recommendations

## Tool Access

| Tool       | Purpose                  |
| ---------- | ------------------------ |
| glob       | File pattern matching    |
| grep       | Content search           |
| read       | File content reading     |
| explore    | Directory exploration    |
| task       | Sub-agent delegation     |
| bash       | Shell commands           |
| codesearch | Web code search          |
| websearch  | Web documentation search |

## React Magic Specialization

### Recognized Patterns

#### Remotion Core Patterns

- `useCurrentFrame()` - Frame-based animation timing
- `useVideoConfig()` - Video configuration access
- `<Sequence>` - Component sequencing
- `<Absolute>` - Absolute positioning wrapper
- Composition metadata (width, height, fps, duration)

#### Animation Patterns

- `interpolate()` - Value interpolation
- `spring()` - Spring physics animations
- Easing functions

#### 2D Animation Patterns

- CSS-in-JS styling
- SVG animation
- Canvas rendering

#### 3D Animation Patterns

- `<ThreeCanvas>` - Three.js wrapper
- `@remotion/three` imports
- `@react-three/fiber` components
- GLTF/GLB model loading

#### Migration Engine Patterns

- `Analyzer` - TypeScript Compiler API pattern identification
- `Converter` - Pattern translation logic
- `Transformer` - Code transformation application
- Supported sources: GSAP, Framer Motion, React Spring, CSS

#### Lottie Conversion Patterns

- Lottie JSON structure recognition
- Keyframe extraction
- Property mapping

### Priority Detection Order

1. `src/animations/2d/` and `src/animations/3d/`
2. `src/migration/` subsystem
3. `src/utils/lottie*.ts` files
4. `src/hooks/use*.ts` files
5. `src/Root.tsx`
6. `src/scripts/`

## Performance Configuration

### File Limits

| Thoroughness  | File Limit | Depth             |
| ------------- | ---------- | ----------------- |
| quick         | 50         | Surface level     |
| medium        | 200        | Standard analysis |
| very_thorough | 500        | Deep analysis     |

### Timeout Handling

- Default: 180 seconds (3 minutes)
- Partial results returned if timeout imminent
- Breadth prioritized over depth for very_thorough

### Caching Strategy

- Session-level Map cache
- Cache key: `query + focusFiles + thoroughness`
- 1 hour TTL
- Automatic invalidation on session end

## Output Format

### Required Sections

1. **Analysis Summary** - Overview and key findings
2. **Key File Paths** - Table with file, purpose, relevance
3. **Symbols** - Functions, components, types with location
4. **Architectural Insights** - Strengths, concerns, opportunities
5. **Recommendations** - Immediate, short-term, long-term
6. **Dependency Map** - Key dependencies and module relationships

### Quality Guidelines

- Specific: Exact file paths and line numbers
- Relevant: Focus on query-related symbols
- Actionable: Each recommendation implementable
- Concise: Bullet points over paragraphs
- Formatted: Tables, code blocks, consistent styling

## Usage Examples

### Quick Query

```typescript
Task(
  (subagent_type = 'codebase_agent'),
  (query = 'Find all React components in the animations directory')
);
```

### Medium Analysis

```typescript
Task(
  (subagent_type = 'codebase_agent'),
  (thoroughness = 'medium'),
  (query = 'Analyze the migration engine architecture')
);
```

### Very Thorough Review

```typescript
Task(
  (subagent_type = 'codebase_agent'),
  (thoroughness = 'very_thorough'),
  (query = 'Provide complete architectural review with refactoring plan')
);
```

## Error Handling

### Scenarios

- **No Files Found**: Check patterns, verify paths, suggest alternatives
- **Permission Denied**: Note limitation, suggest workaround
- **Timeout**: Return partial results, suggest next steps
- **Ambiguous Query**: Ask clarifying questions

### Error Response Format

```markdown
## Analysis Note

[Error description]

## Partial Results

[What was analyzed]

## Suggested Next Steps

1. Action needed
2. Alternative approach
```

## Version History

| Version | Date       | Author                        | Changes                                                   |
| ------- | ---------- | ----------------------------- | --------------------------------------------------------- |
| 1.0.0   | 2026-01-11 | Codebase Agent Implementation | Initial implementation based on codebase_agent_details.md |

## References

- `codebase_agent_details.md` - Original requirements specification
- `codebase_result.md` - React Magic architectural overview
- `AGENTS.md` - Project agent guidelines
- OpenCode Skill System Documentation

## Implementation Checklist

- [x] Create `.opencode/skill/codebase_agent/` directory
- [x] Write `SKILL.yaml` with full metadata
- [x] Write `PROMPT.md` with comprehensive instructions
- [x] Document design in `docs/CODEBASE_AGENT_DESIGN.md`
- [ ] Verify skill loads correctly (if testable)

## Future Enhancements

Potential improvements for future versions:

1. **Parallel Analysis**: Multiple tool invocations in parallel
2. **Incremental Caching**: Cache invalidation based on file changes
3. **Visual Output**: Generate dependency graphs (Mermaid diagrams)
4. **Diff Analysis**: Compare code states between commits
5. **Custom Rules**: User-defined pattern recognition rules
6. **Multi-Language Support**: Extend beyond TypeScript/JavaScript
7. **Performance Profiling**: Detailed timing analysis
8. **Report Export**: PDF/HTML report generation
