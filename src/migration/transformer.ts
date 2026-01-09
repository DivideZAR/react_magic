import * as ts from 'typescript';
import * as fs from 'fs';
import type { ParsedAnimation, TransformationResult } from './types';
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
    const animation = this.animations.find((a) => a.target === tagName);

    if (!animation || this.animations.length === 0) {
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

    const newTagName = this.getReplacementTagName(tagName, animation);
    const newAttributes = this.transformAttributes(node, animation, context);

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

    if (ts.isFunctionDeclaration(node)) {
      // Transform the existing statements to update JSX elements
      const transformedStatements = node.body?.statements
        ? node.body.statements.map((stmt) => {
            const visitor: ts.Visitor = (child) => {
              if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
                return this.transformJSXElement(child, context);
              }
              return ts.visitEachChild(child, visitor, context);
            };
            return ts.visitNode(stmt, visitor) as ts.Statement;
          })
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
        // Transform block body
        const transformedStatements = node.body.statements.map((stmt) => {
          const visitor: ts.Visitor = (child) => {
            if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
              return this.transformJSXElement(child, context);
            }
            return ts.visitEachChild(child, visitor, context);
          };
          return ts.visitNode(stmt, visitor) as ts.Statement;
        });

        newBody = ts.factory.createBlock([
          useCurrentFrameHook,
          ...interpolations,
          ...transformedStatements,
        ]);
      } else {
        // Transform expression body (JSX)
        const visitor: ts.Visitor = (child) => {
          if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
            return this.transformJSXElement(child, context);
          }
          return ts.visitEachChild(child, visitor, context);
        };
        const transformedJSX = ts.visitNode(node.body, visitor);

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
        if (['opacity', 'x', 'y', 'scale', 'rotate'].includes(prop.name)) {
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
      animation.properties.forEach((prop) => {
        const propName = ts.factory.createIdentifier(prop.name);
        let propValue: ts.Expression;

        if (prop.name === 'opacity') {
          propValue = ts.factory.createIdentifier('opacity');
          addedProperties.add('opacity');
        } else if (prop.name === 'x') {
          const transformExpr = ts.factory.createTemplateExpression(
            ts.factory.createTemplateHead('translateX('),
            [
              ts.factory.createTemplateSpan(
                ts.factory.createIdentifier('x'),
                ts.factory.createTemplateTail('px)')
              ),
            ]
          );
          newProperties.push(ts.factory.createPropertyAssignment('transform', transformExpr));
          addedProperties.add('transform');
        } else if (prop.name === 'y') {
          const transformExpr = ts.factory.createTemplateExpression(
            ts.factory.createTemplateHead('translateY('),
            [
              ts.factory.createTemplateSpan(
                ts.factory.createIdentifier('y'),
                ts.factory.createTemplateTail('px)')
              ),
            ]
          );
          newProperties.push(ts.factory.createPropertyAssignment('transform', transformExpr));
          addedProperties.add('transform');
        } else if (prop.name === 'scale' || prop.name === 'rotate' || prop.name === 'rotation') {
          const transformExpr = ts.factory.createTemplateExpression(
            ts.factory.createTemplateHead(prop.name === 'scale' ? 'scale(' : 'rotate('),
            [
              ts.factory.createTemplateSpan(
                ts.factory.createIdentifier(prop.name),
                ts.factory.createTemplateTail(prop.name === 'scale' ? ')' : 'deg)')
              ),
            ]
          );
          newProperties.push(ts.factory.createPropertyAssignment('transform', transformExpr));
          addedProperties.add('transform');
        }
      });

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
      const frameCount = Math.floor((animation.config.duration / 1000) * this.fps);
      const delayFrames = Math.floor(((animation.config.delay || 0) / 1000) * this.fps);

      const easingCode = EasingMapper.generateEasingCode(
        animation.config.easing as string,
        animation.library
      );

      animation.properties.forEach((prop) => {
        const propName = prop.name;
        let fromValue = 0;
        let toValue = prop.value as number;

        if (animation.library === 'framer-motion') {
          if (propName === 'opacity' || propName === 'scale') {
            fromValue = 1;
          }
        }

        const variableDecl = ts.factory.createVariableDeclaration(
          ts.factory.createIdentifier(propName),
          undefined,
          undefined,
          ts.factory.createCallExpression(ts.factory.createIdentifier('interpolate'), undefined, [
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
                ts.factory.createNumericLiteral(fromValue),
                ts.factory.createNumericLiteral(toValue),
              ],
              false
            ),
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
            ),
          ])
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
