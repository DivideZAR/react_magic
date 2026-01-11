# CI/CD Integration for React Magic

The React Magic project includes comprehensive CI/CD integration using GitHub Actions for automated video rendering, testing, and deployment workflows.

## Workflows

### 1. Render Videos on Commit (`render-videos.yml`)

This workflow automatically renders videos when code is pushed to the main or master branches:

- **Triggers**: Push to `main`/`master` or Pull Request to `main`/`master`
- **Platform**: Ubuntu-latest runner
- **Steps**:
  1. Checkout code
  2. Setup Node.js environment
  3. Install dependencies
  4. Type check and run tests
  5. Render all 2D animations
  6. Render all 3D animations
  7. Upload rendered videos as artifacts
  8. Deploy to CDN (only on main branch)

### 2. Performance Tests (`performance-tests.yml`)

This workflow runs performance tests to ensure animations meet quality standards:

- **Triggers**: Push to `main`/`master` or Pull Request to `main`/`master`
- **Platform**: Ubuntu-latest runner
- **Steps**:
  1. Checkout code
  2. Setup Node.js environment
  3. Install dependencies
  4. Run performance tests on 2D animations
  5. Run performance tests on 3D animations
  6. Upload performance reports
  7. Check performance thresholds

### 3. Test and Lint (`test-lint.yml`)

This workflow ensures code quality and correctness:

- **Triggers**: Push to `main`/`master` or Pull Request to `main`/`master`
- **Platform**: Ubuntu-latest runner
- **Steps**:
  1. Checkout code
  2. Setup Node.js environment
  3. Install dependencies
  4. Lint code
  5. Type check
  6. Run unit tests with coverage
  7. Build project
  8. Run specialized tests (migration, model previewer, effects, lottie converter)

## Configuration

### Secrets Required

The following secrets should be configured in your GitHub repository:

- `CDN_DEPLOY_KEY`: API key for deploying videos to your CDN

### Environment Variables

The workflows use the following environment variables:

- `NODE_VERSION`: Set to '18' for compatibility with Remotion
- `CACHE`: npm cache for faster dependency installation

## Deployment

### Artifact Storage

Rendered videos and reports are stored as GitHub Action artifacts with a 30-day retention period.

### CDN Deployment

When code is pushed to the main branch, videos are automatically deployed to your configured CDN. The deployment step needs to be customized based on your specific hosting solution (AWS S3, Google Cloud Storage, etc.).

## Customization

### Adding New Animation Types

To add rendering for new animation types:

1. Update the `render-videos.yml` workflow to include the new type
2. Modify the script to list and render the new compositions

### Performance Thresholds

Performance thresholds can be customized in the `performance-tests.yml` workflow by adding custom validation logic.

### Deployment Targets

Modify the deployment step in `render-videos.yml` to match your hosting solution:

```yaml
- name: Deploy to CDN (if on main branch)
  if: github.ref == 'refs/heads/main'
  env:
    CDN_DEPLOY_KEY: ${{ secrets.CDN_DEPLOY_KEY }}
  run: |
    # Add your deployment command here
    # Example for AWS S3:
    # aws s3 sync dist/videos/ s3://your-bucket/videos/ --delete
```

## Best Practices

1. **Branch Protection**: Use branch protection rules to ensure all checks pass before merging
2. **Secret Management**: Store sensitive information as GitHub secrets
3. **Artifact Cleanup**: Regularly review and clean up old artifacts
4. **Monitoring**: Set up notifications for workflow failures
5. **Resource Limits**: Be mindful of GitHub Actions usage limits

## Troubleshooting

### Common Issues

1. **Memory Issues**: Large animations may require more memory; consider using larger runners
2. **Timeouts**: Complex animations may timeout; increase timeout limits if needed
3. **Dependency Issues**: Ensure all dependencies are properly cached
4. **Permission Issues**: Verify that deployment keys have proper permissions

### Debugging

Enable workflow debugging by adding the following to your workflow:

```yaml
env:
  ACTIONS_STEP_DEBUG: true
```

## Scaling

For high-volume projects, consider:

1. **Parallel Jobs**: Split rendering across multiple jobs
2. **Caching**: Implement more aggressive caching strategies
3. **Runner Selection**: Use more powerful runners for complex animations
4. **Storage**: Configure external storage for large video files
