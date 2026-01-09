import * as ts from 'typescript';
import * as fs from 'fs';
import * as path from 'path';
import type {
  AnimationLibrary,
  AnimationType,
  ParsedAnimation,
  FileAnalysisResult,
  AnimationProperty,
  AnimationConfig,
  Keyframe,
} from './types';

export class AnimationAnalyzer {
  private sourceFile: ts.SourceFile;
  private filePath: string;
  private animations: ParsedAnimation[] = [];
  private warnings: string[] = [];
  private reactSpringAnimations: ParsedAnimation[] = [];
  private variants: Record<string, any> = {};
  private timelines: Record<string, number> = {}; // Tracks timeline duration

  constructor(filePath: string, sourceCode: string) {
    this.filePath = filePath;
    this.sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);
  }

  analyze(): FileAnalysisResult {
    this.animations = [];
    this.warnings = [];
    this.reactSpringAnimations = [];
    this.variants = {};
    this.timelines = {};

    ts.forEachChild(this.sourceFile, (node) => {
      this.analyzeNode(node);
    });

    // Merge React Spring animations with regular animations
    this.animations = [...this.animations, ...this.reactSpringAnimations];

    return {
      file: this.filePath,
      hasAnimations: this.animations.length > 0,
      animations: this.animations,
      requiresRemotion: this.animations.length > 0,
      warnings: this.warnings,
    };
  }

  private analyzeNode(node: ts.Node): void {
    if (ts.isImportDeclaration(node)) {
      this.analyzeImports(node);
    } else if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      this.analyzeJSXElement(node);
    } else if (ts.isCallExpression(node)) {
      this.analyzeCallExpression(node);
    } else if (ts.isTaggedTemplateExpression(node)) {
      this.analyzeStyledComponents(node);
    } else if (ts.isVariableStatement(node)) {
      this.analyzeVariableStatement(node);
    }

    ts.forEachChild(node, (child) => this.analyzeNode(child));
  }

  private analyzeImports(node: ts.ImportDeclaration): void {
    const importSource = node.moduleSpecifier.getText().replace(/['"]/g, '');

    if (
      importSource.includes('framer-motion') ||
      importSource.includes('@emotion/styled') ||
      importSource.includes('styled-components') ||
      importSource.includes('gsap') ||
      importSource.includes('@react-spring')
    ) {
    }
  }

  private analyzeJSXElement(node: ts.JsxElement | ts.JsxSelfClosingElement): void {
    const tagName = this.getTagName(node);

    if (this.isMotionComponent(tagName)) {
      this.analyzeMotionElement(node, tagName);
    } else if (this.isAnimatedComponent(tagName)) {
      this.animateAnimatedElement(node, tagName);
    } else if (this.hasStyleAnimation(node)) {
      this.analyzeStyleAnimation(node, tagName);
    }
  }

  private analyzeMotionElement(
    node: ts.JsxElement | ts.JsxSelfClosingElement,
    tagName: string
  ): void {
    const animateAttr = this.getAttribute(node, 'animate');
    const transitionAttr = this.getAttribute(node, 'transition');
    const initialAttr = this.getAttribute(node, 'initial');
    const variantsAttr = this.getAttribute(node, 'variants');

    if (!animateAttr && !variantsAttr) return;

    let animateProps: Record<string, any> = {};
    let transitionProps: Record<string, any> = { duration: 0.5, ease: 'easeInOut' };

    if (animateAttr) {
      const parsed = this.parseJSXAttributeValue(animateAttr);
      if (typeof parsed === 'string' && variantsAttr) {
        // Resolve variant string
        const variantsName = this.getIdentifierName(variantsAttr);
        if (variantsName && this.variants[variantsName] && this.variants[variantsName][parsed]) {
          animateProps = this.variants[variantsName][parsed];
          if (animateProps.transition) {
            transitionProps = { ...transitionProps, ...animateProps.transition };
          }
        }
      } else if (typeof parsed === 'object') {
        animateProps = parsed;
      }
    } else if (variantsAttr) {
      // If only variants but no explicit animate, we might not be able to resolve yet
      // unless we assume 'animate' is passed from parent (staggerChildren)
      // For now, let's just warn or handle common case
    }

    if (transitionAttr) {
      const parsedTransition = this.parseJSXObjectExpression(transitionAttr);
      transitionProps = { ...transitionProps, ...parsedTransition };
    }

    const properties: AnimationProperty[] = [];

    if (animateProps.opacity !== undefined) {
      properties.push({
        name: 'opacity',
        value: animateProps.opacity,
      });
    }

    if (animateProps.x !== undefined) {
      properties.push({
        name: 'x',
        value: animateProps.x,
        unit: 'px',
      });
    }

    if (animateProps.y !== undefined) {
      properties.push({
        name: 'y',
        value: animateProps.y,
        unit: 'px',
      });
    }

    if (animateProps.scale !== undefined) {
      properties.push({
        name: 'scale',
        value: animateProps.scale,
      });
    }

    if (animateProps.rotate !== undefined) {
      properties.push({
        name: 'rotate',
        value: animateProps.rotate,
        unit: 'deg',
      });
    }

    if (animateProps.skewX !== undefined) {
      properties.push({
        name: 'skewX',
        value: animateProps.skewX,
        unit: 'deg',
      });
    }

    if (animateProps.skewY !== undefined) {
      properties.push({
        name: 'skewY',
        value: animateProps.skewY,
        unit: 'deg',
      });
    }

    if (animateProps.borderRadius !== undefined) {
      properties.push({
        name: 'borderRadius',
        value: animateProps.borderRadius,
        unit: 'px',
      });
    }

    if (animateProps.backgroundColor !== undefined) {
      properties.push({
        name: 'backgroundColor',
        value: animateProps.backgroundColor,
      });
    }

    if (animateProps.color !== undefined) {
      properties.push({
        name: 'color',
        value: animateProps.color,
      });
    }

    // SVG Properties
    if (animateProps.fill !== undefined) {
      properties.push({
        name: 'fill',
        value: animateProps.fill,
      });
    }

    if (animateProps.stroke !== undefined) {
      properties.push({
        name: 'stroke',
        value: animateProps.stroke,
      });
    }

    if (animateProps.strokeWidth !== undefined) {
      properties.push({
        name: 'strokeWidth',
        value: animateProps.strokeWidth,
      });
    }

    if (animateProps.pathLength !== undefined) {
      properties.push({
        name: 'pathLength',
        value: animateProps.pathLength,
      });
    }

    if (animateProps.pathOffset !== undefined) {
      properties.push({
        name: 'pathOffset',
        value: animateProps.pathOffset,
      });
    }

    if (properties.length > 0) {
      const config: AnimationConfig = {
        duration: (transitionProps.duration || 0.5) * 1000,
        easing: transitionProps.ease || 'easeInOut',
        delay: transitionProps.delay || 0,
      };

      this.animations.push({
        library: 'framer-motion',
        type: this.detectAnimationType(properties),
        target: tagName,
        properties,
        config,
        location: this.getLocation(node),
      });
    }
  }

  private animateAnimatedElement(
    node: ts.JsxElement | ts.JsxSelfClosingElement,
    tagName: string
  ): void {
    // If we have stored React Spring animations from useSpring calls,
    // use them for animated components
    if (this.reactSpringAnimations.length > 0) {
      const springAnimation = this.reactSpringAnimations[0];
      springAnimation.target = tagName; // Update target with actual tag name
      springAnimation.location = this.getLocation(node); // Update location
      this.animations.push(springAnimation);
      this.reactSpringAnimations = []; // Clear after using
      return;
    }

    const styleAttr = this.getAttribute(node, 'style');
    if (!styleAttr) return;

    const styleProps = this.parseJSXObjectExpression(styleAttr);
    const properties: AnimationProperty[] = [];

    if (styleProps.opacity !== undefined) {
      properties.push({
        name: 'opacity',
        value: styleProps.opacity,
      });
    }

    if (styleProps.transform !== undefined) {
      properties.push({
        name: 'transform',
        value: styleProps.transform,
      });
    }

    if (properties.length > 0) {
      this.animations.push({
        library: 'react-spring',
        type: this.detectAnimationType(properties),
        target: tagName,
        properties,
        config: {
          duration: 1000,
          easing: 'easeInOut',
        },
        location: this.getLocation(node),
      });
    }
  }

  private analyzeStyleAnimation(
    node: ts.JsxElement | ts.JsxSelfClosingElement,
    tagName: string
  ): void {
    const styleAttr = this.getAttribute(node, 'style');
    if (!styleAttr) return;

    const styleProps = this.parseJSXObjectExpression(styleAttr);
    const properties: AnimationProperty[] = [];

    if (styleProps.animation !== undefined) {
      const animationValue = styleProps.animation as string;
      const parts = animationValue.split(/\s+/);
      const duration = parseFloat(parts[1]) || 1;
      const easing = parts[2] || 'ease';

      properties.push({
        name: 'animation',
        value: parts[0],
      });

      this.animations.push({
        library: 'css',
        type: 'keyframe',
        target: tagName,
        properties,
        config: {
          duration: duration * 1000,
          easing,
        },
        location: this.getLocation(node),
      });
    }

    if (styleProps.transition !== undefined) {
      this.warnings.push(
        `CSS transitions detected in ${this.getLocation(node).file}:${
          this.getLocation(node).line
        }. Manual review required.`
      );
    }
  }

  private analyzeCallExpression(node: ts.CallExpression): void {
    this.analyzeGSAPCall(node);
    const expression = node.expression.getText();
    if (expression === 'useSpring') {
      this.analyzeUseSpringCall(node);
    } else if (expression === 'useTrail' || expression === 'useSprings') {
      this.analyzeUseTrailCall(node);
    }
  }

  private analyzeUseTrailCall(node: ts.CallExpression): void {
    // Find the variable name this is assigned to
    let targetName = 'trail'; // Default
    let parent = node.parent;

    // Handle: const [trail] = useTrail(...)
    if (ts.isArrayBindingPattern(parent) && parent.elements.length > 0) {
      const first = parent.elements[0];
      if (ts.isBindingElement(first) && ts.isIdentifier(first.name)) {
        targetName = first.name.text;
      }
    }
    // Handle: const trail = useTrail(...) (less common but possible in some versions)
    else if (ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) {
      targetName = parent.name.text;
    }
    // It might be inside a variable declaration: const [t] = ... -> VariableDeclaration -> ArrayBindingPattern
    else if (parent && ts.isVariableDeclaration(parent)) {
      // This handles the direct assignment, check binding pattern
      if (ts.isArrayBindingPattern(parent.name)) {
        const first = parent.name.elements[0];
        if (ts.isBindingElement(first) && ts.isIdentifier(first.name)) {
          targetName = first.name.text;
        }
      }
    }

    // useTrail(count, config)
    if (node.arguments.length >= 2) {
      const countArg = node.arguments[0];
      let count = 0;
      if (ts.isNumericLiteral(countArg)) {
        count = parseInt(countArg.text, 10);
      }

      const configArg = node.arguments[1];
      let config: Record<string, any> = {};

      if (ts.isArrowFunction(configArg) || ts.isFunctionExpression(configArg)) {
        // useTrail(3, () => ({ ... }))
        // We need to parse the returned object from the function
        if (
          ts.isParenthesizedExpression(configArg.body) ||
          ts.isObjectLiteralExpression(configArg.body)
        ) {
          const body = ts.isParenthesizedExpression(configArg.body)
            ? configArg.body.expression
            : configArg.body;
          if (ts.isObjectLiteralExpression(body)) {
            config = this.parseObjectExpression(body);
          }
        }
      } else if (ts.isObjectLiteralExpression(configArg)) {
        // useTrail(3, { ... })
        config = this.parseObjectExpression(configArg);
      }

      // Extract from/to properties
      const properties: AnimationProperty[] = [];
      const fromProps = (config.from as Record<string, any>) || {};
      const toProps = (config.to as Record<string, any>) || {};

      // Merge keys from both from and to
      const allKeys = new Set([...Object.keys(fromProps), ...Object.keys(toProps)]);

      allKeys.forEach((key) => {
        if (
          [
            'opacity',
            'x',
            'y',
            'scale',
            'rotate',
            'rotation',
            'skewX',
            'skewY',
            'borderRadius',
            'backgroundColor',
            'color',
          ].includes(key)
        ) {
          // For now, we take the 'to' value as the target value
          // Ideally we should track 'from' as initial state
          const value = toProps[key] !== undefined ? toProps[key] : fromProps[key];
          properties.push({
            name: key,
            value: value,
            unit:
              key === 'x' || key === 'y' || key === 'borderRadius'
                ? 'px'
                : key === 'rotate' || key === 'rotation' || key === 'skewX' || key === 'skewY'
                  ? 'deg'
                  : undefined,
          });
        }
      });

      if (properties.length > 0) {
        this.reactSpringAnimations.push({
          library: 'react-spring',
          type: 'custom', // Use custom for trails for now
          target: targetName,
          properties,
          config: {
            duration: 1000,
            easing: 'easeInOut',
            // Storing count in delay temporarily if needed, or add a new field
            // Let's rely on the transformer to parse the args again or just hardcode for MVP?
            // Better: Store it in a way we can retrieve.
            // We'll add 'count' to properties as a special property for internal use
          },
          location: this.getLocation(node),
        });

        // Add metadata property
        properties.push({ name: '__count', value: count });
        properties.push({ name: '__isTrail', value: 1 });
      }
    }
  }

  private analyzeVariableStatement(node: ts.VariableStatement): void {
    for (const declaration of node.declarationList.declarations) {
      if (
        ts.isVariableDeclaration(declaration) &&
        declaration.initializer &&
        ts.isCallExpression(declaration.initializer) &&
        declaration.initializer.expression.getText() === 'useSpring'
      ) {
        this.analyzeUseSpringCall(declaration.initializer);
      }

      // Capture potential variants
      if (
        ts.isVariableDeclaration(declaration) &&
        declaration.name &&
        ts.isIdentifier(declaration.name) &&
        declaration.initializer
      ) {
        if (ts.isObjectLiteralExpression(declaration.initializer)) {
          const name = declaration.name.text;
          this.variants[name] = this.parseObjectExpression(declaration.initializer);
        } else if (
          ts.isCallExpression(declaration.initializer) &&
          declaration.initializer.expression.getText() === 'gsap.timeline'
        ) {
          const name = declaration.name.text;
          this.timelines[name] = 0; // Initialize with 0 duration
        }
      }
    }
  }

  private analyzeUseSpringCall(node: ts.CallExpression): void {
    if (node.arguments.length > 0 && ts.isObjectLiteralExpression(node.arguments[0])) {
      const config = this.parseObjectExpression(node.arguments[0]);
      const properties: AnimationProperty[] = [];

      if (config.opacity !== undefined) {
        properties.push({
          name: 'opacity',
          value: config.opacity,
        });
      }

      if (config.x !== undefined) {
        properties.push({
          name: 'x',
          value: config.x,
          unit: 'px',
        });
      }

      if (config.y !== undefined) {
        properties.push({
          name: 'y',
          value: config.y,
          unit: 'px',
        });
      }

      if (config.scale !== undefined) {
        properties.push({
          name: 'scale',
          value: config.scale,
        });
      }

      if (config.rotate !== undefined || config.rotation !== undefined) {
        properties.push({
          name: 'rotate',
          value: config.rotate || config.rotation,
        });
      }

      if (config.skewX !== undefined) {
        properties.push({
          name: 'skewX',
          value: config.skewX,
          unit: 'deg',
        });
      }

      if (config.skewY !== undefined) {
        properties.push({
          name: 'skewY',
          value: config.skewY,
          unit: 'deg',
        });
      }

      if (config.borderRadius !== undefined) {
        properties.push({
          name: 'borderRadius',
          value: config.borderRadius,
          unit: 'px',
        });
      }

      if (config.backgroundColor !== undefined) {
        properties.push({
          name: 'backgroundColor',
          value: config.backgroundColor,
        });
      }

      if (config.color !== undefined) {
        properties.push({
          name: 'color',
          value: config.color,
        });
      }

      // SVG Properties
      if (config.fill !== undefined) {
        properties.push({
          name: 'fill',
          value: config.fill,
        });
      }

      if (config.stroke !== undefined) {
        properties.push({
          name: 'stroke',
          value: config.stroke,
        });
      }

      if (config.strokeWidth !== undefined) {
        properties.push({
          name: 'strokeWidth',
          value: config.strokeWidth,
        });
      }

      if (config.pathLength !== undefined) {
        properties.push({
          name: 'pathLength',
          value: config.pathLength,
        });
      }

      if (config.pathOffset !== undefined) {
        properties.push({
          name: 'pathOffset',
          value: config.pathOffset,
        });
      }

      if (properties.length > 0) {
        this.reactSpringAnimations.push({
          library: 'react-spring',
          type: this.detectAnimationType(properties),
          target: 'animated.div', // Default target, will be updated when JSX is analyzed
          properties,
          config: {
            duration: 1000,
            easing: 'easeInOut',
          },
          location: this.getLocation(node),
        });
      }
    }
  }

  private analyzeGSAPCall(node: ts.CallExpression): void {
    // Only process the outermost call expression in a chain to avoid duplicates
    let parent = node.parent;
    if (parent && ts.isPropertyAccessExpression(parent) && ts.isCallExpression(parent.parent)) {
      return;
    }

    // Helper to unwrap chains: tl.to().to() -> [to(), to()]
    // The AST for `tl.to(a).to(b)` is `Call(PropertyAccess(Call(PropertyAccess(tl, to), a), to), b)`
    // We need to traverse down to find the root `tl`.

    const chain: ts.CallExpression[] = [];
    let current: ts.Expression = node;
    let rootTimelineName: string | null = null;

    while (ts.isCallExpression(current)) {
      chain.unshift(current); // Add to front to process in order later
      const expr = current.expression;
      if (ts.isPropertyAccessExpression(expr)) {
        current = expr.expression;
      } else {
        break;
      }
    }

    // Now `current` is likely the root identifier (e.g., 'tl' or 'gsap')
    if (ts.isIdentifier(current)) {
      const name = current.text;
      if (this.timelines[name] !== undefined) {
        rootTimelineName = name;
      }
    }

    // Check for direct gsap.to/from calls if not a timeline
    if (!rootTimelineName) {
      const exprText = node.expression.getText();
      if (exprText === 'gsap.to' || exprText === 'gsap.from') {
        this.processGSAPAnimation(node, 0); // Direct call has 0 delay offset
      }
      return;
    }

    // Process timeline chain
    if (rootTimelineName) {
      let cumulativeDelay = this.timelines[rootTimelineName] || 0;

      chain.forEach((call) => {
        const expr = call.expression;
        if (ts.isPropertyAccessExpression(expr)) {
          const method = expr.name.text;
          if (method === 'to' || method === 'from') {
            const duration = this.processGSAPAnimation(call, cumulativeDelay);
            cumulativeDelay += duration;
          }
        }
      });

      // Update the timeline's stored duration
      // Note: This naive approach assumes sequential processing of statements.
      // If the timeline variable is reused in multiple statements, we need to ensure
      // we don't double-count or miss updates.
      // Since we iterate `forEachChild`, we should be processing in order.
      this.timelines[rootTimelineName] = cumulativeDelay;
    }
  }

  private processGSAPAnimation(node: ts.CallExpression, delayOffset: number): number {
    const args = node.arguments;
    // .to(target, vars)
    if (args.length >= 2 && ts.isObjectLiteralExpression(args[1])) {
      const config = this.parseObjectExpression(args[1]);
      const properties: AnimationProperty[] = [];

      Object.keys(config).forEach((key) => {
        if (
          [
            'x',
            'y',
            'scale',
            'rotation',
            'opacity',
            'skewX',
            'skewY',
            'borderRadius',
            'backgroundColor',
            'color',
            'fill',
            'stroke',
            'strokeWidth',
            'pathLength',
            'pathOffset',
          ].includes(key)
        ) {
          let unit = undefined;
          if (key === 'rotation' || key === 'skewX' || key === 'skewY') unit = 'deg';
          else if (['x', 'y', 'borderRadius'].includes(key)) unit = 'px';

          properties.push({
            name: key === 'rotation' ? 'rotate' : key,
            value: config[key] as number,
            unit,
          });
        }
      });
      const durationSec = (config.duration as number) || 0.5; // Default 0.5s if missing
      const durationMs = durationSec * 1000;
      const explicitDelay = ((config.delay as number) || 0) * 1000;

      if (properties.length > 0) {
        let targetName = 'element';
        if (ts.isStringLiteral(args[0])) {
          targetName = args[0].text.replace('.', '').replace('#', '');
        } else if (ts.isPropertyAccessExpression(args[0])) {
          targetName = args[0].name.text; // e.g. ref.current -> current
          // Try to get the ref name if possible
          if (ts.isIdentifier(args[0].expression)) {
            targetName = args[0].expression.text; // ref
          }
        } else if (ts.isIdentifier(args[0])) {
          targetName = args[0].text;
        }

        this.animations.push({
          library: 'gsap',
          type: this.detectAnimationType(properties),
          target: targetName,
          properties,
          config: {
            duration: durationMs,
            easing: (config.ease as string) || 'power1.inOut',
            delay: delayOffset + explicitDelay, // Add timeline offset
          },
          location: this.getLocation(node),
        });
      }
      return durationMs + explicitDelay;
    }
    return 0;
  }

  private analyzeStyledComponents(node: ts.TaggedTemplateExpression): void {
    const tag = node.tag.getText();
    if (tag.startsWith('styled.')) {
      const template = node.template.getText();
      if (template.includes('@keyframes') || template.includes('animation')) {
        this.warnings.push(
          `CSS animation in styled-components detected at ${
            this.getLocation(node).file
          }. Manual review required.`
        );
      }
    }
  }

  private getTagName(node: ts.JsxElement | ts.JsxSelfClosingElement): string {
    if (ts.isJsxElement(node)) {
      return node.openingElement.tagName.getText();
    }
    return node.tagName.getText();
  }

  private getAttribute(
    node: ts.JsxElement | ts.JsxSelfClosingElement,
    name: string
  ): ts.JsxAttribute | null {
    const openingElement = ts.isJsxElement(node) ? node.openingElement : node;

    for (const attr of openingElement.attributes.properties) {
      if (ts.isJsxAttribute(attr) && attr.name.getText() === name) {
        return attr;
      }
    }
    return null;
  }

  private parseJSXObjectExpression(attr: ts.JsxAttribute): Record<string, any> {
    const value = attr.initializer;
    if (!value || !ts.isJsxExpression(value)) return {};

    const expression = value.expression;
    if (!expression || !ts.isObjectLiteralExpression(expression)) return {};

    return this.parseObjectExpression(expression);
  }

  private parseJSXAttributeValue(attr: ts.JsxAttribute): any {
    const value = attr.initializer;
    if (!value) return null;

    if (ts.isStringLiteral(value)) {
      return value.text;
    }

    if (ts.isJsxExpression(value)) {
      const expression = value.expression;
      if (!expression) return null;
      return this.parsePropertyValue(expression);
    }

    return null;
  }

  private getIdentifierName(attr: ts.JsxAttribute): string | null {
    const value = attr.initializer;
    if (!value || !ts.isJsxExpression(value)) return null;

    const expression = value.expression;
    if (!expression || !ts.isIdentifier(expression)) return null;

    return expression.text;
  }

  private parseObjectExpression(node: ts.ObjectLiteralExpression): Record<string, any> {
    const result: Record<string, any> = {};

    for (const prop of node.properties) {
      if (ts.isPropertyAssignment(prop)) {
        const key = prop.name.getText();
        if (prop.initializer) {
          const value = this.parsePropertyValue(prop.initializer);
          result[key] = value;
        }
      } else if (ts.isShorthandPropertyAssignment(prop)) {
        result[prop.name.getText()] = prop.name.getText();
      }
    }

    return result;
  }

  private parsePropertyValue(node: ts.Expression): any {
    if (ts.isNumericLiteral(node)) {
      return parseFloat(node.text);
    } else if (ts.isStringLiteral(node)) {
      return node.text;
    } else if (ts.isObjectLiteralExpression(node)) {
      return this.parseObjectExpression(node);
    } else if (ts.isArrayLiteralExpression(node)) {
      return node.elements.map((el) => (el ? this.parsePropertyValue(el as ts.Expression) : null));
    } else if (ts.isIdentifier(node)) {
      return node.text;
    }
    return node.getText();
  }

  private isMotionComponent(tagName: string): boolean {
    return tagName.startsWith('motion.');
  }

  private isAnimatedComponent(tagName: string): boolean {
    return tagName.startsWith('animated.');
  }

  private hasStyleAnimation(node: ts.JsxElement | ts.JsxSelfClosingElement): boolean {
    const styleAttr = this.getAttribute(node, 'style');
    if (!styleAttr) return false;

    const styleProps = this.parseJSXObjectExpression(styleAttr);
    return !!(styleProps.animation || styleProps.transition || styleProps.transform);
  }

  private detectAnimationType(properties: AnimationProperty[]): AnimationType {
    const names = properties.map((p) => p.name);

    if (names.includes('opacity')) return 'fade';
    if (names.includes('x') || names.includes('y')) return 'slide';
    if (names.includes('scale')) return 'scale';
    if (names.includes('rotation') || names.includes('rotate')) return 'rotate';
    if (names.includes('animation')) return 'keyframe';
    return 'custom';
  }

  private getLocation(node: ts.Node): { file: string; line: number; column: number } {
    const sourceFile = this.sourceFile;
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart());
    return {
      file: this.filePath,
      line: line + 1,
      column: character + 1,
    };
  }

  static analyzeDirectory(dirPath: string): FileAnalysisResult[] {
    const results: FileAnalysisResult[] = [];
    const files = this.getTsFiles(dirPath);

    for (const file of files) {
      const sourceCode = fs.readFileSync(file, 'utf-8');
      const analyzer = new AnimationAnalyzer(file, sourceCode);
      const result = analyzer.analyze();
      if (result.hasAnimations) {
        results.push(result);
      }
    }

    return results;
  }

  static analyzeFile(filePath: string): FileAnalysisResult {
    const sourceCode = fs.readFileSync(filePath, 'utf-8');
    const analyzer = new AnimationAnalyzer(filePath, sourceCode);
    return analyzer.analyze();
  }

  private static getTsFiles(dirPath: string, files: string[] = []): string[] {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);

      if (entry.isDirectory()) {
        if (
          entry.name !== 'node_modules' &&
          entry.name !== '.git' &&
          entry.name !== 'dist' &&
          entry.name !== 'build'
        ) {
          this.getTsFiles(fullPath, files);
        }
      } else if (
        entry.name.endsWith('.tsx') ||
        entry.name.endsWith('.ts') ||
        entry.name.endsWith('.jsx') ||
        entry.name.endsWith('.js')
      ) {
        files.push(fullPath);
      }
    }

    return files;
  }
}
