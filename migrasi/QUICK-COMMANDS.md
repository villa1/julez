# ⚡ QUICK COMMANDS - COPY & PASTE

All commands ready to use for the 1-day sprint.

---

## 🚀 INITIAL SETUP

### Create new Next.js project
```bash
npx create-next-app@latest sikas-wonder-box-nextjs \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --no-src-dir \
  --import-alias '@/*'
```

### Enter directory
```bash
cd sikas-wonder-box-nextjs
```

### Install dependencies
```bash
npm install next-auth@latest @supabase/supabase-js jose
```

### Generate NextAuth secret
```bash
openssl rand -base64 32
```

### Create .env.local file
```bash
cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<paste-generated-secret-here>
EOF
```

---

## 📁 CREATE DIRECTORY STRUCTURE

```bash
# Create all necessary directories
mkdir -p app/api/auth/\[...nextauth\]
mkdir -p app/auth/signin
mkdir -p app/auth/error
mkdir -p app/admin/dashboard
mkdir -p app/product/\[id\]
mkdir -p app/actions
mkdir -p components
mkdir -p lib
mkdir -p types
```

Or use these one-liners for each:

```bash
mkdir -p app/{api/auth/\[...nextauth\],auth/{signin,error},admin/dashboard,product/\[id\],actions,../components,../lib,../types}
```

---

## 📝 CREATE CORE FILES

### 1. NextAuth route handler
```bash
cat > app/api/auth/\[...nextauth\]/route.ts << 'EOF'
# Copy from CODE-TEMPLATES.md Template 1
EOF
```

### 2. Middleware
```bash
cat > middleware.ts << 'EOF'
# Copy from CODE-TEMPLATES.md Template 2
EOF
```

### 3. SessionProvider
```bash
cat > app/providers.tsx << 'EOF'
# Copy from CODE-TEMPLATES.md Template 3
EOF
```

### 4. Root layout
```bash
cat > app/layout.tsx << 'EOF'
# Copy from CODE-TEMPLATES.md Template 3
EOF
```

### 5. Sign in page
```bash
cat > app/auth/signin/page.tsx << 'EOF'
# Copy from CODE-TEMPLATES.md Template 4
EOF
```

### 6. Auth layout
```bash
cat > app/auth/layout.tsx << 'EOF'
"use client";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
EOF
```

### 7. Server Actions
```bash
cat > app/actions/products.ts << 'EOF'
# Copy from CODE-TEMPLATES.md Template 6
EOF
```

### 8. TypeScript types
```bash
cat > types/next-auth.d.ts << 'EOF'
# Copy from CODE-TEMPLATES.md Template 12
EOF
```

---

## 🏠 CREATE PAGE COMPONENTS

### Homepage
```bash
cat > app/page.tsx << 'EOF'
# Copy from CODE-TEMPLATES.md Template 7
EOF
```

### Product detail
```bash
cat > app/product/\[id\]/page.tsx << 'EOF'
# Copy from CODE-TEMPLATES.md Template 8
EOF
```

### Admin dashboard
```bash
cat > app/admin/dashboard/page.tsx << 'EOF'
# Copy from CODE-TEMPLATES.md Template 5
EOF
```

---

## 🧩 CREATE COMPONENTS

### Header with session
```bash
cat > components/Header.tsx << 'EOF'
# Copy from CODE-TEMPLATES.md Template 9
EOF
```

### (Other components - copy from your existing React components)

---

## 🧪 DEVELOPMENT WORKFLOW

### Start dev server
```bash
npm run dev
```

### Open in browser
```bash
open http://localhost:3000
# or manually visit http://localhost:3000
```

### Test endpoints
```bash
# Test NextAuth endpoint
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

### Watch build errors
```bash
npm run build
```

### Test production build locally
```bash
npm run build
npm start
```

---

## 🔍 DEBUGGING COMMANDS

### Check Node version
```bash
node --version  # Should be 18+
```

### Check npm packages
```bash
npm list next-auth
npm list @supabase/supabase-js
```

### Clear cache and reinstall
```bash
rm -rf node_modules package-lock.json
npm install
```

### Check environment variables
```bash
cat .env.local
```

### Run linter
```bash
npm run lint
```

---

## 🚢 DEPLOYMENT WORKFLOW

### Install Vercel CLI
```bash
npm install -g vercel
```

### Login to Vercel
```bash
vercel login
```

### Deploy to production
```bash
vercel --prod
```

### Check deployment logs
```bash
vercel logs
```

### Set environment variables in Vercel
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add NEXTAUTH_SECRET
vercel env add NEXTAUTH_URL
```

Or use Vercel dashboard UI to add variables.

---

## 📊 QUICK TEST COMMANDS

### Test homepage
```bash
curl http://localhost:3000/
```

### Test product page
```bash
curl http://localhost:3000/product/1
```

### Test auth API
```bash
curl http://localhost:3000/api/auth/providers
```

### Test protected route
```bash
curl http://localhost:3000/admin/dashboard
# Should redirect if not authenticated
```

---

## 🛠️ GIT WORKFLOW

### Initialize repo (if not already)
```bash
git init
git add .
git commit -m "chore: initial Next.js setup"
```

### Create feature branches
```bash
git checkout -b feature/nextauth-setup
git checkout -b feature/pages-migration
git checkout -b feature/auth-middleware
```

### Commit changes
```bash
git add .
git commit -m "feat: NextAuth configuration"
```

### Push to GitHub
```bash
git push origin feature/nextauth-setup
```

### Merge to main
```bash
git checkout main
git merge feature/nextauth-setup
```

---

## 📦 DEPENDENCY MANAGEMENT

### Add more packages (if needed)
```bash
# For form validation
npm install react-hook-form zod

# For API calls
npm install swr

# For date handling
npm install date-fns

# For UI components (already have shadcn)
npm install @radix-ui/react-dialog
```

### Remove packages (if needed)
```bash
npm uninstall <package-name>
```

### Check for outdated packages
```bash
npm outdated
```

### Update all packages
```bash
npm update
```

---

## 🔐 SECURITY COMMANDS

### Audit packages
```bash
npm audit
npm audit fix
```

### Check for vulnerabilities
```bash
npm audit --audit-level=moderate
```

### Generate .gitignore (if missing)
```bash
cat > .gitignore << 'EOF'
# dependencies
node_modules/
.pnp
.pnp.js

# testing
coverage/

# next.js
.next/
out/

# production
build/

# misc
.DS_Store
.env
.env.local
.env.*.local

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# IDEs
.vscode/
.idea/
*.swp
*.swo
EOF
```

---

## 📋 VERIFICATION CHECKLIST (USE THESE COMMANDS)

### After setup:
```bash
✅ npm run build        # Should succeed
✅ npm run dev          # Should start on :3000
✅ curl http://localhost:3000/  # Should load
```

### After auth setup:
```bash
✅ curl http://localhost:3000/api/auth/signin  # Should exist
✅ Visit http://localhost:3000/auth/signin  # Should load page
```

### After deployment:
```bash
✅ curl https://your-domain.vercel.app/  # Should load
✅ curl https://your-domain.vercel.app/api/auth/signin  # Should exist
✅ vercel logs  # Should show no errors
```

---

## 🎯 ONE-LINER CHECKLISTS

### Full setup one-liner
```bash
npx create-next-app@latest sikas-wonder-box-nextjs --typescript --tailwind --eslint --app --no-src-dir && cd sikas-wonder-box-nextjs && npm install next-auth@latest @supabase/supabase-js jose && npm run dev
```

### Build and test production
```bash
npm run build && npm start && echo "✅ Build successful!"
```

### Deploy to Vercel
```bash
npm run build && vercel --prod
```

---

## 💾 BACKUP COMMANDS

### Backup current .env.local (SAVE THIS SAFELY!)
```bash
cp .env.local .env.local.backup
```

### Backup entire project
```bash
tar -czf sikas-wonder-box-nextjs-backup.tar.gz sikas-wonder-box-nextjs/
```

### Restore from backup
```bash
tar -xzf sikas-wonder-box-nextjs-backup.tar.gz
```

---

## 🔄 USEFUL ALIASES (ADD TO SHELL)

Add to `~/.bashrc` or `~/.zshrc`:

```bash
alias nd="npm run dev"
alias nb="npm run build"
alias nl="npm run lint"
alias nstart="npm start"
alias ntest="npm test"
alias ndeploy="vercel --prod"
```

Then:
```bash
source ~/.bashrc  # or ~/.zshrc
```

Now you can just run:
```bash
nd       # instead of npm run dev
nb       # instead of npm run build
ndeploy  # instead of vercel --prod
```

---

## 📚 USEFUL DOCS LINKS

```bash
# Open in browser
# Next.js: https://nextjs.org/docs
# NextAuth: https://next-auth.js.org/
# Supabase: https://supabase.com/docs
# TypeScript: https://www.typescriptlang.org/docs/
```

---

## ⚠️ COMMON ERRORS & FIXES

### "NEXTAUTH_SECRET is not configured"
```bash
# Generate secret
openssl rand -base64 32
# Add to .env.local
echo "NEXTAUTH_SECRET=<generated-value>" >> .env.local
```

### "Cannot find module '@supabase/supabase-js'"
```bash
npm install @supabase/supabase-js
```

### "window is not defined"
```bash
# Add "use client" at top of file
echo '"use client";' | cat - file.tsx > temp && mv temp file.tsx
```

### "Build fails: Module not found"
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### "Port 3000 already in use"
```bash
# Use different port
npm run dev -- -p 3001
```

---

## 🚀 FINAL DEPLOYMENT SCRIPT

Run this when ready to deploy:

```bash
#!/bin/bash

echo "🏗️  Building..."
npm run build || { echo "❌ Build failed"; exit 1; }

echo "✅ Build successful!"
echo "🧪 Testing production build..."
npm start &
sleep 5
curl http://localhost:3000/ || { echo "❌ Server failed"; exit 1; }
kill %1

echo "✅ Tests passed!"
echo "🚀 Deploying to Vercel..."
vercel --prod

echo "✅ Deployment complete!"
```

Save as `deploy.sh` and run:
```bash
chmod +x deploy.sh
./deploy.sh
```

---

## 📞 QUICK REFERENCE TABLE

| Task | Command |
|------|---------|
| Create project | `npx create-next-app@latest ...` |
| Install deps | `npm install` |
| Start dev | `npm run dev` |
| Build | `npm run build` |
| Production server | `npm start` |
| Deploy | `vercel --prod` |
| Check build | `npm run lint` |
| View logs | `vercel logs` |
| Generate secret | `openssl rand -base64 32` |
| Clear cache | `rm -rf .next node_modules` |
| Test endpoint | `curl http://localhost:3000/api/auth/signin` |

---

**Save this file for quick reference during the sprint!** 🚀
