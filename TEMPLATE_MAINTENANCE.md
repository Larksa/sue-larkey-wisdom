# Template Maintenance Guide

This guide helps you keep the AI SaaS Starter template updated and synchronized with improvements from your active projects.

## 📂 Template Structure

```
~/templates/
├── ai-saas-starter-template/    # The clean template
└── create-ai-saas-project.sh    # Project creation script
```

## 🔄 Updating the Template

### From Your Current Project

When you add a useful feature or improvement to your current project that should be in the template:

```bash
# 1. Identify the files to update
# For example, if you improved the auth system:

# 2. Copy specific improvements back to template
cp /Users/andrewlarkey/ai-saas-starter/src/lib/auth-context.tsx \
   ~/templates/ai-saas-starter-template/src/lib/

# 3. Remove any project-specific code
# Edit the file to ensure it's generic

# 4. Update documentation if needed
```

### Selective Updates

For components or features:
```bash
# Copy a new component
cp -r /path/to/project/src/components/new-feature \
      ~/templates/ai-saas-starter-template/src/components/

# Update package.json if new dependencies were added
# But keep it minimal - only essential dependencies
```

## 🎯 What to Include in Template

### ✅ SHOULD Include
- Core authentication flow
- Basic dashboard structure
- Essential UI components
- Docker configuration
- TypeScript setup
- Tailwind configuration
- Data abstraction layer
- Error boundaries
- Loading states
- Basic responsive design

### ❌ SHOULD NOT Include
- Project-specific business logic
- Actual API keys or secrets
- Customer data
- Specific integrations (unless generic)
- Heavy dependencies
- Generated files (.next, node_modules)
- Log files
- Environment files (only .env.example)

## 📦 Versioning Strategy

### Semantic Versioning
Track template versions in `package.json`:
- **Major (1.0.0)**: Breaking changes, significant rewrites
- **Minor (0.1.0)**: New features, non-breaking improvements
- **Patch (0.0.1)**: Bug fixes, minor improvements

### Version History
Create a CHANGELOG.md to track changes:
```markdown
## [0.2.0] - 2024-01-15
### Added
- Stripe integration helpers
- Email template system

### Fixed
- Auth redirect loop issue
```

## 🔧 Common Maintenance Tasks

### 1. Update Dependencies
```bash
cd ~/templates/ai-saas-starter-template
npm update
npm audit fix
```

### 2. Sync Improvements from Active Project
```bash
# Example: Sync an improved component
cp ~/projects/current-saas/src/components/improved-component.tsx \
   ~/templates/ai-saas-starter-template/src/components/

# Clean up project-specific code
# Update component to use generic props/data
```

### 3. Add New Feature to Template
```bash
# 1. Develop feature in active project first
# 2. Test thoroughly
# 3. Make it generic
# 4. Copy to template
# 5. Update documentation
```

### 4. Fix Template Issues
```bash
# If you find a bug in projects created from template:
# 1. Fix in template
# 2. Document in CHANGELOG
# 3. Consider notifying users of existing projects
```

## 🔍 Testing Template Changes

### Quick Test
```bash
# Create a test project
./create-ai-saas-project.sh test-project /tmp

# Verify it works
cd /tmp/test-project
npm run dev

# Clean up
rm -rf /tmp/test-project
```

### Full Test Checklist
- [ ] Script creates project successfully
- [ ] Dependencies install without errors
- [ ] Development server starts
- [ ] All pages load correctly
- [ ] Authentication flow works
- [ ] Dashboard renders properly
- [ ] No TypeScript errors
- [ ] No console errors
- [ ] Docker builds work

## 📊 Tracking Template Usage

### Local Tracking
Keep a record of projects created from template:
```bash
# Create a projects log
echo "$(date): Created project-name" >> ~/templates/template-usage.log
```

### Feedback Loop
When you discover improvements while using the template:
1. Note the issue/improvement
2. Implement in current project
3. Test thoroughly
4. Backport to template
5. Update documentation

## 🚀 Distribution

### For Team Use
```bash
# Option 1: Git repository
cd ~/templates/ai-saas-starter-template
git init
git remote add origin <team-repo-url>
git push -u origin main

# Option 2: Compressed archive
tar -czf ai-saas-template.tar.gz ai-saas-starter-template/
# Share via cloud storage
```

### For Public Use
1. Create GitHub repository
2. Enable "Template repository" in settings
3. Add comprehensive README
4. Tag releases
5. Consider adding GitHub Actions for testing

## 🔒 Security Considerations

### Before Sharing Template
- [ ] No hardcoded secrets
- [ ] No API keys
- [ ] No personal information
- [ ] No proprietary code
- [ ] No customer data
- [ ] No internal URLs
- [ ] Dependencies are up to date
- [ ] No security vulnerabilities (run `npm audit`)

### Regular Security Updates
```bash
# Check for vulnerabilities monthly
cd ~/templates/ai-saas-starter-template
npm audit
npm audit fix

# Update dependencies
npm update
```

## 📝 Documentation Updates

When updating the template, also update:
- [ ] README.md - if features changed
- [ ] TEMPLATE_SETUP.md - if setup process changed
- [ ] CUSTOMIZATION_CHECKLIST.md - if new customization points
- [ ] CLAUDE.md - if architecture changed
- [ ] This file - if maintenance process changed

## 🎨 Best Practices

1. **Test Before Templating**: Only add well-tested code
2. **Keep It Minimal**: Don't bloat the template
3. **Document Everything**: Future you will thank you
4. **Version Control**: Track all changes
5. **Regular Updates**: Monthly dependency updates
6. **User Feedback**: Collect and act on feedback
7. **Backward Compatibility**: Consider existing users

## 📅 Maintenance Schedule

### Weekly
- Check for critical security updates

### Monthly
- Update dependencies
- Review and merge improvements
- Test template creation

### Quarterly
- Major feature additions
- Documentation review
- Full testing cycle

### Yearly
- Major version review
- Architecture assessment
- Technology stack evaluation

---

Remember: A good template saves time for every future project. Invest in keeping it clean, updated, and well-documented!