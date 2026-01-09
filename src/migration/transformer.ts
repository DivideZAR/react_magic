import * as ts from 'typescript';
import * as fs from 'fs';
import type { ParsedAnimation, TransformationResult, AnimationProperty } from './types';
import { EasingMapper } from './easing';

export class ASTTransformer {
  private sourceFile: ts.SourceFile;
  private filePath: string;
  private animations: ParsedAnimation[];
  private fps: number;
  private changes: string[] = [];
  private warnings: string[] = [];

  constructor(
    filePath: string,
    sourceCode: string,
    animations: ParsedAnimation[],
    fps: number = 30
  ) {
    this.filePath = filePath;
    this.animations = animations;
    this.fps = fps;
    this.sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);
  }

  transform(): TransformationResult {
    // If no animations, return original code unchanged
    if (this.animations.length === 0) {
      return {
        originalCode: this.sourceFile.getFullText(),
        transformedCode: this.sourceFile.getFullText(),
        changes: this.changes,
        warnings: this.warnings,
      };
    }

    const result = ts.transform(this.sourceFile, [
      (context) => {
        const visitor: ts.Visitor = (node) => {
          if (ts.isImportDeclaration(node)) {
            return this.transformImports(node);
          } else if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
            return this.transformJSXElement(node, context);
          } else if (
            ts.isFunctionDeclaration(node) ||
            ts.isFunctionExpression(node) ||
            ts.isArrowFunction(node)
          ) {
            return this.transformFunction(node, context);
          }
          return ts.visitEachChild(node, visitor, context);
        };
        return (root: ts.SourceFile) => {
          const visited = ts.visitNode(root, visitor);
          return visited as ts.SourceFile;
        };
      },
    ]);

    const transformedCode = ts
      .createPrinter()
      .printNode(ts.EmitHint.Unspecified, result.transformed[0], this.sourceFile);

    return {
      originalCode: this.sourceFile.getFullText(),
      transformedCode,
      changes: this.changes,
      warnings: this.warnings,
    };
  }

  private transformImports(node: ts.ImportDeclaration): ts.ImportDeclaration | ts.Node | undefined {
    const importSource = node.moduleSpecifier.getText().replace(/['"]/g, '');
    const hasAnimations = this.animations.length > 0;

    if (importSource.includes('framer-motion')) {
      this.changes.push(`Removed framer-motion import: ${importSource}`);
      // Replace with Remotion imports if we have animations
      if (hasAnimations) {
        return this.createRemotionImport();
      }
      return undefined;
    } else if (importSource.includes('gsap')) {
      this.changes.push(`Removed gsap import: ${importSource}`);
      // Replace with Remotion imports if we have animations
      if (hasAnimations) {
        return this.createRemotionImport();
      }
      return undefined;
    } else if (importSource.includes('@react-spring')) {
      this.changes.push(`Removed @react-spring import: ${importSource}`);
      // Replace with Remotion imports if we have animations
      if (hasAnimations) {
        return this.createRemotionImport();
      }
      return undefined;
    } else if (
      importSource.includes('@emotion/styled') ||
      importSource.includes('styled-components')
    ) {
      return node;
    }

    return node;
  }

  private createRemotionImport(): ts.ImportDeclaration {
    return ts.factory.createImportDeclaration(
      undefined,
      ts.factory.createImportClause(
        false,
        undefined,
        ts.factory.createNamedImports([
          ts.factory.createImportSpecifier(
            false,
            undefined,
            ts.factory.createIdentifier('useCurrentFrame')
          ),
          ts.factory.createImportSpecifier(
            false,
            undefined,
            ts.factory.createIdentifier('interpolate')
          ),
          ts.factory.createImportSpecifier(
            false,
            undefined,
            ts.factory.createIdentifier('interpolateColors')
          ),
        ])
      ),
      ts.factory.createStringLiteral('remotion')
    );
  }

  private transformJSXElement(
    node: ts.JsxElement | ts.JsxSelfClosingElement,
    context: ts.TransformationContext
  ): ts.Node {
    const tagName = this.getTagName(node);

    // Find all animations that match this element
    const matchingAnimations = this.animations.filter((a) => {
      if (a.target === tagName) return true;

      // GSAP target matching
      if (a.library === 'gsap') {
        const refAttr = this.getAttribute(node, 'ref');
        if (refAttr && this.getIdentifierName(refAttr) === a.target) return true;

        const classAttr = this.getAttribute(node, 'className');
        if (classAttr && this.getStringValue(classAttr) === a.target) return true;

        const idAttr = this.getAttribute(node, 'id');
        if (idAttr && this.getStringValue(idAttr) === a.target) return true;
      }

      return false;
    });

    if (matchingAnimations.length === 0 || this.animations.length === 0) {
      return ts.visitEachChild(
        node,
        (child) => {
          if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
            return this.transformJSXElement(child, context);
          }
          return child;
        },
        context
      );
    }

    // Use the first animation for tag replacement logic
    const firstAnim = matchingAnimations[0];
    const newTagName = this.getReplacementTagName(tagName, firstAnim);

    // Merge properties from all matching animations for attribute transformation
    const mergedProperties = matchingAnimations.flatMap((a) => a.properties);
    const mergedAnimation: ParsedAnimation = {
      ...firstAnim,
      properties: mergedProperties,
    };

    const newAttributes = this.transformAttributes(node, mergedAnimation, context);

    if (ts.isJsxSelfClosingElement(node)) {
      return ts.factory.updateJsxSelfClosingElement(
        node,
        ts.factory.createIdentifier(newTagName),
        undefined,
        newAttributes
      );
    } else {
      const newClosingElement = ts.factory.updateJsxClosingElement(
        node.closingElement,
        ts.factory.createIdentifier(newTagName)
      );

      return ts.factory.updateJsxElement(
        node,
        ts.factory.updateJsxOpeningElement(
          node.openingElement,
          ts.factory.createIdentifier(newTagName),
          undefined,
          newAttributes
        ),
        node.children,
        newClosingElement
      );
    }
  }

  private transformFunction(
    node: ts.FunctionDeclaration | ts.FunctionExpression | ts.ArrowFunction,
    context: ts.TransformationContext
  ): ts.Node {
    const hasAnimations = this.animations.length > 0;

    if (!hasAnimations) {
      return ts.visitEachChild(
        node,
        (child) => {
          if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
            return this.transformJSXElement(child, context);
          }
          return child;
        },
        context
      );
    }

    const useCurrentFrameHook = ts.factory.createVariableStatement(
      undefined,
      ts.factory.createVariableDeclarationList(
        [
          ts.factory.createVariableDeclaration(
            ts.factory.createIdentifier('frame'),
            undefined,
            undefined,
            ts.factory.createCallExpression(
              ts.factory.createIdentifier('useCurrentFrame'),
              undefined,
              []
            )
          ),
        ],
        ts.NodeFlags.Const
      )
    );

    const interpolations = this.generateInterpolationCode();

    const functionVisitor: ts.Visitor = (child) => {
      // 1. Transform JSX
      if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
        return this.transformJSXElement(child, context);
      }

      // 2. Handle Blocks recursively to allow statement removal
      if (ts.isBlock(child)) {
        const transformedStatements = ts
          .visitNodes(child.statements, functionVisitor)
          .filter((s): s is ts.Statement => s !== undefined);
        return ts.factory.updateBlock(child, transformedStatements);
      }

      // 3. Remove GSAP Timeline declarations and Transform useTrail
      if (ts.isVariableStatement(child)) {
        // Handle useTrail transformation
        const trailDeclaration = child.declarationList.declarations.find((d) => {
          if (ts.isArrayBindingPattern(d.name)) {
            return d.name.elements.some(
              (e) =>
                ts.isBindingElement(e) &&
                ts.isIdentifier(e.name) &&
                this.animations.some(
                  (a) =>
                    a.target === (e.name as ts.Identifier).text &&
                    a.properties.some((p) => p.name === '__isTrail')
                )
            );
          }
          return false;
        });

        if (trailDeclaration) {
          // Found a trail declaration!
          // Extract details
          const bindingPattern = trailDeclaration.name as ts.ArrayBindingPattern;
          const varNameElement = bindingPattern.elements[0] as ts.BindingElement;
          const varName = (varNameElement.name as ts.Identifier).text;
          const animation = this.animations.find((a) => a.target === varName);

          if (animation) {
            const countProp = animation.properties.find((p) => p.name === '__count');
            const count = countProp ? countProp.value : 0;

            // Generate: const trail = new Array(count).fill(0).map((_, i) => { ... })
            return this.createTrailArray(varName, count as number, animation);
          }
        }

        const declarations = child.declarationList.declarations.filter((d) => {
          const init = d.initializer;
          if (init && ts.isCallExpression(init)) {
            const exprText = init.expression.getText();
            if (exprText === 'gsap.timeline') return false;
          }
          return true;
        });

        if (declarations.length === 0) return undefined;
        return ts.factory.updateVariableStatement(
          child,
          child.modifiers,
          ts.factory.updateVariableDeclarationList(child.declarationList, declarations)
        );
      }

      // 4. Remove GSAP calls (ExpressionStatements)
      if (ts.isExpressionStatement(child) && ts.isCallExpression(child.expression)) {
        const exprText = child.expression.expression.getText();
        if (
          exprText.startsWith('gsap.') ||
          exprText.includes('.to') ||
          exprText.includes('.from')
        ) {
          return undefined;
        }

        // Special case: Remove empty useEffect
        if (child.expression.expression.getText() === 'useEffect') {
          const transformedExpr = ts.visitNode(
            child.expression,
            functionVisitor
          ) as ts.CallExpression;
          if (transformedExpr) {
            const arg = transformedExpr.arguments[0];
            if (
              arg &&
              (ts.isArrowFunction(arg) || ts.isFunctionExpression(arg)) &&
              ts.isBlock(arg.body) &&
              arg.body.statements.length === 0
            ) {
              return undefined;
            }
            return ts.factory.updateExpressionStatement(child, transformedExpr);
          }
          return undefined;
        }
      }

      return ts.visitEachChild(child, functionVisitor, context);
    };

    if (ts.isFunctionDeclaration(node)) {
      const transformedStatements = node.body
        ? ts
            .visitNodes(node.body.statements, functionVisitor)
            .filter((s): s is ts.Statement => s !== undefined)
        : [];

      const newBody = ts.factory.createBlock([
        useCurrentFrameHook,
        ...interpolations,
        ...transformedStatements,
      ]);

      return ts.factory.updateFunctionDeclaration(
        node,
        node.modifiers,
        node.asteriskToken,
        node.name,
        node.typeParameters,
        node.parameters,
        node.type,
        newBody
      );
    }

    if (ts.isArrowFunction(node)) {
      let newBody: ts.Expression | ts.Block;

      if (ts.isBlock(node.body)) {
        const transformedStatements = ts
          .visitNodes(node.body.statements, functionVisitor)
          .filter((s): s is ts.Statement => s !== undefined);

        newBody = ts.factory.createBlock([
          useCurrentFrameHook,
          ...interpolations,
          ...transformedStatements,
        ]);
      } else {
        const transformedJSX = ts.visitNode(node.body, functionVisitor);
        newBody = ts.factory.createBlock([
          useCurrentFrameHook,
          ...interpolations,
          ts.factory.createReturnStatement(transformedJSX as ts.Expression),
        ]);
      }

      return ts.factory.updateArrowFunction(
        node,
        node.modifiers,
        node.typeParameters,
        node.parameters,
        node.type,
        node.equalsGreaterThanToken,
        newBody
      );
    }

    return node;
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

  private getIdentifierName(attr: ts.JsxAttribute): string | null {
    const value = attr.initializer;
    if (!value || !ts.isJsxExpression(value)) return null;

    const expression = value.expression;
    if (!expression || !ts.isIdentifier(expression)) return null;

    return expression.text;
  }

  private getStringValue(attr: ts.JsxAttribute): string | null {
    const value = attr.initializer;
    if (!value) return null;
    if (ts.isStringLiteral(value)) return value.text;
    if (ts.isJsxExpression(value) && value.expression && ts.isStringLiteral(value.expression)) {
      return value.expression.text;
    }
    return null;
  }

  private getReplacementTagName(tagName: string, animation: ParsedAnimation): string {
    if (tagName.startsWith('motion.')) {
      return tagName.replace('motion.', '');
    } else if (tagName.startsWith('animated.')) {
      return tagName.replace('animated.', '');
    }
    return tagName;
  }

  private transformAttributes(
    node: ts.JsxElement | ts.JsxSelfClosingElement,
    animation: ParsedAnimation,
    context: ts.TransformationContext
  ): ts.JsxAttributes {
    const openingElement = ts.isJsxElement(node) ? node.openingElement : node;
    const newAttributes: ts.JsxAttributeLike[] = [];

    for (const attr of openingElement.attributes.properties) {
      if (ts.isJsxAttribute(attr)) {
        const attrName = attr.name.getText();

        if (
          attrName === 'animate' ||
          attrName === 'transition' ||
          attrName === 'initial' ||
          attrName === 'variants'
        ) {
          // Skip these animation props
          continue;
        }

        if (attrName === 'style') {
          const newStyle = this.transformStyleAttribute(attr, animation);
          if (newStyle) {
            newAttributes.push(newStyle);
          }
        } else {
          newAttributes.push(attr);
        }
      }
    }

    // Add animated properties as attributes for non-CSS animations
    if (animation.library !== 'css') {
      animation.properties.forEach((prop) => {
        if (
          [
            'opacity',
            'x',
            'y',
            'scale',
            'rotate',
            'fill',
            'stroke',
            'strokeWidth',
            'pathLength',
            'pathOffset',
          ].includes(prop.name)
        ) {
          const animatedAttr = ts.factory.createJsxAttribute(
            ts.factory.createIdentifier(prop.name),
            ts.factory.createJsxExpression(undefined, ts.factory.createIdentifier(prop.name))
          );
          newAttributes.push(animatedAttr);
        }
      });
    }

    return ts.factory.createJsxAttributes(newAttributes);
  }

  private transformStyleAttribute(
    attr: ts.JsxAttribute,
    animation: ParsedAnimation
  ): ts.JsxAttribute | null {
    if (!attr.initializer || !ts.isJsxExpression(attr.initializer)) {
      return attr;
    }

    const styleExpr = attr.initializer.expression;
    if (!styleExpr || !ts.isObjectLiteralExpression(styleExpr)) {
      return attr;
    }

    const newProperties: ts.PropertyAssignment[] = [];
    const addedProperties = new Set<string>();

    // Handle CSS animations by removing animation properties
    if (animation.library === 'css') {
      for (const prop of styleExpr.properties) {
        if (ts.isPropertyAssignment(prop)) {
          const name = prop.name.getText();
          // Skip animation properties for CSS animations
          if (!name.includes('animation') && !name.includes('transition')) {
            newProperties.push(prop);
          }
        }
      }
    } else {
      // Handle other animation libraries
      const transformTemplates: ts.TemplateSpan[] = [];
      let transformHead = '';

      animation.properties.forEach((prop) => {
        if (prop.name === 'opacity') {
          newProperties.push(
            ts.factory.createPropertyAssignment('opacity', ts.factory.createIdentifier('opacity'))
          );

          addedProperties.add('opacity');
        } else if (prop.name === 'borderRadius') {
          const borderRadiusExpr = ts.factory.createTemplateExpression(
            ts.factory.createTemplateHead(''),

            [
              ts.factory.createTemplateSpan(
                ts.factory.createIdentifier('borderRadius'),

                ts.factory.createTemplateTail('px')
              ),
            ]
          );

          newProperties.push(ts.factory.createPropertyAssignment('borderRadius', borderRadiusExpr));

          addedProperties.add('borderRadius');
        } else if (prop.name === 'backgroundColor') {
          newProperties.push(
            ts.factory.createPropertyAssignment(
              'backgroundColor',

              ts.factory.createIdentifier('backgroundColor')
            )
          );

          addedProperties.add('backgroundColor');
        } else if (prop.name === 'color') {
          newProperties.push(
            ts.factory.createPropertyAssignment('color', ts.factory.createIdentifier('color'))
          );

          addedProperties.add('color');
        } else if (
          ['fill', 'stroke', 'strokeWidth', 'pathLength', 'pathOffset'].includes(prop.name)
        ) {
          newProperties.push(
            ts.factory.createPropertyAssignment(prop.name, ts.factory.createIdentifier(prop.name))
          );

          addedProperties.add(prop.name);
        }
      });

      // Refined Merging Logic for transforms

      const transforms = animation.properties.filter((p) =>
        ['x', 'y', 'scale', 'rotate', 'rotation', 'skewX', 'skewY'].includes(p.name)
      );

      if (transforms.length > 0) {
        const frameCount = Math.floor((animation.config.duration / 1000) * this.fps);

        const delayFrames = Math.floor(((animation.config.delay || 0) / 1000) * this.fps);

        newProperties.push(
          this.createMergedTransformProperty(
            transforms,

            frameCount,

            false,

            delayFrames,

            animation.config.easing as string
          )
        );

        addedProperties.add('transform');
      }

      for (const prop of styleExpr.properties) {
        if (ts.isPropertyAssignment(prop)) {
          const name = prop.name.getText();
          if (!addedProperties.has(name)) {
            newProperties.push(prop);
          }
        }
      }
    }

    if (newProperties.length === 0) {
      return null;
    }

    return ts.factory.createJsxAttribute(
      ts.factory.createIdentifier('style'),
      ts.factory.createJsxExpression(
        undefined,
        ts.factory.createObjectLiteralExpression(newProperties, false)
      )
    );
  }

  private generateInterpolationCode(): ts.Statement[] {
    const statements: ts.Statement[] = [];

    this.animations.forEach((animation) => {
      // Skip trail animations (handled in variable declaration)
      if (animation.properties.some((p) => p.name === '__isTrail')) {
        return;
      }

      const frameCount = Math.floor((animation.config.duration / 1000) * this.fps);
      const delayFrames = Math.floor(((animation.config.delay || 0) / 1000) * this.fps);

      const easingCode = EasingMapper.generateEasingCode(
        animation.config.easing as string,
        animation.library
      );

      animation.properties.forEach((prop) => {
        const propName = prop.name;
        if (propName.startsWith('__')) return; // Skip internal props

        let fromValue: any = 0;
        let toValue: any = prop.value;

        // Guess fromValue for specific properties
        if (animation.library === 'framer-motion') {
          if (propName === 'opacity' || propName === 'scale') {
            fromValue = 1;
          }
        }

        const isColor =
          propName.toLowerCase().includes('color') || propName === 'fill' || propName === 'stroke';
        const interpolationFunction = isColor ? 'interpolateColors' : 'interpolate';

        if (isColor) {
          // For colors, we need strings. Default fromValue to a common color if it was numeric 0.
          if (fromValue === 0) fromValue = '#ffffff';
          // toValue should already be a string if it's a color
        }

        const interpolateArgs: ts.Expression[] = [
          ts.factory.createIdentifier('frame'),
          ts.factory.createArrayLiteralExpression(
            [
              ts.factory.createNumericLiteral(delayFrames),
              ts.factory.createNumericLiteral(delayFrames + frameCount),
            ],
            false
          ),
          ts.factory.createArrayLiteralExpression(
            [
              isColor
                ? ts.factory.createStringLiteral(String(fromValue))
                : ts.factory.createNumericLiteral(Number(fromValue)),
              isColor
                ? ts.factory.createStringLiteral(String(toValue))
                : ts.factory.createNumericLiteral(Number(toValue)),
            ],
            false
          ),
        ];

        if (!isColor) {
          interpolateArgs.push(
            ts.factory.createObjectLiteralExpression(
              [
                ts.factory.createPropertyAssignment(
                  'easing',
                  ts.factory.createIdentifier(
                    EasingMapper.getEasingFunctionName(animation.config.easing as string)
                  )
                ),
              ],
              true
            )
          );
        }

        const variableDecl = ts.factory.createVariableDeclaration(
          ts.factory.createIdentifier(propName),
          undefined,
          undefined,
          ts.factory.createCallExpression(
            ts.factory.createIdentifier(interpolationFunction),
            undefined,
            interpolateArgs
          )
        );

        statements.push(
          ts.factory.createVariableStatement(
            undefined,
            ts.factory.createVariableDeclarationList([variableDecl], ts.NodeFlags.Const)
          )
        );
      });
    });

    return statements;
  }

  private createMergedTransformProperty(
    transforms: AnimationProperty[],

    frameCount: number,

    isTrail: boolean = false,

    delayFrames: number = 0,

    easing: string = 'easeInOut'
  ): ts.PropertyAssignment {
    const headFunc = (name: string) => {
      if (name === 'x') return 'translateX(';

      if (name === 'y') return 'translateY(';

      if (name === 'scale') return 'scale(';

      if (name === 'rotate' || name === 'rotation') return 'rotate(';

      if (name === 'skewX') return 'skewX(';

      if (name === 'skewY') return 'skewY(';

      return '';
    };

    const head = headFunc(transforms[0].name);

    const spans: ts.TemplateSpan[] = [];

    for (let i = 0; i < transforms.length; i++) {
      const p = transforms[i];

      let varName = p.name;

      if (varName === 'rotation') varName = 'rotation';

      if (varName === 'rotate') varName = 'rotation';

      let literalText = '';

      if (p.name === 'x') literalText = 'px)';
      else if (p.name === 'y') literalText = 'px)';
      else if (p.name === 'scale') literalText = ')';
      else if (p.name === 'rotate' || p.name === 'rotation') literalText = 'deg)';
      else if (p.name === 'skewX' || p.name === 'skewY') literalText = 'deg)';

      let expression: ts.Expression = ts.factory.createIdentifier(varName);

      if (isTrail) {
        // In trail, we need to generate the interpolate call directly here

        let fromValue = 0;

        let toValue = p.value as number;

        if (p.name === 'scale') {
          if (toValue === 1) fromValue = 0;
          else if (toValue === 0) fromValue = 1;
        }

        expression = ts.factory.createCallExpression(
          ts.factory.createIdentifier('interpolate'),

          undefined,

          [
            ts.factory.createIdentifier('frame'),

            ts.factory.createArrayLiteralExpression([
              ts.factory.createIdentifier('delay'),

              ts.factory.createBinaryExpression(
                ts.factory.createIdentifier('delay'),

                ts.SyntaxKind.PlusToken,

                ts.factory.createNumericLiteral(frameCount)
              ),
            ]),

            ts.factory.createArrayLiteralExpression([
              ts.factory.createNumericLiteral(fromValue),

              ts.factory.createNumericLiteral(toValue),
            ]),

            ts.factory.createObjectLiteralExpression([
              ts.factory.createPropertyAssignment(
                'easing',

                ts.factory.createIdentifier(EasingMapper.getEasingFunctionName(easing))
              ),
            ]),
          ]
        );
      }

      if (i < transforms.length - 1) {
        const nextP = transforms[i + 1];

        literalText += ' ' + headFunc(nextP.name);

        spans.push(
          ts.factory.createTemplateSpan(expression, ts.factory.createTemplateMiddle(literalText))
        );
      } else {
        spans.push(
          ts.factory.createTemplateSpan(expression, ts.factory.createTemplateTail(literalText))
        );
      }
    }

    const template = ts.factory.createTemplateExpression(
      ts.factory.createTemplateHead(head),

      spans
    );

    return ts.factory.createPropertyAssignment('transform', template);
  }

  private createTrailArray(
    varName: string,
    count: number,
    animation: ParsedAnimation
  ): ts.VariableStatement {
    const frameCount = Math.floor((animation.config.duration / 1000) * this.fps);

    const staggerFrames = 5;

    const properties = animation.properties.filter((p) => !p.name.startsWith('__'));

    const transforms = properties.filter((p) =>
      ['x', 'y', 'scale', 'rotate', 'rotation', 'skewX', 'skewY'].includes(p.name)
    );

    const returnObject = ts.factory.createObjectLiteralExpression(
      [
        ...properties

          .filter(
            (p) => !['x', 'y', 'scale', 'rotate', 'rotation', 'skewX', 'skewY'].includes(p.name)
          )

          .map((prop) => {
            const propName = prop.name;

            let fromValue: any = 0;

            let toValue: any = prop.value;

            if (propName === 'opacity' || propName === 'scale') {
              if (toValue === 1) fromValue = 0;
              else if (toValue === 0) fromValue = 1;
            }

            const isColor = propName.toLowerCase().includes('color');

            const interpolationFunction = isColor ? 'interpolateColors' : 'interpolate';

            if (isColor && fromValue === 0) fromValue = '#ffffff';

            const interpolateArgs: ts.Expression[] = [
              ts.factory.createIdentifier('frame'),

              ts.factory.createArrayLiteralExpression([
                ts.factory.createIdentifier('delay'),

                ts.factory.createBinaryExpression(
                  ts.factory.createIdentifier('delay'),

                  ts.SyntaxKind.PlusToken,

                  ts.factory.createNumericLiteral(frameCount)
                ),
              ]),

              ts.factory.createArrayLiteralExpression([
                isColor
                  ? ts.factory.createStringLiteral(String(fromValue))
                  : ts.factory.createNumericLiteral(Number(fromValue)),

                isColor
                  ? ts.factory.createStringLiteral(String(toValue))
                  : ts.factory.createNumericLiteral(Number(toValue)),
              ]),
            ];

            if (!isColor) {
              interpolateArgs.push(
                ts.factory.createObjectLiteralExpression([
                  ts.factory.createPropertyAssignment(
                    'easing',

                    ts.factory.createIdentifier(
                      EasingMapper.getEasingFunctionName(animation.config.easing as string)
                    )
                  ),
                ])
              );
            }

            return ts.factory.createPropertyAssignment(
              propName,

              ts.factory.createCallExpression(
                ts.factory.createIdentifier(interpolationFunction),

                undefined,

                interpolateArgs
              )
            );
          }),

        ...(transforms.length > 0
          ? [
              this.createMergedTransformProperty(
                transforms,

                frameCount,

                true,

                0,

                animation.config.easing as string
              ),
            ]
          : []),
      ],

      true
    );

    const mapCallback = ts.factory.createArrowFunction(
      undefined,
      undefined,
      [
        ts.factory.createParameterDeclaration(
          undefined,
          undefined,
          ts.factory.createIdentifier('_'),
          undefined,
          undefined,
          undefined
        ),
        ts.factory.createParameterDeclaration(
          undefined,
          undefined,
          ts.factory.createIdentifier('i'),
          undefined,
          undefined,
          undefined
        ),
      ],
      undefined,
      ts.factory.createToken(ts.SyntaxKind.EqualsGreaterThanToken),
      ts.factory.createBlock(
        [
          ts.factory.createVariableStatement(
            undefined,
            ts.factory.createVariableDeclarationList(
              [
                ts.factory.createVariableDeclaration(
                  'delay',
                  undefined,
                  undefined,
                  ts.factory.createBinaryExpression(
                    ts.factory.createIdentifier('i'),
                    ts.SyntaxKind.AsteriskToken,
                    ts.factory.createNumericLiteral(staggerFrames)
                  )
                ),
              ],
              ts.NodeFlags.Const
            )
          ),
          ts.factory.createReturnStatement(returnObject),
        ],
        true
      )
    );

    return ts.factory.createVariableStatement(
      undefined,
      ts.factory.createVariableDeclarationList(
        [
          ts.factory.createVariableDeclaration(
            varName,
            undefined,
            undefined,
            ts.factory.createCallExpression(
              ts.factory.createPropertyAccessExpression(
                ts.factory.createCallExpression(
                  ts.factory.createPropertyAccessExpression(
                    ts.factory.createNewExpression(
                      ts.factory.createIdentifier('Array'),
                      undefined,
                      [ts.factory.createNumericLiteral(count)]
                    ),
                    'fill'
                  ),
                  undefined,
                  [ts.factory.createNumericLiteral(0)]
                ),
                'map'
              ),
              undefined,
              [mapCallback]
            )
          ),
        ],
        ts.NodeFlags.Const
      )
    );
  }

  static transformFile(
    filePath: string,
    animations: ParsedAnimation[],
    fps: number = 30
  ): TransformationResult {
    const sourceCode = fs.readFileSync(filePath, 'utf-8');
    const transformer = new ASTTransformer(filePath, sourceCode, animations, fps);
    return transformer.transform();
  }
}
