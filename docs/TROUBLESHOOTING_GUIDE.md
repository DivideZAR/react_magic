# Troubleshooting Guide for AST Transformation

This guide documents common edge cases and issues encountered during AST transformation in the React Magic migration process.

## Common AST Transformation Edge Cases

### 1. Complex Nested Animations

**Issue**: Deeply nested animation components can cause transformation failures.

**Example**:

```jsx
<motion.div>
  <motion.span>
    <motion.p animate={{ opacity: 1 }}>Content</motion.p>
  </motion.span>
</motion.div>
```

**Solution**: The transformer handles nested elements by recursively visiting child nodes. Ensure that all nested animation properties are properly extracted.

### 2. Dynamic Property Values

**Issue**: Animation properties that depend on dynamic values may not be statically analyzable.

**Example**:

```jsx
<motion.div animate={{ x: someDynamicValue }}>Content</motion.div>
```

**Solution**: The analyzer attempts to resolve dynamic values at compile time. If resolution fails, the property will be flagged for manual review.

### 3. Conditional Animations

**Issue**: Animations applied conditionally can complicate the transformation process.

**Example**:

```jsx
<motion.div animate={condition ? { opacity: 1 } : { opacity: 0 }}>Content</motion.div>
```

**Solution**: The transformer preserves conditional logic while extracting animation properties. Complex conditions may require manual review.

### 4. Variant-Based Animations (Framer Motion)

**Issue**: Framer Motion variants are complex to statically analyze.

**Example**:

```jsx
const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

<motion.div variants={container} animate="visible">
  Content
</motion.div>;
```

**Solution**: Basic variant analysis is supported, but complex variant relationships may require manual intervention.

### 5. GSAP Timeline Animations

**Issue**: GSAP timelines with complex sequencing are difficult to convert to frame-based animations.

**Example**:

```javascript
const tl = gsap.timeline();
tl.to('.element1', { x: 100, duration: 1 })
  .to('.element2', { y: 100, duration: 1 }, '-=0.5')
  .to('.element3', { scale: 2, duration: 1 });
```

**Solution**: The analyzer detects timeline patterns and attempts to convert them to equivalent Remotion sequences. Complex overlaps and callbacks require manual review.

### 6. React Spring Hook Patterns

**Issue**: Advanced React Spring hooks like `useSpring`, `useSprings`, `useTrail`, etc., have complex return types.

**Example**:

```jsx
const props = useSpring({
  from: { opacity: 0 },
  to: async (next, cancel) => {
    await next({ opacity: 1, color: '#ffaaee' });
    await next({ opacity: 0, color: '#ffffff' });
  },
});
```

**Solution**: Basic hook patterns are supported. Async and complex interpolation patterns require manual migration.

### 7. CSS-in-JS Libraries

**Issue**: Styled components and Emotion with animation properties can be challenging to transform.

**Example**:

```jsx
const AnimatedDiv = styled.div`
  animation: ${fadeIn} 1s ease-in-out;
`;

<AnimatedDiv>Content</AnimatedDiv>;
```

**Solution**: The transformer focuses on inline styles and direct animation properties. CSS-in-JS animations may require manual conversion.

### 8. Third-party Animation Libraries

**Issue**: Animations from libraries other than the supported ones (Framer Motion, GSAP, React Spring) won't be detected.

**Solution**: Add support for additional libraries by extending the analyzer and transformer modules.

## Debugging AST Transformation Issues

### Enable Verbose Logging

To debug transformation issues, enable verbose logging:

```bash
DEBUG=migration:* npm run migrate -- --input ./src/component.tsx --verbose
```

### Inspect Generated Code

Compare the original and transformed code side-by-side:

```bash
npm run migrate -- --input ./src/component.tsx --output ./temp/ --diff
```

### Check Parse Errors

If transformation fails, check for syntax errors in the original file:

```bash
npx tsc --noEmit ./src/component.tsx
```

## Performance Considerations

### Large Files

Very large files with many animations may take longer to process. Consider breaking down large components into smaller ones before migration.

### Complex Animations

Animations with many properties or complex timing may result in verbose Remotion code. Consider simplifying animations where possible.

## Known Limitations

### Unsupported Patterns

1. **Runtime Animation Creation**: Dynamically created animations based on user input
2. **Complex Physics Simulations**: Spring physics that can't be expressed as simple interpolations
3. **Canvas/WebGL Animations**: Pure canvas or WebGL animations (not Three.js)
4. **CSS Keyframe Animations**: @keyframes definitions (inline animation properties are supported)

### Manual Review Required

1. **Custom Easing Functions**: Complex easing functions may need manual recreation
2. **Animation Events**: onAnimationComplete, onAnimationStart, etc.
3. **Layout Animations**: Auto-calculated dimensions and layout shifts
4. **Gesture-based Animations**: Drag, hover, scroll-based animations

## Best Practices for Migratable Code

### Prepare Components for Migration

1. Use explicit animation values rather than computed values
2. Separate animation logic from business logic
3. Use consistent naming for animated properties
4. Minimize deeply nested animation components

### Structure for Analysis

```jsx
// Good - Explicit values
<motion.div animate={{ x: 100, opacity: 1, rotate: 45 }}>Content</motion.div>

// Avoid - Dynamic values
<motion.div animate={{ x: someCalculation(), opacity: dynamicOpacity }}>Content</motion.div>
```

## Troubleshooting Checklist

Before reporting an issue, check:

- [ ] Is the source file syntactically valid?
- [ ] Are all required imports present?
- [ ] Are there any TypeScript compilation errors?
- [ ] Does the animation use supported libraries?
- [ ] Are there any dynamic values that can't be statically analyzed?
- [ ] Have you tried simplifying the animation temporarily?

## Reporting Issues

When reporting AST transformation issues:

1. Include the original source code snippet
2. Describe the expected transformation
3. Include any error messages
4. Specify the animation library being used
5. Note the version of React Magic

## Common Fixes

### Import Issues

If imports aren't properly replaced:

```diff
- import { motion } from 'framer-motion';
+ import { useCurrentFrame, interpolate } from 'remotion';
```

### Animation Property Issues

If animation properties aren't properly extracted, ensure they're in a format the analyzer recognizes:

```diff
- <motion.div animate={dynamicAnimationProps}>Content</motion.div>
+ <motion.div animate={{ opacity: 1, x: 100 }}>Content</motion.div>
```

### Frame Calculation Issues

If frame calculations seem incorrect, verify the FPS setting:

```bash
npm run migrate -- --input ./src/component.tsx --fps 60
```
