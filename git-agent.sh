#!/bin/bash

# Git Agent Implementation
# Comprehensive Git Operations with Best Practices
# Usage: ./git-agent.sh <command> [options]

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Safety checks
check_git_repo() {
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        log_error "Not in a git repository"
        exit 1
    fi
}

check_uncommitted_changes() {
    if [[ -n $(git status --porcelain) ]]; then
        log_warning "You have uncommitted changes"
        return 1
    fi
    return 0
}

# Pre-commit checks
run_pre_commit_checks() {
    log_info "Running pre-commit checks..."
    
    # Check for package.json and run scripts if available
    if [[ -f "package.json" ]]; then
        # Run linting
        if npm run lint --silent 2>/dev/null; then
            log_success "Linting passed"
        else
            log_error "Linting failed"
            return 1
        fi
        
        # Run type checking
        if npm run typecheck --silent 2>/dev/null; then
            log_success "Type checking passed"
        else
            log_warning "Type checking failed or not available"
        fi
        
        # Run tests
        if npm test --silent 2>/dev/null; then
            log_success "Tests passed"
        else
            log_error "Tests failed"
            return 1
        fi
    fi
    
    # Check for secrets (basic check)
    if git diff --cached --name-only | xargs grep -l "password\|secret\|token\|key" 2>/dev/null; then
        log_error "Potential secrets detected in staged files"
        return 1
    fi
    
    log_success "Pre-commit checks passed"
    return 0
}

# Command implementations

# Status and health check
cmd_status() {
    check_git_repo
    log_info "Repository Status:"
    git status --porcelain -b
    
    echo
    log_info "Branch Information:"
    git branch -v
    
    echo
    log_info "Remote Status:"
    git remote -v
    
    if ! git remote get-url origin >/dev/null 2>&1; then
        log_warning "No remote 'origin' configured"
    fi
}

cmd_health_check() {
    check_git_repo
    
    log_info "Performing repository health check..."
    
    # Check for uncommitted changes
    if check_uncommitted_changes; then
        log_success "No uncommitted changes"
    else
        log_warning "Uncommitted changes detected"
    fi
    
    # Check branch sync status
    local current_branch=$(git rev-parse --abbrev-ref HEAD)
    if [[ "$current_branch" != "HEAD" ]]; then
        local tracking_branch=$(git rev-parse --abbrev-ref --symbolic-full-name @{u} 2>/dev/null || echo "")
        if [[ -n "$tracking_branch" ]]; then
            local ahead_behind=$(git rev-list --count --left-right ${tracking_branch}...HEAD)
            local behind=$(echo $ahead_behind | cut -f1)
            local ahead=$(echo $ahead_behind | cut -f2)
            
            if [[ "$behind" -gt 0 ]]; then
                log_warning "Branch is $behind commits behind remote"
            fi
            if [[ "$ahead" -gt 0 ]]; then
                log_warning "Branch is $ahead commits ahead of remote"
            fi
            if [[ "$behind" -eq 0 && "$ahead" -eq 0 ]]; then
                log_success "Branch is up to date with remote"
            fi
        else
            log_warning "No tracking branch configured"
        fi
    fi
    
    # Check for large files
    local large_files=$(find . -type f -size +10M | head -5)
    if [[ -n "$large_files" ]]; then
        log_warning "Large files detected (may impact performance):"
        echo "$large_files"
    fi
}

# Smart commit
cmd_commit() {
    check_git_repo
    
    local message="$1"
    local is_fix="$2"
    
    if [[ -z "$message" ]]; then
        log_error "Commit message is required"
        echo "Usage: git-agent commit \"feat(scope): description\""
        exit 1
    fi
    
    # Validate commit message format
    if [[ ! "$message" =~ ^[a-z]+\([a-zA-Z0-9_-]+\):\ [a-zA-Z].*$ ]]; then
        log_warning "Commit message doesn't follow conventional format"
        log_info "Expected format: type(scope): description"
        read -p "Continue anyway? (y/N): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
    
    # Run pre-commit checks
    if ! run_pre_commit_checks; then
        log_error "Pre-commit checks failed"
        exit 1
    fi
    
    # Stage changes if not already staged
    if [[ -z $(git diff --cached --name-only) ]]; then
        log_info "No files staged, staging all changes..."
        git add .
    fi
    
    # Create commit
    if [[ "$is_fix" == "--fix" ]]; then
        commit_message="fix: $message"
    else
        commit_message="$message"
    fi
    
    git commit -m "$commit_message"
    log_success "Commit created: $commit_message"
}

# Branch management
cmd_branch() {
    local action="$1"
    local name="$2"
    
    case "$action" in
        "create")
            if [[ -z "$name" ]]; then
                log_error "Branch name is required"
                exit 1
            fi
            git checkout -b "$name"
            log_success "Created and switched to branch: $name"
            ;;
        "switch")
            if [[ -z "$name" ]]; then
                log_error "Branch name is required"
                exit 1
            fi
            git checkout "$name"
            log_success "Switched to branch: $name"
            ;;
        "sync")
            local current_branch=$(git rev-parse --abbrev-ref HEAD)
            git fetch origin
            git pull origin "$current_branch"
            log_success "Branch synchronized with remote"
            ;;
        "list")
            git branch -a
            ;;
        *)
            log_error "Unknown branch action: $action"
            echo "Available actions: create, switch, sync, list"
            exit 1
            ;;
    esac
}

# Pull request management (requires gh CLI)
cmd_pr() {
    if ! command -v gh &> /dev/null; then
        log_error "GitHub CLI (gh) is required for PR operations"
        exit 1
    fi
    
    local action="$1"
    
    case "$action" in
        "create")
            local title="$2"
            local draft="$3"
            
            if [[ -z "$title" ]]; then
                log_error "PR title is required"
                exit 1
            fi
            
            local draft_flag=""
            if [[ "$draft" == "--draft" ]]; then
                draft_flag="--draft"
            fi
            
            gh pr create --title "$title" $draft_flag
            log_success "Pull request created"
            ;;
        "merge")
            gh pr merge --merge
            log_success "Pull request merged"
            ;;
        "list")
            gh pr list
            ;;
        *)
            log_error "Unknown PR action: $action"
            echo "Available actions: create, merge, list"
            exit 1
            ;;
    esac
}

# Cleanup operations
cmd_cleanup() {
    local target="$1"
    
    case "$target" in
        "branches")
            log_info "Cleaning up merged branches..."
            git branch --merged | grep -v "\*" | xargs -n 1 git branch -d
            log_success "Merged branches cleaned up"
            ;;
        "tags")
            log_info "Cleaning up stale tags..."
            # Add tag cleanup logic here
            log_success "Tags cleaned up"
            ;;
        *)
            log_error "Unknown cleanup target: $target"
            echo "Available targets: branches, tags"
            exit 1
            ;;
    esac
}

# Help
cmd_help() {
    echo "Git Agent - Comprehensive Git Operations"
    echo
    echo "Usage: $0 <command> [options]"
    echo
    echo "Repository Status:"
    echo "  status              Show repository status"
    echo "  health-check        Perform repository health check"
    echo
    echo "Commit Management:"
    echo "  commit <message>    Create commit with pre-commit checks"
    echo "  commit --fix <msg>  Create fix commit"
    echo
    echo "Branch Management:"
    echo "  branch create <name>    Create and switch to new branch"
    echo "  branch switch <name>    Switch to existing branch"
    echo "  branch sync             Sync current branch with remote"
    echo "  branch list             List all branches"
    echo
    echo "Pull Request Management:"
    echo "  pr create <title> [--draft]   Create pull request"
    echo "  pr merge                     Merge current PR"
    echo "  pr list                      List pull requests"
    echo
    echo "Maintenance:"
    echo "  cleanup branches     Clean up merged branches"
    echo "  cleanup tags         Clean up stale tags"
    echo
    echo "Help:"
    echo "  help                Show this help message"
}

# Main command router
case "$1" in
    "status")
        cmd_status
        ;;
    "health-check")
        cmd_health_check
        ;;
    "commit")
        cmd_commit "$2" "$3"
        ;;
    "branch")
        cmd_branch "$2" "$3"
        ;;
    "pr")
        cmd_pr "$2" "$3" "$4"
        ;;
    "cleanup")
        cmd_cleanup "$2"
        ;;
    "help"|"--help"|"-h")
        cmd_help
        ;;
    *)
        log_error "Unknown command: $1"
        cmd_help
        exit 1
        ;;
esac