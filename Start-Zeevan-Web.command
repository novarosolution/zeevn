#!/bin/zsh
# Double-click in Finder to open the Zeevan Expo website on this Mac.
emulate -L zsh

stop_zeevan_web() {
  print -u2 -r -- "$1"
  if [[ -t 0 ]]; then
    read -r "?Press Return to close this window. "
  fi
  exit 1
}

# Also support a copy opened from Downloads on the original Mac.
project="${0:A:h}"
if [[ ! -f "$project/mobile/App.web.js" ]]; then
  project="$HOME/zeevanwebandapp"
fi
[[ -f "$project/mobile/App.web.js" && -f "$project/mobile/package-lock.json" ]] ||
  stop_zeevan_web "Put this launcher next to the Zeevan mobile folder and open it again."
cd -q -- "$project/mobile" || stop_zeevan_web "Could not open the Zeevan mobile folder."

export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.volta/bin"
if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  if [[ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]]; then
    source "${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use
    nvm use --silent default >/dev/null
  fi
fi
command -v node >/dev/null && command -v npm >/dev/null ||
  stop_zeevan_web "Install Node.js LTS with npm, then open this launcher again."
node -e 'const [major,minor]=process.versions.node.split(".").map(Number); process.exit(major>18 || (major===18 && minor>=18) ? 0 : 1)' ||
  stop_zeevan_web "This project needs Node.js 18.18 or newer."
node -e 'process.exit(require("./package.json").name==="zeevan-ecommerce-app" ? 0 : 1)' ||
  stop_zeevan_web "This folder does not contain the Zeevan web app."

print -r -- "Zeevan Web    $(node --version)"
print -r -- "$PWD"
# Two simultaneous npm runs can leave half-written files even with correct versions.
mkdir -p .expo || stop_zeevan_web "Cannot open the project cache."
if zmodload zsh/system 2>/dev/null; then
  : >> .expo/zeevan-web.lock
  zsystem flock -t 0 -f zeevan_lock .expo/zeevan-web.lock ||
    stop_zeevan_web "Zeevan Web is already starting or running. Keep the first window open."
fi
zeevan_packages_ready() {
  [[ -x node_modules/.bin/expo ]] || return 1
  local glyphs=node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps
  [[ -s "$glyphs/Zocial.json" && -s "$glyphs/Ionicons.json" &&
     -s "$glyphs/MaterialCommunityIcons.json" && -s "$glyphs/MaterialIcons.json" ]] || return 1
  node - <<'NODE'
const fs = require("node:fs");
const { dependencies } = require("./package.json");
const { packages } = require("./package-lock.json");
for (const name of Object.keys(dependencies)) {
  const folder = "node_modules/" + name;
  try {
    const actual = JSON.parse(fs.readFileSync(folder + "/package.json", "utf8"));
    if (actual.version !== packages[folder]?.version) process.exit(1);
  } catch { process.exit(1); }
}
NODE
}

if ! zeevan_packages_ready; then
  print -r -- "Installing Zeevan packages. The first launch needs an internet connection."
  # npm install may reuse partial files if the package version already matches.
  npm ci --include=dev --prefer-offline --no-audit --no-fund
  if (( $? != 0 )); then
    stop_zeevan_web "Installation failed. Check the npm message above, then reopen this launcher."
  fi
  zeevan_packages_ready || stop_zeevan_web "Some locked packages are missing. Check the npm output above."
fi

# A different Expo project can already be using 8082. Leave it running.
web_port=$(node - <<'NODE'
const net = require("node:net");
function check(port) {
  const server = net.createServer();
  server.once("error", (error) => {
    if (error.code === "EADDRINUSE" && port < 8092) return check(port + 1);
    console.error(error.message);
    process.exitCode = 1;
  });
  server.listen(port, "127.0.0.1", () => server.close(() => console.log(port)));
}
check(8082);
NODE
) || stop_zeevan_web "Could not reserve a local web port. Check the message above."

print -r -- "Opening Zeevan at http://localhost:$web_port"
print -r -- "Keep this window open. Press Control+C to stop Zeevan."
./node_modules/.bin/expo start --web --localhost --port "$web_port" ||
  stop_zeevan_web "Expo stopped. Check the message above."
