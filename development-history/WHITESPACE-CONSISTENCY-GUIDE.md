# Whitespace Consistency Guide

## Current Problem

Your codebase has **inconsistent indentation**:
- **Client** (`client/`): Uses **TABS** (configured in `.prettierrc`)
- **Server** (`server/`): Uses **SPACES** (2 spaces, configured in `.prettierrc`)

This causes issues with:
- File editing tools (tabs vs spaces matching failures)
- Git diffs (unnecessary whitespace changes)
- Developer confusion
- Automated refactoring tools

---

## Solution: Enforce Consistent Whitespace

### Option 1: Use TABS Everywhere (Recommended)

**Why tabs?**
- Accessibility (developers can set their preferred width)
- Smaller file sizes
- Client already uses tabs
- Industry trend towards tabs

**Steps:**

1. **Update server `.prettierrc`** to match client:
   ```json
   {
     "useTabs": true,
     "singleQuote": true,
     "trailingComma": "es5",
     "printWidth": 100,
     "arrowParens": "always"
   }
   ```

2. **Reformat all server files**:
   ```powershell
   cd server
   npx prettier --write "src/**/*.{ts,js,json}"
   npx prettier --write "tests/**/*.{ts,js}"
   ```

3. **Create root `.editorconfig`** (enforces for all editors):
   ```ini
   # c:\code\uncharted-lands\.editorconfig
   root = true
   
   [*]
   charset = utf-8
   end_of_line = lf
   insert_final_newline = true
   trim_trailing_whitespace = true
   
   [*.{ts,js,svelte,json}]
   indent_style = tab
   indent_size = 4
   
   [*.{yml,yaml,md}]
   indent_style = space
   indent_size = 2
   
   [package.json]
   indent_style = space
   indent_size = 2
   ```

4. **Add pre-commit hook** to enforce formatting:
   ```json
   // package.json (in root or both client/server)
   {
     "scripts": {
       "format": "prettier --write .",
       "format:check": "prettier --check ."
     },
     "husky": {
       "hooks": {
         "pre-commit": "npm run format"
       }
     }
   }
   ```

5. **VSCode workspace settings** (already have `uncharted-lands.code-workspace`):
   ```json
   {
     "settings": {
       "editor.insertSpaces": false,
       "editor.tabSize": 4,
       "editor.detectIndentation": false,
       "prettier.enable": true,
       "editor.formatOnSave": true,
       "editor.defaultFormatter": "esbenp.prettier-vscode",
       "files.insertFinalNewline": true,
       "files.trimTrailingWhitespace": true
     }
   }
   ```

---

### Option 2: Use SPACES Everywhere (Alternative)

**Why spaces?**
- More common in JavaScript/TypeScript
- Consistent rendering across all editors
- Server already uses spaces

**Steps:**

1. **Update client `.prettierrc`**:
   ```json
   {
     "useTabs": false,
     "tabWidth": 2,
     "singleQuote": true,
     "trailingComma": "none",
     "printWidth": 100,
     "plugins": ["prettier-plugin-svelte"],
     "overrides": [{ "files": "*.svelte", "options": { "parser": "svelte" } }]
   }
   ```

2. **Reformat all client files**:
   ```powershell
   cd client
   npx prettier --write "src/**/*.{ts,js,svelte,json}"
   npx prettier --write "tests/**/*.{ts,js}"
   ```

3. **Create root `.editorconfig`** (spaces version):
   ```ini
   # c:\code\uncharted-lands\.editorconfig
   root = true
   
   [*]
   charset = utf-8
   end_of_line = lf
   insert_final_newline = true
   trim_trailing_whitespace = true
   indent_style = space
   indent_size = 2
   
   [*.{yml,yaml,md}]
   indent_style = space
   indent_size = 2
   ```

---

## Automated Enforcement

### 1. Git Pre-commit Hook

Install Husky:
```powershell
# In root directory
npm install --save-dev husky
npx husky install
npx husky add .husky/pre-commit "npm run format"
```

Create format script in root `package.json`:
```json
{
  "scripts": {
    "format": "npm run format --prefix client && npm run format --prefix server",
    "format:check": "npm run format:check --prefix client && npm run format:check --prefix server"
  }
}
```

### 2. CI/CD Check

Add to GitHub Actions (`.github/workflows/lint.yml`):
```yaml
name: Lint & Format Check

on: [pull_request]

jobs:
  format-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies (client)
        run: cd client && npm ci
      
      - name: Install dependencies (server)
        run: cd server && npm ci
      
      - name: Check formatting (client)
        run: cd client && npm run format:check
      
      - name: Check formatting (server)
        run: cd server && npm run format:check
```

### 3. VSCode Extension

Ensure all team members have:
- **Prettier - Code formatter** (esbenp.prettier-vscode)
- **EditorConfig for VS Code** (editorconfig.editorconfig)

And workspace settings enabled in `uncharted-lands.code-workspace`.

---

## Migration Plan

### Step 1: Choose Standard (TABS or SPACES)
**Recommendation**: TABS (client already uses them, better accessibility)

### Step 2: Create .editorconfig
Run:
```powershell
# Create in root directory
Copy-Item "path\to\editorconfig" "c:\code\uncharted-lands\.editorconfig"
```

### Step 3: Update Prettier Configs
Update the inconsistent config (server if using tabs, client if using spaces)

### Step 4: Reformat Entire Codebase
```powershell
# Client
cd c:\code\uncharted-lands\client
npm run format

# Server
cd c:\code\uncharted-lands\server
npm run format
```

### Step 5: Commit Changes
```powershell
git add .
git commit -m "chore: enforce consistent whitespace (tabs) across entire codebase"
```

### Step 6: Enable Pre-commit Hook
```powershell
npm install --save-dev husky
npx husky install
npx husky add .husky/pre-commit "npm run format"
```

---

## Testing After Migration

1. **Check a few files manually**:
   ```powershell
   # Should show tabs (if using tabs)
   cat client/src/lib/components/game/ResourcePanel.svelte | Select-String "^\t"
   
   # Should show tabs (if using tabs)
   cat server/src/game/resource-calculator.ts | Select-String "^\t"
   ```

2. **Run format check**:
   ```powershell
   cd client && npm run format:check
   cd server && npm run format:check
   ```

3. **Verify no changes needed**:
   ```powershell
   git status  # Should show "nothing to commit, working tree clean"
   ```

---

## Quick Fix (Right Now)

If you just want to fix the **immediate issue** with the test file:

```powershell
cd c:\code\uncharted-lands\client
npx prettier --write tests/e2e/resources.spec.ts
```

This will reformat it to match your client's standard (tabs).

---

## Recommended Choice

✅ **Use TABS everywhere** because:
1. Client already uses tabs (less reformatting needed)
2. Better accessibility (developers set their preferred width)
3. Slightly smaller file sizes
4. Growing industry preference
5. Your Svelte components already use tabs

Then create the `.editorconfig` file and reformat the server directory.
